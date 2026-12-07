import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import { pageVisibility, timeoutWhileVisible, type TimerClock, type VisibilityLike } from './visibleWait'
import {
  classifyServes,
  cropSegment,
  peakCandidates,
  planRefinement,
  planScan,
  type ReachSample,
} from '../analysis/serves'
import { bridgeDetectionGaps, type PoseSample } from '../analysis/kalman'
import { UnreadableVideoError, type Frame, type Landmark } from '../analysis/types'
import { nextVideoTimestamp } from './poseEngine'
import { poseDetector } from './poseDetect'
import { Cancelled } from './errors'

// In their own module so the app can name them without the extractor (L2.10).
export { Cancelled, looksLikeNonVideo } from './errors'
import { choosePlayerCrop, uncrop, type Crop, type PersonBox } from './playerCrop'
import { armReach, refineFrame, swingBox, type Pt } from './rtmpose'
import { FINE_FPS, MAX_FINE_FRAMES, phaseOf, readingPlan, samplingRateFor } from './rate'

// Re-exported so every existing importer keeps reading them from here. They
// live in `rate.ts` now so the DOM-free vision layer can share the one grid.
export { FINE_FPS, MAX_FINE_FRAMES, readingPlan, samplingRateFor }

/** Clips this short are sampled in one pass; longer ones get a locating scan. */
const SINGLE_PASS_SECONDS = 4.5
/** How much of the clip around contact is worth sampling densely. */
const LEAD_IN = 1.9
const LEAD_OUT = 0.8
/**
 * How much of a long clip to read when the locating scan found nothing in it.
 *
 * The frame budget is fixed, so the span it is spread over sets the sampling
 * rate: `MAX_FINE_FRAMES / FINE_FPS` is 3.75 s at full rate, and anything wider
 * trades frames per second for seconds covered. Reading a whole long clip is
 * therefore the one option that cannot work — an 18-second clip lands near
 * 6 fps, where the swing from racket drop to contact gets less than a single
 * sample and no amount of good filming can rescue it.
 *
 * Five seconds holds a whole service motion with room either side and still
 * samples at 20 to 24 fps, by what the file allows, which resolves the swing.
 * Wider would cover more of the clip and read none of it.
 */
const FALLBACK_SPAN = 5

export interface ReadWindow {
  start: number
  end: number
  serves: { count: number; index: number }
  /**
   * Whether the window was found or guessed. False only when a long clip was
   * scanned and no serve stood out, which changes what a later refusal means.
   */
  located: boolean
}

/**
 * Which slice of the clip to read densely, and whether we know it holds a serve.
 *
 * Pure, and separate from the seeking around it, because the sampling rate falls
 * straight out of the span it returns — `MAX_FINE_FRAMES / span`, capped at
 * `FINE_FPS` — and that arithmetic decides whether a serve is resolvable at all
 * before a single frame is decoded. It is worth being able to check without a
 * browser.
 */
export function readWindow(
  duration: number,
  times: number[],
  serveIndex: number,
  /**
   * Seconds of file per second of serve — see `analysis/slowMotion.ts`. Every
   * span here is a span of *serve*, so a four-times slow-motion clip needs four
   * times the file to hold the same motion. One for a real-time clip.
   */
  stretch = 1,
): ReadWindow {
  const s = Math.max(1, stretch)
  if (duration <= SINGLE_PASS_SECONDS * s) {
    return { start: 0, end: duration, serves: { count: 1, index: 0 }, located: true }
  }
  if (times.length) {
    // Default to the last serve: when someone films a basket, the one they want
    // feedback on is almost always the one they just hit.
    const index = serveIndex < 0 ? times.length - 1 : Math.min(serveIndex, times.length - 1)
    return {
      start: Math.max(0, times[index] - LEAD_IN * s),
      end: Math.min(duration, times[index] + LEAD_OUT * s),
      serves: { count: times.length, index },
      located: true,
    }
  }
  // Nothing to aim at. Reading the whole clip anyway is the one choice that
  // cannot succeed — see `FALLBACK_SPAN` — and it fails slowly and then blames
  // the serve, because by the time the numbers come back a clip sampled too
  // sparsely to hold a swing looks exactly like a player who never swung.
  //
  // So read the end of the clip, at a rate a serve survives. The end is the best
  // guess available, for the same reason the last serve is the default above: it
  // is the one they just hit. `located` carries the fact that this window was
  // chosen blind, so a refusal downstream can say the scan missed rather than
  // say the motion was not a serve.
  return {
    start: Math.max(0, duration - FALLBACK_SPAN * s),
    end: duration,
    serves: { count: 1, index: 0 },
    located: false,
  }
}

export interface ExtractProgress {
  phase: 'scanning' | 'tracking'
  ratio: number
}




/* ------------------------------------------------------------------- seeking */

/**
 * Wait for one of the video's events, or for the timeout, whichever is first.
 *
 * The timeout counts only while the page is visible (L6.4): a locked screen
 * or a background tab stops the decoder, and a seek given up on while it
 * slept came back somewhere else. `env` is for the tests, which hide a fake
 * page and run a fake clock.
 */
