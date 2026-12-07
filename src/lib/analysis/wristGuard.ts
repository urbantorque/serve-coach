/**
 * A wrist that leaves its path for a sample or two and comes back (Summit S3.2).
 *
 * Both pose models do it at the moments the serve is read at. On the drawn
 * serves of the pipeline bench MediaPipe put the racket hand at the hip on the
 * frame of contact; on the real clip 0SAQUE it put it there for the two samples
 * before contact and found it again on the next (Apex's probe,
 * `docs/apex/bench/real-probe.json`). A hand that is overhead, then at the
 * hip, then overhead again, a thirtieth of a second apart each way, is not a
 * hand: it is the model losing one.
 *
 * Measured against the Bath capture filmed at 30 fps, the fastest a real wrist
 * moves between two frames is 0.27 of the body's picture height from the
 * baseline phone and 0.16 from the back fence, about 8.5 heights a second at
 * every rate. So a jump past `WRIST_JUMP`, into a stretch of no more than
 * `MAX_EXCURSION` seconds and straight back out of it, where the path
 * either side of the stretch agrees with itself at that speed, is rejected. The
 * stretch is filled the way `bridgeDetectionGaps` fills a missed detection: a
 * cubic through the samples either side, at zero visibility, because nobody saw
 * it.
 *
 * Only an excursion that comes back is touched. A fast real swing never
 * leaves and returns inside a twentieth of a second, so the guard cannot cut
 * the top off a real arc; and a hand the model loses and never finds again is
 * left as it was, because nothing says where it went. That one is RTMPose's
 * to find (`refineSwing`'s box).
 */
import { LM } from './geometry'
import { BRIDGED_VISIBILITY, lagrange } from './kalman'
import { unswapFrames } from './swapGuard'
import type { Frame } from './types'

/**
 * A jump past this share of the body's height between two samples a thirtieth
 * of a second or less apart is a misplaced wrist, not a moving one: the
 * brief's figure, against a fastest real wrist of 0.27 a frame at 30. Further
 * apart it grows with the time, 9 heights a second, so a slow clip's real
 * swing is not cut. Closer together it does not shrink: at 120 a second the
 * tracker's own jitter between two samples is a sizeable part of it.
 */
export const WRIST_JUMP = 0.3

/** The longest stretch, in seconds, a misplaced wrist is rejected over: about four frames at 30 a second. */
export const MAX_EXCURSION = 0.15

/**
 * Each wrist, and what is filled with it: the hand points that ride along with
 * it, as `rtmpose.ts` carries them, and the elbow. A model that loses a hand
 * loses the forearm with it: on the drawn serves, filling the wrist alone left
 * the elbow by the hip and read the arm at contact bent to 25–78 degrees on
 * seven of them, where it was straight to 150.
 */
const WRISTS: { wrist: number; carries: number[] }[] = [
  { wrist: LM.leftWrist, carries: [LM.leftElbow, 17, 19, 21] },
  { wrist: LM.rightWrist, carries: [LM.rightElbow, 18, 20, 22] },
]

/** Standing height in the picture, frame heights: the median nose-to-ankle span over 0.93, as the benches measure it. */
export function pictureStature(frames: Frame[]): number {
  const spans = frames
    .map((f) => Math.max(f.image[LM.leftAnkle]?.y ?? 0, f.image[LM.rightAnkle]?.y ?? 0) - (f.image[LM.nose]?.y ?? 0))
    .filter((h) => h > 0)
    .sort((a, b) => a - b)
  return spans.length ? spans[spans.length >> 1] / 0.93 : 0
}

/**
 * The samples on which a wrist was misplaced, per wrist landmark: the start
 * and end (inclusive) of every excursion found.
 */
export function wristExcursions(frames: Frame[], stature = pictureStature(frames)): { wrist: number; from: number; to: number }[] {
  const out: { wrist: number; from: number; to: number }[] = []
  if (!(stature > 0) || frames.length < 3) return out
  const reach = (dt: number) => WRIST_JUMP * stature * Math.max(1, dt * 30)
  for (const { wrist } of WRISTS) {
    const at = (k: number) => frames[k].image[wrist]
    const dist = (a: number, b: number) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y)
    for (let i = 1; i < frames.length - 1; i++) {
      if (dist(i, i - 1) <= reach(frames[i].t - frames[i - 1].t)) continue
      // A jump away at i: look for the jump back, within the longest excursion.
      for (let j = i; j < frames.length - 1 && frames[j].t - frames[i].t <= MAX_EXCURSION + 1e-9; j++) {
        const back = dist(j + 1, j) > reach(frames[j + 1].t - frames[j].t)
        const agrees = dist(j + 1, i - 1) <= reach(frames[j + 1].t - frames[i - 1].t)
        if (back && agrees) {
          out.push({ wrist, from: i, to: j })
          i = j
          break
        }
      }
    }
  }
  return out
}

/**
 * The frames with every wrist excursion filled from the path either side, and
 * how many samples were filled. The frames passed in are not changed.
 */
export function guardWrists(frames: Frame[]): { frames: Frame[]; filled: number } {
  const found = wristExcursions(frames)
  if (!found.length) return { frames, filled: 0 }
  const out = frames.map((f) => ({ ...f, image: f.image.slice(), world: f.world.slice() }))
  let filled = 0
  for (const { wrist, from, to } of found) {
    const carries = WRISTS.find((w) => w.wrist === wrist)!.carries
    // Two samples either side where there are two, as a missed detection is filled.
    const support = [from - 2, from - 1, to + 1, to + 2].filter((k) => k >= 0 && k < frames.length)
    const ts = support.map((k) => frames[k].t)
    for (const side of ['image', 'world'] as const) {
      for (const lm of [wrist, ...carries]) {
        if (!frames[0][side][lm]) continue
        const xs = support.map((k) => frames[k][side][lm].x)
        const ys = support.map((k) => frames[k][side][lm].y)
        const zs = support.map((k) => frames[k][side][lm].z)
        for (let k = from; k <= to; k++) {
          const t = frames[k].t
          out[k][side][lm] = { x: lagrange(ts, xs, t), y: lagrange(ts, ys, t), z: lagrange(ts, zs, t), visibility: BRIDGED_VISIBILITY }
        }
      }
    }
    filled += to - from + 1
  }
  return { frames: out, filled }
}

/**
 * The app's guards after a pose model, in its order: a left and right traded
 * between frames put back (`unswapFrames`), then a wrist lost for a sample or
 * two put back on its path. `runAnalysis` runs it after each model, and every
 * bench and test that stands in for the app's read runs it too.
 */
export function guardPose(frames: Frame[]): Frame[] {
  return guardWrists(unswapFrames(frames).frames).frames
}
