/**
 * The pipeline bench without the browser (S3.2): MediaPipe's samples of a drawn
 * serve, saved once by `node scripts/pipeline.mjs --dump`, read again by the
 * engine's steps in Node, beside the truth read on the same moments.
 *
 * What it can try: anything the engine does with MediaPipe's frames before the
 * second model reads the swing, such as a guard on the wrist path or a change
 * to the keyframe search. What it cannot: the person crop, RTMPose's refine or
 * anything else that reads pixels. A change adopted from here is still run
 * through the whole bench in the browser before it counts.
 *
 * Dev tooling: nothing here ships.
 */
import { LM, type Side } from '../../lib/analysis/geometry'
import { bridgeDetectionGaps, type PoseSample } from '../../lib/analysis/kalman'
import type { Frame, Landmark } from '../../lib/analysis/types'
import { copyFrame, readEngine } from './pipelineEngine'
import { compareReadings, type ServeRow } from './pipelineScore'

/** One drawn serve as the bench read it: MediaPipe's dense read and the filmed truth. */
export interface PipelineDump {
  serve: string
  hand: Side
  /** The rate the dense read sampled at, from its own steps. */
  fps: number
  aspect: number
  /** The rate the serve was filmed at: frame k shows from k / filmFps. */
  filmFps: number
  samples: PoseSample[]
  film: Frame[]
}

/** The filmed frame on screen at `t`, as `pipeline.ts` reads it. */
const frameAt = (d: PipelineDump, t: number) => d.film[Math.max(0, Math.min(d.film.length - 1, Math.floor(t * d.filmFps + 1e-6)))]

/** Body height in the picture, from the true landmarks, as `pipeline.ts` measures it. */
const heightIn = (truth: Landmark[]) => (Math.max(truth[LM.leftAnkle].y, truth[LM.rightAnkle].y) - truth[LM.nose].y) / 0.93

/**
 * Read one saved serve again: `prepare` is the change being tried, given
 * MediaPipe's frames with their short gaps bridged, as the first keyframe search
 * has them. Returns a bench row whose `whatIf.replay` is the read, so
 * `summarise` totals it beside the truth.
 */
export function replay(d: PipelineDump, prepare: (frames: Frame[], samples: PoseSample[]) => Frame[] = (f) => f): ServeRow {
  const times = d.samples.length ? d.samples.map((s) => s.t) : []
  const truthFrames = times.map((t, i) => {
    const f = frameAt(d, t)
    return { ...f, index: i, t, image: f.image.map((p) => ({ ...p })), world: f.world.map((p) => ({ ...p })) }
  })
  const truth = readEngine(truthFrames, d.fps, d.aspect)
  const row: ServeRow = { serve: d.serve, look: 'replay', gate: 'on', outcome: 'failed', frames: d.samples.length, found: 0, onFigure: 0, wristSeen: 0, refined: 0 }
  row.truth = truth.reading
  if (!truth.reading || truth.reading.outcome !== 'measured') {
    row.outcome = 'truth refused'
    return row
  }
  const bridged = d.samples.some((s) => s.pose) ? bridgeDetectionGaps(d.samples) : []
  if (bridged.length < 8) return row
  const frames = prepare(bridged.map(copyFrame), d.samples)
  const r = readEngine(frames.map(copyFrame), d.fps, d.aspect)
  const contactT = truth.reading.phases?.contact
  const wrist = d.hand === 'left' ? LM.leftWrist : LM.rightWrist
  let contactWrist: number | undefined
  if (contactT !== undefined) {
    const near = frames.filter((f) => Math.abs(f.t - contactT) <= 0.1)
    if (near.length)
      contactWrist =
        Math.round(
          Math.max(
            ...near.map((f) => {
              const tr = frameAt(d, f.t).image
              const dist = (k: number) => Math.hypot(f.image[k].x - tr[wrist].x, f.image[k].y - tr[wrist].y)
              return Math.min(dist(LM.leftWrist), dist(LM.rightWrist)) / heightIn(tr)
            }),
          ) * 10000,
        ) / 10000
  }
  row.outcome = r.reading?.outcome === 'measured' ? 'measured' : 'refused'
  row.detail = r.reading ? r.reading.outcome : r.refusal
  row.whatIf = {
    replay: {
      outcome: r.reading ? r.reading.outcome : (r.refusal ?? 'none'),
      reading: r.reading,
      contactWrist,
      ...(r.reading?.outcome === 'measured' ? { errors: compareReadings(r.reading, truth.reading) } : {}),
    },
  }
  return row
}