export function waitFor(
  video: Pick<HTMLVideoElement, 'addEventListener' | 'removeEventListener'> & Partial<HTMLVideoElement>,
  event: string,
  timeoutMs = 6000,
  env: { doc?: VisibilityLike; clock?: TimerClock } = {},
): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = () => {
      cancel()
      video.removeEventListener(event, done)
      video.removeEventListener('error', fail)
      resolve()
    }
    const fail = () => {
      cancel()
      video.removeEventListener(event, done)
      video.removeEventListener('error', fail)
      reject(describeDecodeFailure(video as HTMLVideoElement))
    }
    const cancel = timeoutWhileVisible(done, timeoutMs, env.doc ?? pageVisibility(), env.clock)
    video.addEventListener(event, done, { once: true })
    video.addEventListener('error', fail, { once: true })
  })
}

/** Does this browser have an HEVC decoder? */
export function supportsHEVC(): boolean {
  try {
    const probe = document.createElement('video')
    // Both fourccs are in the wild: Apple writes `hvc1`, most encoders `hev1`.
    return Boolean(
      probe.canPlayType('video/mp4; codecs="hvc1"') ||
        probe.canPlayType('video/mp4; codecs="hev1"'),
    )
  } catch {
    return false
  }
}


/**
 * Turn a media error into something the player can act on.
 *
 * This matters more here than in most apps because of what the input is. A
 * tennis serve is filmed in slow motion on a phone, and an iPhone set to "High
 * Efficiency" writes HEVC — which Safari plays, Chrome on Windows often will
 * not, and older Android cannot. The clip looks perfect in the player's camera
 * roll, so "this video could not be decoded" reads as the app being broken, and
 * there is nothing in that sentence to act on. Naming the codec and pointing at
 * the iPhone setting that changes it turns a dead end into a thirty-second fix.
 */
export function describeDecodeFailure(video: HTMLVideoElement): UnreadableVideoError {
  const code = video.error?.code
  const unsupported =
    code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED || code === MediaError.MEDIA_ERR_DECODE

  if (unsupported && !supportsHEVC()) {
    return new UnreadableVideoError('This browser can’t play that video.', [
      'It’s probably in the iPhone\'s High Efficiency format, which this browser can’t play.',
      'On iPhone: Settings › Camera › Formats › Most Compatible. Clips filmed after that will work.',
      'For a clip you have already filmed, send it to yourself by WhatsApp or email, which converts it to a format that plays.',
      'Safari on an iPhone or Mac can open it, if you have one to hand.',
    ])
  }

  if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
    return new UnreadableVideoError('That file isn’t a video this browser can open.', [
      'MP4 and MOV clips straight from a phone camera work best.',
      'If it came from a screen recording or an editing app, try exporting it again as MP4.',
    ])
  }

  if (code === MediaError.MEDIA_ERR_DECODE) {
    return new UnreadableVideoError('That video stopped loading part way through.', [
      'The file may be incomplete. A clip still uploading from iCloud or Google Photos often is.',
      'Wait for it to finish downloading to the device, then try again.',
    ])
  }

  return new UnreadableVideoError('That video wouldn’t open.', [
    'Try trimming it in your photo library and picking it again.',
    'MP4 or MOV clips from a phone camera work best.',
  ])
}

/**
 * How far the playhead may sit from where it was sent and still be believed.
 *
 * Deliberately loose. A third of a second is far wider than any frame, so this
 * only ever fires on a seek that genuinely did not happen. Which is the case
 * worth catching: `waitFor`
 * resolves rather than rejects on its timeout, so a seek the browser never
 * completed returns here looking exactly like one that did — see `seekTo`'s own
 * return for how that case is told apart from an ordinary one now.
 */
const SEEK_TOLERANCE = 0.25

/** How far short of the end a seek stops. */
export const SEEK_END_MARGIN = 0.02

/** How long to wait to be told a frame's own time, once the seek is done. */
const FRAME_TIME_WAIT_MS = 300

/** What one frame's own time says about a file's frames. */
export interface FramePlace {
  /** Where the frames fall against whole multiples of the rate (`phaseOf`); 0 where not told. */
  phase: number
  /** The first frame's own time, where the window starts at or before it. */
  firstFrame?: number
}

type FrameCallback = (cb: (now: number, meta: { mediaTime: number }) => void) => number

/**
 * Where this file's frames fall, from one frame's own time, or nothing where the
 * browser will not say: then the read walks from zero.
 *
 * The seek goes half a frame into the window, and a seek before the first frame
 * shows the first frame. So for a window that starts at the film's start, and for
 * any frame told later than the moment sought, the time told is the first frame's
 * own: the walk starts there and reads nothing before it (H45). Seeking two and a
 * half frames in left a window that opened inside a long empty edit reading
 * before the film (H46). On a composition offset with no edit list Chrome can tell
 * a keyframe later than the moment sought too, and the window then loses the one
 * or two moments before it.
 *
 * Where the first frame was told, the phase is read off a frame two and a half
 * further on. A first frame need not last as long as the rest, and on a file whose
 * first frame lasted half a frame longer a phase taken from it put every later
 * moment on a frame's edge: a third of a 30 fps clip read twice (H46).
 *
 * The callback is asked for before the seek: after `seeked` it mostly never
 * fires on a detached element, on Chrome, 0 to 5 of 103 on VP9. The wait starts
 * once the seek is done and counts only while the page is visible: on a slow seek
 * of a 4K file it was spent on the seek, and a hidden page is never told.
 */
