/**
 * The pipeline bench's engine steps, DOM-free (S3.2): what `pipeline.ts` runs
 * on the true landmarks and on MediaPipe's own frames, and what
 * `scripts/pipeline-replay.mjs` runs in Node on serves the bench saved with
 * `--dump`. Moved out of the page so a change to the engine before the pose
 * models' second read can be tried on all forty drawn serves in seconds, not
 * the half hour the browser takes to film and read them again.
 */
import { assessQuality, pickFocus } from '../../lib/analysis/analyze'
import { SOFT_MEASUREMENT } from '../../lib/analysis/confidence'
import { overallOf } from '../../lib/analysis/coaching'
import { detectWithContact } from '../../lib/analysis/contact'
import { diagnose } from '../../lib/analysis/diagnose'
import { keyVisibility } from '../../lib/analysis/geometry'
import { measure } from '../../lib/analysis/metrics'
import { buildPhases, detectServe, type Skeleton } from '../../lib/analysis/phases'
import { assessSpatial, levelFrames, levelPivot, levelled, turnedPicture } from '../../lib/analysis/spatial'
import { guardPose } from '../../lib/analysis/wristGuard'
import { kneesAlongTheCourt } from '../../lib/analysis/kneeView'
import { assessResilience, triage } from '../../lib/analysis/triage'
import { NotAServeError, type Analysis, type Frame, type Fundamental } from '../../lib/analysis/types'
import { levelFlight, type BallFlight } from '../../lib/vision/ballTrack'
import { causalFocus } from '../../lib/analysis/verdict'
import type { PipelineReading } from './pipelineScore'

export function readingOf(o: {
  outcome: string
  fundamentals: Fundamental[]
  overall?: number
  focus?: string
  flaws: string[]
  hand?: string
  view?: string
  swingSamples?: number
  phases?: Record<string, number>
}): PipelineReading {
  const metrics: Record<string, number> = {}
  const units: Record<string, string> = {}
  const soft: string[] = []
  for (const f of o.fundamentals)
    for (const m of f.metrics) {
      metrics[m.id] = m.value
      units[m.id] = m.unit
      if ((m.confidence ?? 1) < SOFT_MEASUREMENT) soft.push(m.id)
    }
  return { outcome: o.outcome, overall: o.overall, focus: o.focus, flaws: o.flaws, metrics, units, soft, hand: o.hand, view: o.view, swingSamples: o.swingSamples, phases: o.phases }
}

export const phasesOf = (phases: { id: string; t: number }[]) => Object.fromEntries(phases.map((p) => [p.id, Math.round(p.t * 1000) / 1000]))

export function pipelineReading(a: Analysis): PipelineReading {
  return readingOf({
    outcome: a.triage?.status === 'rejected' ? `refused: ${a.triage.reason}` : 'measured',
    fundamentals: a.fundamentals,
    overall: a.overall,
    focus: a.focus?.title,
    flaws: (a.diagnosis?.flaws ?? []).filter((f) => f.detected).map((f) => f.flaw).sort(),
    hand: a.handedness,
    view: a.quality.view,
    swingSamples: a.quality.swingSamples,
    phases: phasesOf(a.phases),
  })
}

/**
 * `runAnalysis`'s steps after the pose models, on frames that need no model:
 * the swap guard, the keyframes (the other hand once, if the detector names
 * it), levelling, contact without a ball, the camera, the quality, measure,
 * diagnose and triage, with the same arguments. Kept in step by hand, like
 * `src/dev/mocap/engine.ts`.
 *
 * `findBall`, where the bench painted one (S3.4): the ball's flight over the
 * frames before levelling, as `findBall` reads the pixels, which is then
 * levelled with them and given to contact, measure and diagnose, as there.
 */
export function readEngine(
  input: Frame[],
  fps: number,
  aspect: number,
  findBall?: (frames: Frame[], skel: Skeleton) => BallFlight | undefined,
): { reading?: PipelineReading; refusal?: string } {
  let frames = guardPose(input)
  const unlevelled = frames
  for (const f of frames) f.visibility = keyVisibility(f)
  const turned = turnedPicture(frames)
  if (turned) return { refusal: turned.message }
  let kneesFromPicture = false
  const detect = (): Skeleton => {
    try {
      return detectServe(frames, fps, undefined, { kneesFromPicture })
    } catch (err) {
      if (err instanceof NotAServeError && err.suggestedHand) return detectServe(frames, fps, err.suggestedHand, { kneesFromPicture })
      throw err
    }
  }
  try {
    let skel = detect()
    const tilt = assessSpatial(frames, skel.keys.ready, skel.bodyHeight)
    let applied: { roll_deg: number; cx: number; cy: number } | undefined
    if (levelled(tilt.roll_deg) !== 0) {
      const pivot = levelPivot(frames)
      frames = levelFrames(frames, tilt.roll_deg, pivot)
      for (const f of frames) f.visibility = keyVisibility(f)
      skel = detect()
      applied = { roll_deg: levelled(tilt.roll_deg), ...pivot }
    }
    // Along the court, the trophy on the picture's knees (S3.1), as `runAnalysis` does.
    if (kneesAlongTheCourt(frames, skel)) {
      kneesFromPicture = true
      try {
        skel = detect()
      } catch {
        kneesFromPicture = false
      }
    }
    let ball = findBall?.(unlevelled, skel)
    if (ball && applied) ball = levelFlight(ball, applied.roll_deg, { cx: applied.cx, cy: applied.cy }, aspect)
    const fused = detectWithContact(frames, fps, skel.racket !== skel.detectedRacket ? skel.racket : undefined, ball, skel)
    skel = fused.skel
    const contact = fused.contact
    const resilience = assessResilience(frames, skel)
    const quality = assessQuality(frames, skel, fps, resilience.blur)
    const fundamentals = measure(frames, skel, quality.view === 'side', {
      ball,
      serveType: 'flat',
      contact,
      confidence: {
        frames,
        skel,
        swingSamples: quality.swingSamples,
        view: quality.view,
        ballConfidence: ball?.confidence,
        contactAgreement: contact.agreement,
        depthUnreliable: resilience.spatial.depth_unreliable,
        blur: resilience.blur,
      },
    })
    const diagnosis = diagnose(frames, skel, { ball, serveType: 'flat', aspect, blur: resilience.blur, contactAgreement: contact.agreement })
    const verdict = triage(diagnosis, resilience)
    return {
      reading: readingOf({
        outcome: verdict.status === 'rejected' ? `refused: ${verdict.reason}` : 'measured',
        fundamentals,
        overall: overallOf(fundamentals),
        focus: (causalFocus(verdict) ?? pickFocus(fundamentals))?.title,
        flaws: diagnosis.flaws.filter((f) => f.detected).map((f) => f.flaw).sort(),
        hand: skel.racket,
        view: quality.view,
        swingSamples: quality.swingSamples,
        phases: phasesOf(buildPhases(frames, skel.keys, skel.times)),
      }),
    }
  } catch (err) {
    if (err instanceof NotAServeError) return { refusal: err.message }
    throw err
  }
}

export const copyFrame = (f: Frame): Frame => ({ ...f, image: f.image.map((p) => ({ ...p })), world: f.world.map((p) => ({ ...p })) })
