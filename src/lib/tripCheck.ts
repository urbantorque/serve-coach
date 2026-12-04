/**
 * The drill check, from serves recorded one at a time on court (N1.3).
 *
 * `checkDrill` judges a basket against the bar of a fault's ladder, and until
 * this it only ever saw a basket picked from the gallery and swept in one go.
 * The route the app recommends on court is the other one: record a serve, read
 * the glance, record the next. Every one of those serves was judged and saved,
 * and none was ever pooled, so that route could never say "move up a step".
 *
 * So the trip's own single-serve reports are pooled: the newest `CHECK_SERVES`
 * that could be judged for the fault, filmed since the player last moved its
 * ladder. Newest, not all: a trip of twelve serves where the first five were
 * clean and the last seven were not has not passed, and counting them all would
 * say it had. Since the move, not the whole trip: serves filmed on the step
 * below are evidence about that step.
 *
 * ONLY A STEP SERVES CAN SHOW (Summit S2.5). A step with no served ball, a toss
 * caught, a throw, a swing with no ball, was counted on serves all the same: the
 * court screen said "Drill: Toss and point" over a count of serves. Such a step
 * is now the player's to check, by its own bar, and nothing is counted for it.
 * A guided set, which exists to count serves, counts toward the drill chosen
 * for it, or the next step up with a served ball.
 *
 * Pure. The glance draws it; `App.tsx` hands it the history.
 */
import { CHECK_SERVES, checkDrill, currentDrillName, filmable, judgeServe, lastSeverity, progressionFor, rungFor, type DrillCheck, type Progression } from './analysis/progressions'
import type { FlawId } from './analysis/flaws'
import { tripsOf } from './progress'
import type { Session } from './storage/db'
import { drilledFault } from './weekPlan'
import { CHECK_YOURSELF, PASSED_LAST_STEP, PASSED_STEP, STAY_ON_STEP, faultGone } from './phrases'

/** One counted serve against the drill's fault: the court screen's dot for it. */
export type Mark = 'clean' | 'named'

export interface TripCheck extends DrillCheck {
  /** The rung the player is on, zero-based, and how many the ladder has. */
  rung: number
  steps: number
  /** That rung's drill, by name. */
  step: string
  /** When the counted serves begin: the trip's start, or the last move of the ladder. */
  since: number
  /** The counted serves, oldest first, one dot each (Summit S2.5). The dots past them are still to film. */
  marks: Mark[]
  /** A step with no served ball: its own bar, and nothing counted for it (Summit S2.5). */
  self?: string
}

/**
 * The step whose serves count (Summit S2.5), by `filmable`. A guided set
 * (`set`) counts toward its chosen drill, or from the player's own step,
 * whichever it has, up to the first step a served ball can show. Otherwise it
 * is the player's own step, and one with no served ball is theirs to check.
 */
export function countedStep(flaw: FlawId, ladder: Progression, rung: number, set?: { drill?: string }): { rung: number; self?: string } {
  if (set) {
    const chosen = set.drill === undefined ? -1 : ladder.steps.findIndex((s) => s.name === currentDrillName(set.drill!))
    const from = chosen >= 0 ? chosen : rung
    const next = ladder.steps.findIndex((s, i) => i >= from && filmable(flaw, s.name))
    if (next >= 0) return { rung: next }
  }
  const step = ladder.steps[rung]
  if (filmable(flaw, step.name) || step.check.by !== 'self') return { rung }
  return { rung, self: step.check.bar }
}

export function tripDrillCheck(
  sessions: readonly Session[],
  latest: Session,
  rungs?: Partial<Record<string, number>>,
  movedAt?: Partial<Record<string, number>>,
  /** A drill the player chose to check from the week plan (N1.4), over the plan's top. */
  target?: FlawId,
  /** The step chosen with it, which a guided set counts toward (Summit S2.5). */
  drill?: string,
): TripCheck | undefined {
  const all = [...sessions.filter((s) => s.id !== latest.id), latest]
  const trip = tripsOf(all).find((t) => t.some((s) => s.id === latest.id)) ?? [latest]
  // The fault the player came to court drilling — the top of the week plan
  // before this trip began, as a basket's check uses the plan before it — and
  // only when there was none, this serve's. Read before the trip, not before
  // this serve: the trip's own serves would otherwise move the target under
  // the player halfway through checking it.
  const primary = latest.triage?.status === 'ok' ? latest.triage.primary_flaw?.flaw : undefined
  const flaw: FlawId | undefined = target ?? drilledFault(all, trip[0].createdAt, rungs) ?? primary
  if (!flaw) return undefined
  const ladder = progressionFor(flaw)
  if (!ladder) return undefined

  const since = movedAt?.[flaw] ?? -Infinity
  const at = countedStep(flaw, ladder, rungFor(flaw, ladder, rungs, lastSeverity(all, flaw)), target ? { drill } : undefined)
  const where = { rung: at.rung, steps: ladder.steps.length, step: ladder.steps[at.rung].name, since: Math.max(trip[0].createdAt, since) }
  if (at.self) return { flaw, read: 0, clean: 0, need: ladder.pass, outcome: 'unread', marks: [], self: at.self, ...where }
  const judged = trip
    .filter((s) => s.createdAt >= since && s.createdAt <= latest.createdAt)
    .filter((s) => judgeServe(s, flaw) !== 'unread')
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-CHECK_SERVES)
  if (!judged.length) return undefined
  const check = checkDrill(flaw, judged)
  if (!check) return undefined
  return { ...check, marks: judged.map((s) => (judgeServe(s, flaw) === 'named' ? 'named' : 'clean')), ...where }
}

/** A step serves can't show, on court: its own bar, the player's to check. One sentence ahead of a bar of up to two. */
export const selfCheckLine = (bar: string): string => `${CHECK_YOURSELF} ${bar.charAt(0).toLowerCase()}${bar.slice(1)}`

/** Whether the glance should offer "Move up a step": passed, and a step left to move to. */
export const canMoveUp = (c: TripCheck): boolean => c.outcome === 'passed' && c.rung < c.steps - 1

/** The glance's line for it, in the copy rules' voice: counts, never readings. Its phrases are `phrases.ts`'s. */
export function tripCheckLine(c: TripCheck, where: 'trip' | 'practice' = 'trip'): string {
  if (c.self) return selfCheckLine(c.self)
  const scope = where === 'trip' ? 'today' : 'in this practice'
  const gone = faultGone(c.clean, c.read, scope)
  if (c.outcome === 'passed') return `${gone} ${canMoveUp(c) ? PASSED_STEP : PASSED_LAST_STEP}`
  if (c.outcome === 'not_yet') return `${gone} ${STAY_ON_STEP}`
  /*
   * Still counting. It said "Film 5 more serves and I'll tell you if you've
   * passed this step" (2026-11-25), and before that two counts to work out
   * between serves. Six dots say what's left now (Summit S2.5), so the line is
   * the tally alone, once there is something to count.
   */
  return c.clean > 0 ? faultGone(c.clean, c.read) : ''
}

/** The six dots, said: what each counted serve was, and how many are left to film. */
export function marksLabel(marks: readonly Mark[]): string {
  const clean = marks.filter((m) => m === 'clean').length
  const named = marks.length - clean
  const left = Math.max(0, CHECK_SERVES - marks.length)
  const parts = [clean ? `fault gone on ${clean}` : '', named ? `still there on ${named}` : ''].filter(Boolean).join(', ')
  return `${marks.length} of ${CHECK_SERVES} serves checked${parts ? `: ${parts}` : ''}.${left ? ` ${left} more to film.` : ''}`
}