export async function framePlace(video: HTMLVideoElement, fileFps: number, near: number): Promise<FramePlace> {
  const rvfc = (video as HTMLVideoElement & { requestVideoFrameCallback?: FrameCallback }).requestVideoFrameCallback
  if (!rvfc) return { phase: 0 }
  const atStart = near <= 0.5 / fileFps
  const target = Math.max(0, near) + 0.5 / fileFps
  const time = await frameTimeAt(video, rvfc, fileFps, target)
  if (time === undefined) return { phase: 0 }
  if (!atStart && !(time > target + 1e-4)) return { phase: phaseOf(time, fileFps) }
  const later = await frameTimeAt(video, rvfc, fileFps, time + 2.5 / fileFps)
  const steady = later !== undefined && later > time + 0.5 / fileFps ? later : time
  return { phase: phaseOf(steady, fileFps), firstFrame: time }
}

/** The own time of the frame a seek to `target` shows, or nothing where the browser does not say in time. */
async function frameTimeAt(video: HTMLVideoElement, rvfc: FrameCallback, fileFps: number, target: number): Promise<number | undefined> {
  // `seekTo` makes no seek within a tenth of a millisecond of where the element
  // stands, as after loading, where it is parked on the first frame: nothing is
  // presented and the callback never comes. Chrome does call back on a seek that
  // stays on the frame on screen, which no standard asks of a browser, so a seek
  // within a frame and a half is moved off first, then back.
  if (Math.abs(video.currentTime - target) < 1.5 / fileFps) await seekTo(video, target + 3 / fileFps)
  let tell: (t: number | undefined) => void = () => {}
  const told = new Promise<number | undefined>((resolve) => (tell = resolve))
  rvfc.call(video, (_, meta) => tell(meta.mediaTime))
  await seekTo(video, target)
  const cancel = timeoutWhileVisible(() => tell(undefined), FRAME_TIME_WAIT_MS)
  const time = await told
  cancel()
  return time !== undefined && Number.isFinite(time) ? time : undefined
}

/**
 * Move the playhead, and say where `video.currentTime` says it arrived, or
 * `false` if it did not get there.
 *
 * NOT THE FRAME'S TIME. R9 in NEXT.md took `currentTime` to be snapped to the
 * frame the decoder landed on, and this comment said so for a long time. On
 * Chrome it is not (H35): it equals the seek to 0.002 ms on every clip and rate
 * tried, and the frame on screen is the last one at or before that moment, up
 * to a whole frame older. Safari has not been looked at. So a read that needs a
 * stamp it can trust cannot get one here: `readingPlan` asks for the middle of
 * a known frame instead, where the moment asked for is the stamp.
 */
async function seekTo(video: HTMLVideoElement, t: number): Promise<number | false> {
  // Nudge off the exact end: seeking to `duration` never fires `seeked` in Safari.
  const target = Math.min(Math.max(t, 0), Math.max(0, video.duration - SEEK_END_MARGIN))
  if (Math.abs(video.currentTime - target) < 1e-4) return video.currentTime
  const seeked = waitFor(video, 'seeked')
  video.currentTime = target
  await seeked
  // `seeked` fires when the seek completes, not necessarily once the new frame
  // is presented. rVFC closes that gap — but it only fires while the page is
  // compositing, so a backgrounded tab would otherwise pay this timeout on
  // every single frame. Kept short for that reason: when the page is visible
  // the callback lands within a frame anyway.
  const rvfc = (video as HTMLVideoElement & {
    requestVideoFrameCallback?: (cb: () => void) => number
  }).requestVideoFrameCallback
  if (rvfc) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 25)
      rvfc.call(video, () => {
        clearTimeout(timer)
        resolve()
      })
    })
  }
  return Math.abs(video.currentTime - target) <= SEEK_TOLERANCE ? video.currentTime : false
}

