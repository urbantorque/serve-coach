/**
 * Two serves on one clock (Teach T2.5).
 *
 * "Play both" puts two serves on a shared timeline so each reaches every
 * moment at the same instant (`syncPhases.ts`, N4.1): what differs is the
 * shape, not the tempo. For a fix about time that hides the fix. A slow swing
 * after the trophy and a quick one arrive at the hit together. Here each
 * serve runs on its own clock from the same moment, so the quicker one gets
 * there first and waits.
 */
import type { PhaseId } from '../analysis/types'
import type { Swing } from './swing'

/**
 * The frame a swing is at `elapsed` seconds of the serve's own clock after a
 * moment, held at `until` once it gets there. `factor` takes a slow-motion
 * clip's stretch out: seconds of file per second of serve.
 */
export function frameAfter(s: Pick<Swing, 'frames' | 'moments'>, from: PhaseId, until: PhaseId, elapsed: number, factor = 1): number {
  const i0 = s.moments[from] ?? 0
  const i1 = s.moments[until] ?? s.frames.length - 1
  const t0 = s.frames[i0].t / factor
  let i = i0
  while (i < i1 && s.frames[i + 1].t / factor - t0 <= elapsed) i++
  return i
}

/** Seconds of the serve's own clock between two moments of a swing. */
export function spanOf(s: Pick<Swing, 'frames' | 'moments'>, from: PhaseId, to: PhaseId, factor = 1): number | undefined {
  const a = s.moments[from]
  const b = s.moments[to]
  if (a === undefined || b === undefined || b <= a) return undefined
  return (s.frames[b].t - s.frames[a].t) / factor
}
