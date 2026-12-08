/**
 * The milestone track (Summit S4.3, built at S1.3 for Progress and Today):
 * what a player has reached, and the closest thing they haven't.
 *
 * Built only from tests the app already has, so nothing here is a new claim:
 * - a fault fixed: its graduation (`standing`), held now, not just once;
 * - the 70 and 85 lines crossed by a typical serve (a trip of
 *   `MIN_TRIP_SERVES` or more), each only when the player started below it;
 * - second serves clearly more often in than on the first tagged trip
 *   (`clearlyMoreIn`);
 * - clearly faster than the first trip with readings: ranges apart (`apart`),
 *   within one serve type (S4.2);
 * - the steadiest session yet: the tightest gap between best and worst serve
 *   (`buildConsistencyTrend`), set after the first basket and tighter than it.
 *
 * A milestone the player can't move toward is left off the track: no
 * second-serve item without tagged second serves, no 70 for a player who
 * started at 79. So the count is "3 of 5" for one player and "1 of 4" for
 * another, and every item on it is one they can reach.
 *
 * Like `sixWeekMilestone`, nothing here can be reached by tapping: only by
 * serves filed over time. And a reached milestone is said as a fact, not a
 * congratulation.
 */
import { SOLID_SCORE, STRONG_SCORE } from './analysis/geometry'
import type { FlawId } from './analysis/flaws'
import { CHECK_SERVES, progressionFor } from './analysis/progressions'
import { FAULT_NAME, standing } from './graduation'
import { MIN_TRIP_SERVES, buildConsistencyTrend, buildProgress, currentRubricEra, shortDate, sixWeekMilestone, type Progress } from './progress'
import { clearlyMoreIn, inLine, secondInByTrip } from './secondServe'
import { apart, speedByType } from './speedTrend'
import type { ServeTag, Session } from './storage/db'
import type { ServeType } from './storage/prefs'
import type { TripRecord } from './storage/ledger'

export type MilestoneId = 'fixed' | 'solid' | 'strong' | 'secondIn' | 'faster' | 'steadier'

export interface Milestone {
  id: MilestoneId
  /** Its name on the track: two or three words. */
  name: string
  reached: boolean
  /** When it was reached. */
  at?: number
  /** One line: what was reached, or how close it is. */
  line: string
  /** How far along one not yet reached is, 0 to under 1: picks the closest. */
  near: number
}

export interface MilestoneTrack {
  /** In the order a player usually reaches them. */
  items: Milestone[]
  reached: number
  /** The newest one reached. */
  latest?: Milestone
  /** The nearest one not reached. */
  closest?: Milestone
}

const clamp = (n: number) => Math.max(0, Math.min(0.99, n))

/** A fault fixed: the newest one holding, or the one closest to its pass mark. */
function fixedFault(sessions: readonly Session[]): Milestone | undefined {
  const era = currentRubricEra([...sessions].sort((a, b) => a.createdAt - b.createdAt))
  const seen = new Set<FlawId>()
  for (const s of era) for (const f of s.diagnosis?.flaws ?? []) if (f.detected) seen.add(f.flaw)
  if (!seen.size) return undefined
  let held: { flaw: FlawId; since: number; clean: number; read: number } | undefined
  let close: { flaw: FlawId; clean: number; lately: number; pass: number; near: number } | undefined
  for (const flaw of seen) {
    const st = standing(sessions, flaw)
    if (st.held) {
      if (!held || st.held.since > held.since) held = { flaw, since: st.held.since, clean: st.held.clean, read: st.held.read }
      continue
    }
    if (!st.lately) continue
    const pass = progressionFor(flaw)?.pass ?? CHECK_SERVES - 1
    const clean = st.lately - st.namedLately
    const near = clamp(clean / pass)
    if (!close || near > close.near) close = { flaw, clean, lately: st.lately, pass, near }
  }
  if (held) {
    return {
      id: 'fixed',
      name: 'A fault fixed',
      reached: true,
      at: held.since,
      line: `${FAULT_NAME[held.flaw]} fixed: not seen on ${held.clean} of your last ${held.read} serves.`,
      near: 1,
    }
  }
  return {
    id: 'fixed',
    name: 'A fault fixed',
    reached: false,
    line: !close
      ? 'Film a few more serves to see a fault go.'
      : close.clean
        ? `${FAULT_NAME[close.flaw]}: gone on ${close.clean} of your last ${close.lately} serves. ${close.pass} of ${CHECK_SERVES} fixes it.`
        : `${FAULT_NAME[close.flaw]}: still there on ${close.lately === 1 ? 'your one serve so far' : `all of your last ${close.lately} serves`}. ${close.pass} clean of ${CHECK_SERVES} fixes it.`,
    near: close?.near ?? 0,
  }
}