export async function loadVideo(video: HTMLVideoElement, src: string): Promise<void> {
  // Assigning `src` tears down and rebuilds the decoder even when it is the same
  // source, so a caller making several passes over one clip on one element — the
  // basket sweep — would pay that per pass. The readyState guards below then
  // skip the waits too, and a reused element is ready immediately.
  if (video.src !== src) video.src = src
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  if (video.readyState < 1) await waitFor(video, 'loadedmetadata', 15000)

  // A timed-out wait resolves rather than rejecting, so a file the browser never
  // got anywhere with arrives here looking like a successful load with nothing
  // in it. Check for that before trusting the duration.
  if (video.error) throw describeDecodeFailure(video)

  if (!Number.isFinite(video.duration) || video.duration <= 0) {
    throw new UnreadableVideoError('That video wouldn’t open properly.', [
      supportsHEVC()
        ? 'It may be an unusual format, or still downloading from iCloud or Google Photos.'
        : 'If it came from an iPhone, it is probably in High Efficiency (HEVC) format, which this browser can’t play. Set Settings › Camera › Formats › Most Compatible and film it again.',
      'Trimming the clip in your photo library and picking it again usually fixes it.',
    ])
  }

  if (video.readyState < 2) await waitFor(video, 'loadeddata', 15000)
  if (video.error) throw describeDecodeFailure(video)

  // Zero dimensions means the container parsed but the video track did not — an
  // audio-only file, or a codec the browser advertised and then could not set up.
  if (!video.videoWidth || !video.videoHeight) {
    throw new UnreadableVideoError('There is no picture in that file.', [
      'It may be an audio recording, or a video this browser can’t play.',
      'Pick a clip from your camera roll rather than a file from another app.',
    ])
  }
}

/* ---------------------------------------------------------------- conversion */

interface RawLandmark {
  x: number
  y: number
  z: number
  visibility?: number
}

const toLandmark = (l: RawLandmark): Landmark => ({
  x: l.x,
  y: l.y,
  z: l.z,
  visibility: l.visibility ?? 1,
})

/**
 * An image landmark, put onto a single scale.
 *
 * x is normalised by width and y by height, so on anything but a square video
 * they are different units. Scaling x by the aspect ratio puts them back on a
 * common footing and makes 2D distances meaningful.
 *
 * One function rather than the conversion written out at each call site: this
 * runs on every landmark of every sampled frame, and both copies of it built the
 * neutral landmark twice per point to read one field off the throwaway.
 */
const toImageLandmark = (l: RawLandmark, aspect: number): Landmark => ({
  x: l.x * aspect,
  y: l.y,
  z: l.z,
  visibility: l.visibility ?? 1,
})

/**
 * Finds the people in the current video frame. Supplied by `analyze.ts`, which
 * owns the object detector, so this module keeps no dependency on it; absent,
 * or failing, the pose model reads the whole frame as it always did.
 */
export type FindPeople = (video: HTMLVideoElement) => PersonBox[]

/** How many frames of a window the detector looks at to place the crop. */
const CROP_SIGHTINGS = 5

/** The square the crop is drawn into: past the pose model's 256 px region, never smaller. */
const CROP_PIXELS = 512

/**
 * The square round the server for one stretch of the clip, or nothing.
 *
 * A handful of seeks and one detector call each — well under a second — against
 * a pass that seeks a hundred times. Any failure from the detector abandons the
 * crop rather than the analysis: see `playerCrop.ts` for why declining is safe.
 */
async function findCrop(
  video: HTMLVideoElement,
  people: FindPeople | undefined,
  start: number,
  end: number,
  check: () => void,
): Promise<Crop | undefined> {
  if (!people) return undefined
  const sightings: PersonBox[][] = []
  for (let k = 0; k < CROP_SIGHTINGS; k++) {
    check()
    const at = await seekTo(video, start + ((end - start) * (k + 0.5)) / CROP_SIGHTINGS)
    if (at === false) continue
    try {
      sightings.push(people(video))
    } catch {
      return undefined
    }
  }
  return choosePlayerCrop(sightings, video.videoWidth, video.videoHeight)
}

/**
 * What the pose model is handed for the current frame: the video itself, or
 * the crop drawn into a square canvas, with the way back to frame coordinates.
 */
function poseInput(video: HTMLVideoElement, crop: Crop | undefined) {
  if (!crop) return { source: video as HTMLVideoElement | HTMLCanvasElement, back: <L extends Landmark>(l: L) => l }
  const canvas = document.createElement('canvas')
  canvas.width = CROP_PIXELS
  canvas.height = CROP_PIXELS
  const ctx = canvas.getContext('2d')!
  const w = video.videoWidth
  const h = video.videoHeight
  return {
    source: canvas as HTMLVideoElement | HTMLCanvasElement,
    draw: () => {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, CROP_PIXELS, CROP_PIXELS)
      ctx.drawImage(video, crop.x, crop.y, crop.side, crop.side, 0, 0, CROP_PIXELS, CROP_PIXELS)
    },
    back: <L extends Landmark>(l: L) => uncrop(l, crop, w, h),
  }
}

/**
 * Coarse pass over the whole clip to find where each serve happens.
 *
 * Cheap by design — a low sample rate is plenty to spot the peaks in hand
 * height. Split out so a caller measuring several serves from one clip can run
 * it once and hand the result to every extraction.
 */
