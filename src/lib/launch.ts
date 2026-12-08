/**
 * How the ball left the racket, in words (Summit S4.8).
 *
 * Read off the speed fit with its range (`serveSpeed.ts`'s `launchOf`) and
 * never graded: a flat serve leaves a few degrees below level and a kick a few
 * above, and neither is the better one. So the words describe and never judge,
 * and no figure in degrees reaches a player: the report draws the angle and
 * says it as one of four plain bands.
 *
 * Two types are compared only when their ranges sit apart, the rule every
 * speed comparison keeps (`apart` in `speedTrend.ts`).
 */
import { SERVE_TYPE_SPECS } from './analysis/coachingCore'
import { typeOf } from './progress'
import { MIN_SPEED_SERVES, apart, readingOf } from './speedTrend'
import type { Session } from './storage/db'
import type { ServeType } from './storage/prefs'
import type { ServeSpeed } from './vision/serveSpeed'

export type Launch = NonNullable<ServeSpeed['launch']>

/** One of four bands, as words that drop into "It left the racket ___". */
export function launchWords(deg: number): string {
  if (deg > 2) return 'rising'
  if (deg >= -2) return 'about level'
  if (deg >= -6) return 'below level'
  return 'well below level'
}

/** The report's two lines: the best figure's band, then the range's. */
export function launchLines(l: Launch): [string, string] {
  const low = launchWords(l.low)
  const high = launchWords(l.high)
  return [
    `It left the racket ${launchWords(l.deg)}.`,
    low === high ? `Likely ${low} either way.` : `Likely between ${low} and ${high}.`,
  ]
}

/** Why the angle stays out of the score, said once beside it. */
export const LAUNCH_FOOT = 'A flat serve leaves lower than a kick, so I leave this out of your score.'

/** A type's launches as one figure and range: the medians, as speeds are summarised. */
export interface LaunchSummary {
  type: ServeType
  serves: number
  deg: number
  low: number
  high: number
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * The type whose serves leave higher and the one whose leave lower, when
 * their ranges sit apart; otherwise nothing. Each type needs
 * `MIN_SPEED_SERVES` readings with a launch angle, and a refused report
 * counts nowhere.
 */
export function launchByType(sessions: readonly Session[]): { higher: LaunchSummary; lower: LaunchSummary } | undefined {
  const byType = new Map<ServeType, Launch[]>()
  for (const s of sessions) {
    const l = readingOf(s)?.launch
    if (!l) continue
    const list = byType.get(typeOf(s)) ?? []
    list.push(l)
    byType.set(typeOf(s), list)
  }
  const summaries: LaunchSummary[] = [...byType]
    .filter(([, ls]) => ls.length >= MIN_SPEED_SERVES)
    .map(([type, ls]) => ({ type, serves: ls.length, deg: median(ls.map((l) => l.deg)), low: median(ls.map((l) => l.low)), high: median(ls.map((l) => l.high)) }))
    .sort((a, b) => b.deg - a.deg)
  if (summaries.length < 2) return undefined
  const higher = summaries[0]
  const lower = summaries[summaries.length - 1]
  return apart(higher, lower) === 'faster' ? { higher, lower } : undefined
}

/** "Your kicks leave the racket higher than your flats." */
export function launchTypeLine(p: { higher: Pick<LaunchSummary, 'type'>; lower: Pick<LaunchSummary, 'type'> }): string {
  return `Your ${SERVE_TYPE_SPECS[p.higher.type].word}s leave the racket higher than your ${SERVE_TYPE_SPECS[p.lower.type].word}s.`
}