/** A line crossed by the typical serve, when the player started below it. */
function band(sessions: Session[], ledger: readonly TripRecord[], line: number, id: 'solid' | 'strong', name: string): Milestone | undefined {
  const form = buildProgress(sessions, undefined, ledger)
  if (!form) return undefined
  const full = currentRubricEra(form.trips).filter((t) => t.serves >= MIN_TRIP_SERVES)
  const first = full[0]
  if (!first || first.overall >= line) return undefined
  const over = full.find((t) => t.overall >= line)
  if (over) {
    return { id, name, reached: true, at: over.createdAt, line: `Your typical serve reached ${line} on ${shortDate(over.createdAt)}.`, near: 1 }
  }
  const latest = full[full.length - 1]
  const gap = line - latest.overall
  return {
    id,
    name,
    reached: false,
    line: `Your typical serve is ${gap} ${gap === 1 ? 'point' : 'points'} below ${line}.`,
    near: clamp((latest.overall - first.overall) / (line - first.overall)),
  }
}

/** Second serves clearly more often in than on the first tagged trip. */
function secondIn(sessions: Session[], tags: readonly ServeTag[]): Milestone | undefined {
  const rates = secondInByTrip(sessions, tags)
  const first = rates[0]
  if (!first) return undefined
  const name = 'More second serves in'
  const up = rates.slice(1).find((r) => clearlyMoreIn(r, first))
  if (up) {
    return { id: 'secondIn', name, reached: true, at: up.at, line: `Second serves in: ${inLine(up)} on ${shortDate(up.at)}, up from ${inLine(first)}.`, near: 1 }
  }
  const latest = rates[rates.length - 1]
  const rise = latest.inn / latest.of - first.inn / first.of
  return {
    id: 'secondIn',
    name,
    reached: false,
    line: rates.length > 1 ? `Second serves in: ${inLine(latest)} last time, against ${inLine(first)} at the start. Not clearly more yet.` : `Second serves in: ${inLine(first)}. Tag where they land next time to compare.`,
    // A rise of a quarter of serves is about what a trip of a dozen needs to be clear.
    near: rates.length > 1 ? clamp(rise / 0.25) : 0,
  }
}

/**
 * Clearly faster than the first trip with readings: the two ranges apart,
 * within one serve type (S4.2), so taking up the kick is never a slump and
 * going back to the flat serve never a record. Reached on the earliest trip
 * of any type that clears its own type's first.
 */
function faster(sessions: Session[], tags: readonly ServeTag[]): Milestone | undefined {
  const types = speedByType(sessions, tags)
  if (!types.length) return undefined
  const name = 'Clearly faster'
  const up = types
    .map((t) => t.trips.slice(1).find((trip) => apart(trip, t.trips[0]) === 'faster'))
    .filter((t) => t !== undefined)
    .sort((a, b) => a.at - b.at)[0]
  if (up) {
    return { id: 'faster', name, reached: true, at: up.at, line: `Clearly faster than when you started, on ${shortDate(up.at)}.`, near: 1 }
  }
  // Short of it: told on the type read most.
  const { trips } = types[0]
  const first = trips[0]
  const latest = trips[trips.length - 1]
  return {
    id: 'faster',
    name,
    reached: false,
    // A latest trip clear below the first is not inside its range (S4.1): said without the figure.
    line: trips.length > 1 && apart(latest, first) === 'slower' ? 'Not clearly faster than your first session yet.' : 'Your speed still sits inside the range of your first session.',
    near: trips.length > 1 ? clamp((latest.low - first.low) / Math.max(1e-6, first.high - first.low)) : 0,
  }
}