export async function scanForServes(
  video: HTMLVideoElement,
  landmarker: PoseLandmarker,
  opts: {
    onProgress?: (ratio: number) => void
    signal?: AbortSignal
    people?: FindPeople
    /** Peaks that reached like a serve without a serve's shape (L2.10). */
    onUnsure?: (times: number[]) => void
    /**
     * Impacts heard in the clip's sound (L2.9): the fourth thing a serve has
     * to agree with, once the offset to the swing is learned.
     */
    onsets?: readonly number[]
    /**
     * Every sample the scan read, before they are judged: what
     * `scripts/scan-samples.mjs` saves so the judging can be tested against
     * serve times marked by eye, without a browser (W6.11).
     */
    onSamples?: (samples: readonly ReachSample[]) => void
  } = {},
): Promise<number[]> {
  const { onProgress = () => {}, signal } = opts
  const samples: ReachSample[] = []
  const check = () => {
    if (signal?.aborted) throw new Cancelled()
  }
  /*
   * One crop per minute of a long clip, found the first time a sample lands
   * in that minute (`cropSegment`, L2.10). A basket keeps one crop for the
   * whole clip. A player who changes sides inside one minute still gives
   * sightings that disagree, and `choosePlayerCrop` then declines.
   */
  const inputs = new Map<number, ReturnType<typeof poseInput>>()
  const inputFor = async (t: number) => {
    const seg = cropSegment(t, video.duration)
    let input = inputs.get(seg.index)
    if (!input) {
      input = poseInput(video, await findCrop(video, opts.people, seg.from, seg.to, check))
      inputs.set(seg.index, input)
    }
    return input
  }
  const aspect = video.videoWidth / Math.max(1, video.videoHeight)

  // The main thread, or a worker on `?worker=1` (M1.2).
  const detectPose = await poseDetector(landmarker)
  /** Read the highest either hand gets at one moment, and the pose around it. */
  const sampleAt = async (t: number) => {
    check()
    const input = await inputFor(t)
    // A seek that never landed would put this reach reading at a moment the
    // player was somewhere else, and a scan is nothing but a ranking of those.
    const at = await seekTo(video, t)
    if (at === false) return
    input.draw?.()
    const res = await detectPose(input.source, nextVideoTimestamp(landmarker, video.currentTime))
    const image = res.landmarks?.[0]?.map((l) => input.back(toLandmark(l)))
    if (image) {
      // Image y grows downwards, so negate it. The feet's x is put on the same
      // scale as y, because the shape test measures a distance with both.
      const feetSeen = image[27].visibility > 0.5 && image[28].visibility > 0.5
      samples.push({
        t: at,
        height: -Math.min(image[15].y, image[16].y),
        pose: {
          left: -image[15].y,
          right: -image[16].y,
          head: -image[0].y,
          ...(feetSeen
            ? { feetX: ((image[27].x + image[28].x) / 2) * aspect, feetY: (image[27].y + image[28].y) / 2 }
            : {}),
        },
      })
    }
  }

  const plan = planScan(video.duration)

  // A refinement pass only happens when the budget forced the first pass below
  // the full rate. Reported as one progress bar across both, so a long clip does
  // not appear to finish scanning and then start again.
  const refinementShare = plan.coarse ? 0.25 : 0
  for (let i = 0; i < plan.times.length; i++) {
    await sampleAt(plan.times[i])
    onProgress(((i + 1) / plan.times.length) * (1 - refinementShare))
  }

  if (plan.coarse) {
    // Around the reach peaks only. Impacts are not looked at closer: the coarse
    // pass already reads every serve's rise (L2.1), and refining around every
    // impact doubled the scan on a rally clip, 111 impacts in 140 seconds (L2.9).
    const refine = planRefinement(peakCandidates(samples), video.duration)
    for (let i = 0; i < refine.length; i++) {
      await sampleAt(refine[i])
      onProgress(1 - refinementShare + ((i + 1) / refine.length) * refinementShare)
    }
    // Both passes go in together. `findServes` ranks by height and thins by
    // time, so the refined samples simply out-rank the coarse ones they sit
    // between — there is nothing to merge by hand.
    samples.sort((a, b) => a.t - b.t)
  }

  opts.onSamples?.(samples)
  const finds = classifyServes(samples, opts.onsets)
  if (finds.unsure.length) opts.onUnsure?.(finds.unsure)
  return finds.serves
}

/**
 * What one scan sample costs on this clip, on this device: `count` seeks and
 * pose detections spread across it, each timed in milliseconds (L2.4).
 *
 * The same seek and the same detection `scanForServes` pays per sample, so the
 * time a session is quoted is measured on the work it describes rather than
 * assumed from a desktop. A seek that does not land is not timed, the way the
 * scan does not count it. The first timing includes the decoder and the model
 * warming up, which `perSampleMs` drops.
 */
export async function timeScanSamples(
  video: HTMLVideoElement,
  landmarker: PoseLandmarker,
  count: number,
  signal?: AbortSignal,
): Promise<number[]> {
  const detectPose = await poseDetector(landmarker)
  const out: number[] = []
  for (let k = 0; k < count; k++) {
    if (signal?.aborted) throw new Cancelled()
    const started = performance.now()
    const at = await seekTo(video, (video.duration * (k + 0.5)) / count)
    if (at === false) continue
    await detectPose(video, nextVideoTimestamp(landmarker, video.currentTime))
    out.push(performance.now() - started)
  }
  return out
}

