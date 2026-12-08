/**
 * Where the points go, over a session (Summit S4.5): each area's share of the
 * gap between the typical score and 100, taken over the latest session's
 * serves rather than read off one, and what the plan's two fixes are worth
 * across those same serves.
 *
 * On one serve the shares are exact: the overall is a weighted mean of the
 * measured areas (`overallOf`), so the areas' points lost (`pointsLost`) add
 * up to 100 less it. Over a session, each area's points are the mean of its
 * points on each serve, nothing on a serve where it went unmeasured, so they
 * add up to 100 less the session's mean. The typical score is the session's
 * median, so the shares are scaled to its gap, then rounded so the whole
 * points add up to it exactly: the split is the session's, and the total is
 * the number on the screen.
 *
 * A fix's worth is `scoreIfFixed` on each serve, its row moved to the edge of
 * its range, averaged over the session, nothing on a serve where the row was
 * already in range or unmeasured. One serve's arithmetic at a time, so it is
 * said with "about".
 */
import { pointsLost, scoreIfFixed } from './analysis/scoreWorth'
import type { FlawId } from './analysis/flaws'
import type { FundamentalId } from './analysis/types'
import { fixName } from './graduation'
import { faultMetric } from './lookFor'
import { MIN_TRIP_SERVES, currentRubricEra, tripsOf, typeOf, type Progress } from './progress'
import type { Session } from './storage/db'
import type { WeekPlan } from './weekPlan'

export interface AreaShare {
  id: FundamentalId
  label: string
  /** Whole points of the gap; together they add up to it. */
  points: number
}

export interface FixWorth {
  flaw: FlawId
  /** Its short name, "Tossing arm". */
  name: string
  /** About how many points it would add to the session's serves, on average. */
  points: number
}

export interface SessionPoints {
  /** 100 less the typical score. */
  gap: number
  /** Serves in the latest session it was taken over. */
  serves: number
  /** Largest first. */
  areas: AreaShare[]
  /** The plan's first two fixes, in its order, each with a row to move and worth a point or more. */
  fixes: FixWorth[]
}

/** Whole numbers that add up to `total`, each as near its share as the total allows (largest remainder). */
export function wholeShares(shares: readonly number[], total: number): number[] {
  const floors = shares.map(Math.floor)
  let left = total - floors.reduce((s, x) => s + x, 0)
  const order = shares.map((x, i) => ({ i, rest: x - Math.floor(x) })).sort((a, b) => b.rest - a.rest)
  for (const { i } of order) {
    if (left <= 0) break
    floors[i] += 1
    left -= 1
  }
  return floors
}

export function sessionPoints(sessions: Session[], form: Progress, plan?: WeekPlan): SessionPoints | undefined {
  const gap = 100 - form.latestTrip.overall
  if (gap <= 0) return undefined
  const era = currentRubricEra(
    sessions.filter((s) => s.triage?.status !== 'rejected' && typeOf(s) === form.serveType).sort((a, b) => a.createdAt - b.createdAt),
  )
  const trip = tripsOf(era).at(-1)
  if (!trip || trip.length < MIN_TRIP_SERVES) return undefined

  const sum = new Map<FundamentalId, { label: string; lost: number }>()
  for (const s of trip) {
    for (const a of pointsLost(s.fundamentals)) {
      const was = sum.get(a.id)
      sum.set(a.id, { label: a.label, lost: (was?.lost ?? 0) + a.lost })
    }
  }
  const mean = [...sum].map(([id, a]) => ({ id, label: a.label, lost: a.lost / trip.length }))
  const total = mean.reduce((s, a) => s + a.lost, 0)
  if (!total) return undefined
  const whole = wholeShares(
    mean.map((a) => (a.lost * gap) / total),
    gap,
  )
  const areas = mean
    .map((a, i) => ({ id: a.id, label: a.label, points: whole[i] }))
    .filter((a) => a.points > 0)
    .sort((a, b) => b.points - a.points)

  const fixes = (plan?.items ?? [])
    .slice(0, 2)
    .filter((item) => item.flaw)
    .map((item) => {
      const gain = trip.reduce((g, s) => {
        const row = faultMetric(s.fundamentals, item.flaw)?.id
        return g + (row ? (scoreIfFixed(s.fundamentals, row)?.gain ?? 0) : 0)
      }, 0)
      return { flaw: item.flaw!, name: fixName(item.flaw!), points: Math.round(gain / trip.length) }
    })
    .filter((f) => f.points > 0)

  return { gap, serves: trip.length, areas, fixes }
}

/** A fix's short name inside a sentence: "your tossing arm", "the racket face". */
const inLine = (name: string) => (/^(Your|The) /.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : `your ${name.charAt(0).toLowerCase()}${name.slice(1)}`)
const pts = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`

/** The lines around the split: what it is over, then what the plan's fixes are worth across it. */
export function sessionPointsLines(p: SessionPoints): string[] {
  const lines = [`Where your ${p.gap} missing points go, over the ${p.serves} serves of your latest session.`]
  const [a, b] = p.fixes
  if (a) {
    lines.push(
      b
        ? `Across that session, fixing ${inLine(a.name)} would be worth about ${pts(a.points)}, and ${inLine(b.name)} about ${pts(b.points)}.`
        : `Across that session, fixing ${inLine(a.name)} would be worth about ${pts(a.points)}.`,
    )
  }
  return lines
}
