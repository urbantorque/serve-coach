/**
 * The engine's frames-in, verdict-out path, without a video element.
 *
 * `runAnalysis` in `analyze.ts` interleaves this with decoding, pose models,
 * the ball and the racket boxes, all of which need a browser. The steps that
 * turn landmarks into a report are pure and are called here in the same order
 * with the same arguments: detect, level if the phone was rolled, detect
 * again, resilience, quality, measure, diagnose, triage. The ball and the
 * racket detector are absent, as they are on any clip where neither is found.
 * A picture on its side is refused before any of it, as there.
 *
 * Kept in step with `runAnalysis` by hand. If that function gains a pure step,
 * this should gain it too, or the mocap bench measures an engine the player
 * never runs.
 */
import { assessQuality } from '../../lib/analysis/analyze'
import { diagnose, type Diagnosis } from '../../lib/analysis/diagnose'
import { measure } from '../../lib/analysis/metrics'
import { kneesAlongTheCourt } from '../../lib/analysis/kneeView'
import { detectServe, type Skeleton } from '../../lib/analysis/phases'
import { assessSpatial, levelFrames, levelPivot, levelled, turnedPicture } from '../../lib/analysis/spatial'
import { assessResilience, triage, type Resilience, type Triage } from '../../lib/analysis/triage'
import { NotAServeError, type Frame, type Fundamental, type Quality } from '../../lib/analysis/types'
import type { ServeType } from '../../lib/storage/prefs'

export interface EngineRun {
  frames: Frame[]
  skel: Skeleton
  resilience: Resilience
  quality: Quality
  fundamentals: Fundamental[]
  diagnosis: Diagnosis
  verdict: Triage
}

export type EngineResult = { ok: true; run: EngineRun } | { ok: false; refusal: string; error?: NotAServeError }

/**
 * `detect` in `runAnalysis`: a refusal that names the other hand is answered by
 * reading the clip again against that hand, once.
 */
function detect(frames: Frame[], fps: number, kneesFromPicture = false): Skeleton {
  try {
    return detectServe(frames, fps, undefined, { kneesFromPicture })
  } catch (err) {
    if (err instanceof NotAServeError && err.suggestedHand) return detectServe(frames, fps, err.suggestedHand, { kneesFromPicture })
    throw err
  }
}

export function runEngine(input: Frame[], fps: number, serveType: ServeType = 'flat', tier?: number): EngineResult {
  let frames = input
  let skel: Skeleton
  const turned = turnedPicture(frames)
  if (turned) return { ok: false, refusal: turned.message }
  try {
    skel = detect(frames, fps)
    const tilt = assessSpatial(frames, skel.keys.ready, skel.bodyHeight)
    if (levelled(tilt.roll_deg) !== 0) {
      const pivot = levelPivot(frames)
      frames = levelFrames(frames, tilt.roll_deg, pivot)
      skel = detect(frames, fps)
    }
    // Along the court, the trophy on the picture's knees (S3.1), as `runAnalysis` does.
    if (kneesAlongTheCourt(frames, skel)) {
      try {
        skel = detect(frames, fps, true)
      } catch {
        // The 3D knees keep a serve the picture's find none in, as `runAnalysis` does.
      }
    }
  } catch (err) {
    if (err instanceof NotAServeError) return { ok: false, refusal: err.message, error: err }
    throw err
  }

  const resilience = assessResilience(frames, skel)
  const quality = assessQuality(frames, skel, fps, resilience.blur)
  const fundamentals = measure(frames, skel, quality.view === 'side', {
    serveType,
    confidence: {
      frames,
      skel,
      swingSamples: quality.swingSamples,
      view: quality.view,
      depthUnreliable: resilience.spatial.depth_unreliable,
      blur: resilience.blur,
    },
  })
  const diagnosis = diagnose(frames, skel, tier === undefined ? { serveType } : { serveType, tier })
  const verdict = triage(diagnosis, resilience)
  return { ok: true, run: { frames, skel, resilience, quality, fundamentals, diagnosis, verdict } }
}