/**
 * Sample the video and run pose detection on each sampled frame.
 *
 * Long clips get a cheap low-rate scan first to find where the racket hand
 * peaks, then only the couple of seconds around that moment are sampled
 * densely. That is both faster than sampling everything and higher resolution
 * where the serve actually happens.
 */
export async function extractFrames(
  video: HTMLVideoElement,
  landmarker: PoseLandmarker,
  opts: {
    onProgress?: (p: ExtractProgress) => void
    /** Each pose as it is read, for the waiting screen. Changes nothing measured. */
    onPose?: (sample: PoseSample) => void
    signal?: AbortSignal
    /** Which serve in the clip to sample, when the scan finds several. */
    serveIndex?: number
    /** Serve times already found by `scanForServes`, to skip scanning again. */
    knownServeTimes?: number[]
    /** Where the people are, for pointing the pose model at the server. */
    people?: FindPeople
    /** Seconds of file per second of serve, when the clip is known to be slow motion. */
    stretch?: number
    /** The file's own frame rate, where its container or the camera says: see `readingPlan`. */
    fileFps?: number
  } = {},
): Promise<{
  frames: Frame[]
  fps: number
  window: { start: number; end: number }
  serves: { count: number; index: number }
  /**
   * Whether the window was found or guessed. False only when a long clip was
   * scanned and no serve stood out, which changes what a later refusal means.
   */
  located: boolean
  /**
   * Where the serves in this clip are, as used for this pass — handed back so a
   * caller who is going to read the same clip again does not have to scan for
   * them a second time. Empty for a clip short enough to skip the scan.
   */
  times: number[]
  /** The square the pose model read, in source pixels, or none for the whole frame. */
  crop?: Crop
  /** Where the file's frames fall against whole multiples of its rate, in seconds. */
  filePhase: number
}> {
  const { onProgress = () => {}, onPose, signal, serveIndex = -1, knownServeTimes: known } = opts
  const duration = video.duration
  const aspect = video.videoWidth / Math.max(1, video.videoHeight)

  const check = () => {
    if (signal?.aborted) throw new Cancelled()
  }

  // Set once the window is known, below; the scan above reads its own.
  let input = poseInput(video, undefined)
  const detectPose = await poseDetector(landmarker)
  const detect = async (): Promise<{ image: Landmark[]; world: Landmark[] } | null> => {
    input.draw?.()
    const res = await detectPose(input.source, nextVideoTimestamp(landmarker, video.currentTime))
    const image = res.landmarks?.[0]
    const world = res.worldLandmarks?.[0]
    if (!image || !world) return null
    return {
      // Back to whole-frame coordinates first, so the aspect correction and
      // everything after it read a cropped frame exactly as an uncropped one.
      image: image.map((l) => toImageLandmark(input.back(toLandmark(l)), aspect)),
      // World landmarks are metres about the hips; a crop does not move them.
      world: world.map(toLandmark),
    }
  }

  const times =
    duration <= SINGLE_PASS_SECONDS * Math.max(1, opts.stretch ?? 1)
      ? []
      : // A caller sweeping every serve in a clip already knows where they are;
        // re-deriving that once per serve is the single most wasteful thing this
        // module can do, since the scan covers the whole clip each time.
        (known ??
        (await scanForServes(video, landmarker, {
          signal,
          onProgress: (ratio) => onProgress({ phase: 'scanning', ratio }),
          people: opts.people,
        })))

  const { start, end, serves, located } = readWindow(duration, times, serveIndex, opts.stretch)

  const crop = await findCrop(video, opts.people, start, end, check)
  input = poseInput(video, crop)

  const place = opts.fileFps ? await framePlace(video, opts.fileFps, start) : { phase: 0 }
  const filePhase = place.phase
  const { times: moments, rate: fps, onFrames } = readingPlan(start, end, opts.fileFps, {
    phase: filePhase,
    firstFrame: place.firstFrame,
    stretch: opts.stretch,
    // `seekTo` stops short of the end, and past that a moment shows an earlier frame.
    seekableTo: duration - SEEK_END_MARGIN,
  })
  const samples: PoseSample[] = []

  for (let i = 0; i < moments.length; i++) {
    check()
    const t = moments[i]
    // A frame filed at a time the playhead never reached is the one failure
    // nothing downstream can see: the landmarks are real, they just belong to
    // another moment, and the swing is then measured out of order. A missing
    // sample is already an ordinary outcome here — `detect` returns null on any
    // frame the model found nobody in — so dropping it costs nothing new.
    //
    // A moment on a known frame is filed as itself: that frame's middle, even
    // to the digit, and safe to seek again. Otherwise under what `seekTo`
    // reports, in case some browser does report the frame.
    const at = await seekTo(video, t)
    const sample: PoseSample = { t: at === false || onFrames ? t : at, pose: at === false ? null : await detect() }
    samples.push(sample)
    onPose?.(sample)
    onProgress({ phase: 'tracking', ratio: (i + 1) / moments.length })
  }

  // The misses are handed on rather than quietly skipped, because a hole is
  // information and closing over it destroys it twice. Short ones are filled
  // from the motion either side — a limb behind the body for a frame or two is
  // the commonest thing that happens on amateur footage, and there is no reason
  // to measure the serve around it. Long ones stay open, and the compacted array
  // that results is why nothing downstream may size a window in array positions:
  // see `clockOf` in phases.ts.
  const frames = bridgeDetectionGaps(samples, opts.stretch)

  return { frames, fps, window: { start, end }, serves, located, times, crop, filePhase }
}