/** The steadiest session yet: the tightest gap, set after the first basket and tighter than it. */
function steadier(sessions: Session[], serveType?: ServeType): Milestone | undefined {
  const trend = buildConsistencyTrend(sessions, serveType)
  const first = trend?.points[0]
  if (!trend || !first) return undefined
  const name = 'Steadiest session'
  const later = trend.points.slice(1)
  const best = later.reduce<(typeof later)[number] | undefined>((a, p) => (!a || p.gap < a.gap ? p : a), undefined)
  if (best && best.gap < first.gap) {
    return {
      id: 'steadier',
      name,
      reached: true,
      at: best.createdAt,
      line: `Your steadiest session yet, on ${shortDate(best.createdAt)}: ${best.gap} points between your best serve and your worst.`,
      near: 1,
    }
  }
  return {
    id: 'steadier',
    name,
    reached: false,
    line: `Your first basket is still your steadiest: ${first.gap} points between your best serve and your worst.`,
    near: best ? clamp(first.gap / Math.max(1, best.gap)) * 0.9 : 0,
  }
}

/** The track: every milestone the player can move toward, how many are reached, the newest and the closest. */
export function milestoneTrack(sessions: Session[], tags: readonly ServeTag[] = [], ledger: readonly TripRecord[] = []): MilestoneTrack | undefined {
  if (!sessions.length) return undefined
  const form = buildProgress(sessions, undefined, ledger)
  const items = [
    fixedFault(sessions),
    band(sessions, ledger, SOLID_SCORE, 'solid', `Typical serve ${SOLID_SCORE}`),
    band(sessions, ledger, STRONG_SCORE, 'strong', `Typical serve ${STRONG_SCORE}`),
    secondIn(sessions, tags),
    faster(sessions, tags),
    steadier(sessions, form?.serveType),
  ].filter((m): m is Milestone => m !== undefined)
  if (!items.length) return undefined
  const done = items.filter((m) => m.reached)
  const latest = done.reduce<Milestone | undefined>((a, m) => (!a || (m.at ?? 0) > (a.at ?? 0) ? m : a), undefined)
  const closest = items.filter((m) => !m.reached).reduce<Milestone | undefined>((a, m) => (!a || m.near > a.near ? m : a), undefined)
  return { items, reached: done.length, latest, closest }
}

/** The track's count, "3 of 5 reached": the closest one's own line goes under it. */
export const trackCount = (track: MilestoneTrack): string => `${track.reached} of ${track.items.length} reached`

/**
 * The track in one line (S4.3), where there is no room for its stops' names:
 * "3 of 5 reached; next: Clearly faster", the next being the closest. With
 * every one reached, the count alone.
 */
export const trackSummary = (track: MilestoneTrack): string => (track.closest ? `${trackCount(track)}; next: ${track.closest.name}` : trackCount(track))

/**
 * What moved, in one line (Summit S1.3 on Progress, S1.4 on Today): the score
 * over the stretch when it moved, else the newest milestone reached, else the
 * closest one. When the score sat still but a fault or the speed clearly
 * moved, it says that first, so the line is never only "about where you
 * started".
 */
export function momentumLine(form: Progress | undefined, track: MilestoneTrack | undefined, span?: number): string | undefined {
  const said = form ? sixWeekMilestone(form, span) : undefined
  const flat = said !== undefined && said.endsWith('about where you started.')
  if (said && !flat) return said
  if (track?.latest) return flat ? `${track.latest.line} Your typical score is about where you started.` : track.latest.line
  // The closest only once something has moved toward it: on a first serve the streak says more.
  return said ?? (track?.closest && track.closest.near > 0 ? track.closest.line : undefined)
}
