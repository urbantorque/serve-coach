/**
 * What a fix is worth, and where a score's points go (Voice V3.1).
 *
 * The owner asked what 82 meant, how to get to 100, and what to work towards.
 * The score already knows: an area is a weighted mean of its rows that leans
 * on its weakest (`chainScore`), and the overall is a weighted mean of the
 * areas (`overallOf`). So "fix this and you'd score about N" is arithmetic on
 * the player's own serve:
 * - the row moved to the edge of its range, where it scores `SOLID_SCORE`,
 *   which is the least a fixed row scores;
 * - its area scored again the way the engine scores it;
 * - the overall scored again from the areas.
 * Nothing else moves, so it is an estimate of this serve with one thing fixed,
 * and it says so: a real serve with that fixed may change elsewhere too.
 *
 * Kept out of the entry chunk: only the report and Progress ask it.
 */
import { FUNDAMENTALS, isMeasured, overallOf } from './coaching'
import { SOFT_MEASUREMENT, effectiveWeight } from './confidence'
import { REFINE_SCORE, SOLID_SCORE, STRONG_SCORE, chainScore } from './geometry'
import type { Fundamental, FundamentalId } from './types'

type Area = Pick<Fundamental, 'id' | 'score' | 'metrics'>

/** An area's score from its rows, exactly as the engine scores it (`metrics.ts`). */
export function areaScoreOf(metrics: Fundamental['metrics']): number {
  return chainScore(
    metrics.map((m) => ({ score: m.score, weight: effectiveWeight(m) })),
    metrics.filter((m) => m.confidence >= SOFT_MEASUREMENT),
  )
}

/** The serve's overall with one row moved to the edge of its range, or undefined when it is already in it. */
export function scoreIfFixed(fundamentals: readonly Area[], rowId: string): { now: number; then: number; gain: number } | undefined {
  const area = fundamentals.find((f) => f.metrics.some((m) => m.id === rowId))
  const row = area?.metrics.find((m) => m.id === rowId)
  if (!area || !row || row.score >= SOLID_SCORE) return undefined
  const fixed = area.metrics.map((m) => (m.id === rowId ? { ...m, score: SOLID_SCORE } : m))
  // Only the moved row's share: the area's own stored score stands for its unchanged part,
  // so a report scored under an older rubric moves by this fix and nothing else.
  const delta = areaScoreOf(fixed) - areaScoreOf(area.metrics)
  const now = overallOf(fundamentals as Fundamental[])
  const then = overallOf(fundamentals.map((f) => (f.id === area.id ? { ...f, score: f.score + delta } : f)) as Fundamental[])
  return { now, then, gain: then - now }
}

/** The score's band lines, low to high, as the words under the number name them (`statusLabels.ts`). */
export const BANDS = [
  { from: REFINE_SCORE, status: 'fair' },
  { from: SOLID_SCORE, status: 'good' },
  { from: STRONG_SCORE, status: 'great' },
] as const

/** The next band line above a score, or undefined at the top band. */
export function nextBand(score: number): (typeof BANDS)[number] | undefined {
  return BANDS.find((b) => b.from > score)
}

/**
 * Where a score's missing points go: each measured area's share of the gap to
 * 100, largest first. An area's share is its weight against the others', so a
 * weak area that counts for little loses fewer points than a middling one that
 * counts for a lot.
 */
export function pointsLost(fundamentals: readonly Area[]): { id: FundamentalId; label: string; lost: number }[] {
  const measured = fundamentals.filter((f) => isMeasured(f as Fundamental))
  const total = measured.reduce((s, f) => s + FUNDAMENTALS[f.id].weight, 0)
  if (!total) return []
  return measured
    .map((f) => ({ id: f.id, label: FUNDAMENTALS[f.id].label, lost: ((100 - f.score) * FUNDAMENTALS[f.id].weight) / total }))
    .sort((a, b) => b.lost - a.lost)
}