/** Reads a pose inside a box of the current video frame — RTMPose, from `refineEngine.ts`. */
export type ReadPose = (
  video: HTMLVideoElement,
  box: [number, number, number, number],
) => Promise<{ points: Pt[]; scores: number[] }>

/**
 * RTMPose's second read of the frames from `from` to `to`, folded in joint by
 * joint (see `rtmpose.ts`), or the frames untouched.
 *
 * ALL OR NOTHING. A window read half by one model and half by the other would
 * put a seam in the wrist path exactly where contact and the drop are timed —
 * the two models place a joint a percent or two of body height apart — so a
 * pass that is cancelled, or whose seek does not land, hands back the frames
 * it was given and reports nothing refined.
 *
 * NO CLOCK DECIDES IT. It used to be abandoned past six seconds of wall clock,
 * or when its first frames projected past them, to keep a slow phone's
 * analysis the length it was before this existed. That made which model read
 * a serve depend on how busy the device was at that moment: the landing's
 * licensed clip read 84 with its drop seen when the pass finished, and 83
 * with the trophy and drop on one instant when it was abandoned, five times
 * in five on a loaded machine (Mirror's engine finding). A player's serves are
 * compared with each other, so they are read by the same model every time,
 * however long it takes; the wait is said on screen ("Sharpening the swing").
 */
export async function refineSwing(
  video: HTMLVideoElement,
  frames: Frame[],
  from: number,
  to: number,
  read: ReadPose,
  opts: { signal?: AbortSignal } = {},
): Promise<{ frames: Frame[]; refined: number }> {
  const lo = Math.max(0, from)
  const hi = Math.min(frames.length - 1, to)
  const total = hi - lo + 1
  if (total < 1) return { frames, refined: 0 }
  const out = frames.slice()
  // Pointed at the body and an arm's reach above it, so a hand MediaPipe lost at contact is still in view (S3.2).
  const reach = armReach(frames)
  for (let i = lo; i <= hi; i++) {
    if (opts.signal?.aborted) throw new Cancelled()
    const at = await seekTo(video, frames[i].t)
    if (at === false) return { frames, refined: 0 }
    const { points, scores } = await read(video, swingBox(frames[i], video.videoHeight, reach))
    out[i] = refineFrame(frames[i], points, scores, video.videoHeight)
  }
  return { frames: out, refined: total }
}

/**
 * A handful of frames spread across the clip, to check the framing before
 * committing to the full analysis.
 *
 * The whole pipeline is half a minute of work, and a clip filmed from across
 * the court or with the player's feet cut off will spend all of it to arrive at
 * a report hedged into uselessness. Six detections costs under two seconds and
 * catches that while the player is still standing on the court holding the
 * phone — which is the only moment the advice "step back and film it again" is
 * worth anything.
 */
export async function preflight(
  video: HTMLVideoElement,
  landmarker: PoseLandmarker,
  opts: { samples?: number; signal?: AbortSignal; people?: FindPeople } = {},
): Promise<Frame[]> {
  const n = opts.samples ?? 6
  const aspect = video.videoWidth / Math.max(1, video.videoHeight)
  const out: Frame[] = []
  // Pointed at the server like the passes after it, so a distant player is not
  // refused as "nobody in frame" by the one check meant to spare them a wasted
  // half-minute. The landmarks come back in whole-frame coordinates, so "too
  // far away" is still judged on the player's true size in the frame.
  const crop = await findCrop(video, opts.people, video.duration * 0.12, video.duration * 0.88, () => {
    if (opts.signal?.aborted) throw new Cancelled()
  })
  const input = poseInput(video, crop)
  const detectPose = await poseDetector(landmarker)

  for (let i = 0; i < n; i++) {
    if (opts.signal?.aborted) throw new Cancelled()
    // Spread across the middle of the clip: the very start and end are often a
    // hand reaching for the phone.
    const t = video.duration * (0.12 + (0.76 * i) / Math.max(1, n - 1))
    const at = await seekTo(video, t)
    if (at === false) continue
    input.draw?.()
    const res = await detectPose(input.source, nextVideoTimestamp(landmarker, video.currentTime))
    const image = res.landmarks?.[0]
    const world = res.worldLandmarks?.[0]
    if (!image || !world) continue
    out.push({
      index: out.length,
      t: at,
      image: image.map((l) => toImageLandmark(input.back(toLandmark(l)), aspect)),
      world: world.map(toLandmark),
      visibility: 0,
    })
  }

  return out
}

/**
 * Read raw pixels at each of `times`, downscaled, one frame at a time.
 *
 * Only the ball tracker needs pixels, and it needs very few of them: a tennis
 * ball is a handful of pixels across even at full resolution, and the detector
 * works on colour, motion and roundness rather than detail.
 *
 * `read` is handed each frame and the one before it — everything the tracker
 * looks at — and whatever it returns is kept instead of the pixels. Two
 * `ImageData` are live at a time, and that is the whole point of the shape.
 * This used to capture the window and hand back the array: at the default 256
 * wide a portrait frame is 256×455, so 466 KB each rather than the 147 KB a
 * landscape frame costs, and a toss-to-contact window of 40–55 frames put
 * 19–26 MB resident on a phone that is concurrently holding a 9 MB pose model
 * and the MediaPipe heap. The app recommends slow motion, which stretches that
 * window further. Peak is now under a megabyte at any window length.
 *
 * A frame that will not seek is skipped rather than stamped with a time it is
 * not from, which would put the ball on a parabola through moments it never
 * occupied. The tracker copes with gaps — the ball is lost against sky on
 * plenty of frames — so a miss is an ordinary outcome.
 */
export async function readBitmaps<T>(
  video: HTMLVideoElement,
  times: number[],
  read: (frame: ImageData, previous: ImageData | undefined, t: number) => T,
  opts: {
    signal?: AbortSignal
    maxWidth?: number
    /** Read only this rectangle of the source, in its pixels — see `tossRegion`. */
    region?: { x: number; y: number; w: number; h: number }
  } = {},
): Promise<T[]> {
  const { signal, maxWidth = 256 } = opts
  const region = opts.region ?? { x: 0, y: 0, w: video.videoWidth, h: video.videoHeight }
  const scale = Math.min(1, maxWidth / Math.max(1, region.w))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(region.w * scale))
  canvas.height = Math.max(1, Math.round(region.h * scale))
  // `willReadFrequently` keeps the canvas on the CPU; without it every
  // getImageData stalls on a GPU readback, which is most of the cost here.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  const out: T[] = []
  let previous: ImageData | undefined
  for (const t of times) {
    // Checked per frame rather than once at the end. Cancelling used to leave
    // the whole window still to capture, seek by seek, against a report nobody
    // was going to see.
    if (signal?.aborted) break
    const at = await seekTo(video, t)
    if (at === false) continue
    ctx.drawImage(video, region.x, region.y, region.w, region.h, 0, 0, canvas.width, canvas.height)
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height)
    // What `seekTo` reports. These are mostly the pose read's own stamps, so
    // the ball's flight is fitted against the frames' own even times.
    out.push(read(frame, previous, at))
    previous = frame
  }
  return out
}

/**
 * Grab a still at each keyframe for the filmstrip.
 *
 * `decorate` runs after the video frame is painted and before the image is
 * encoded, so the caller can draw over it — the stills are the only part of a
 * serve that outlives the session, and a bare frame is far less use weeks later
 * than one showing the tracked body and the angle it was judged on.
 *
 * STOPS SEEKING WHEN CANCELLED, AND DOES NOT THROW. This was the one pass in
 * the pipeline that took no signal at all, so pressing stop left six seeks and
 * six JPEG encodes still to run against a report nobody was going to see — and
 * the sweep is where that bites, because stopping it is an ordinary thing to do
 * and every swept serve captures its stills.
 *
 * Returning short rather than throwing `Cancelled` is the whole point, and the
 * two are not interchangeable here. By the time this runs the serve is fully
 * measured; the stills are decoration on top of it. `sweepServes` drops a
 * `Cancelled` serve without counting it — correctly, since stopping is not a
 * verdict on a serve nobody finished reading — so throwing from here would
 * discard a complete measurement in order to save six seeks, which is the
 * expensive half of the trade rather than the cheap one. A short array leaves
 * the later phases with no thumbnail, which is a state the report already draws
 * for, since older saved reports have had theirs stripped by the prune.
 */
export async function captureThumbnails(
  video: HTMLVideoElement,
  times: number[],
  decorate?: (ctx: CanvasRenderingContext2D, index: number, size: { w: number; h: number }) => void,
  maxWidth = 420,
  signal?: AbortSignal,
): Promise<string[]> {
  const scale = Math.min(1, maxWidth / Math.max(1, video.videoWidth))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(video.videoWidth * scale)
  canvas.height = Math.round(video.videoHeight * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return times.map(() => '')

  const out: string[] = []
  for (let i = 0; i < times.length; i++) {
    // Checked per frame rather than once at the top, for the same reason
    // `readBitmaps` does it: the cost being saved is the remaining seeks, and
    // they are spent one at a time.
    if (signal?.aborted) break
    // No still rather than the wrong one. A frame captioned "contact" showing
    // the trophy position, with the contact skeleton drawn over it, is a picture
    // that disagrees with itself — and these are the part of a serve that
    // outlives the clip. The report already draws a placeholder for a missing
    // still, because older saved reports have their stills stripped.
    if ((await seekTo(video, times[i])) === false) {
      out.push('')
      continue
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    decorate?.(ctx, i, { w: canvas.width, h: canvas.height })
    out.push(canvas.toDataURL('image/jpeg', 0.72))
  }
  return out
}
