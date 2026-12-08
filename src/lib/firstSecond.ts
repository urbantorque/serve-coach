/**
 * First serve against second serve, side by side and out of the fold (Summit
 * S4.4): how fast each goes, how often each goes in, and how each scores.
 *
 * A second serve is meant to be slower, safer and spun, so the speed gap is
 * said as a fact beside a pro's, never graded. Each column keeps its own rules:
 * - the speed is every tagged serve of that number with a reading, every type
 *   (`speedByServeNumber`'s rule): a second serve is usually another type,
 *   and a pro's gap is measured the same way;
 * - the in-rate is from the player's taps, every era, as `inRateByType`
 *   counts it, once there are `MIN_OUTCOMES_FOR_RATE`;
 * - the score is the latest session's typical score over that number's serves
 *   of its usual type, on that type's bands (`buildProgress`), the rule the
 *   type table keeps beside it, so a kick is scored as a kick.
 * The gap is said only when the two speed ranges are apart (`apart`), the
 * rule every speed comparison keeps, and as a fraction a player would say:
 * the copy rules keep a percentage off the screen.
 *
 * Only with both numbers tagged: with one, there is nothing to set it against.
 */
import { MIN_OUTCOMES_FOR_RATE, buildProgress, dominantType, typeOf } from './progress'
import { shareInWords } from './analysis/breakdown'
import { apart, summarise, type SpeedSummary } from './speedTrend'
import type { ServeTag, Session } from './storage/db'
import type { ServeType } from './storage/prefs'

/**
 * How much slower a pro's second serve runs than their first, as a share.
 * Tennis Abstract's top-10 averages put the ATP at about 117 mph against 96
 * (18%) and the WTA at about 102 against 84 (17%); the 2018 Australian Open's
 * last eight, men 115 against 94 and women 98 against 81, give the same.
 */
export const PRO_SECOND_SLOWER = 0.17

export interface NumberRow {
  serveNumber: 1 | 2
  /** Saved serves the player tagged with this number. */
  serves: number
  /** The type most of them were judged as: the score is on its bands. */
  type: ServeType
  /** The latest session's typical score over them, on that type's bands. */
  score?: number
  /** Where they landed, from the player's taps, once there are enough. */
  inRate?: { inServes: number; outcomes: number }
  /** The typical reading over them, when enough were read. */
  speed?: SpeedSummary
}

export interface FirstSecond {
  first: NumberRow
  second: NumberRow
  /** How much slower the second runs, as a share of the first: only when the ranges are apart. */
  slower?: number
  /** The second clearly the faster of the two. */
  quicker?: boolean
}

export function firstSecond(sessions: Session[], tags: readonly ServeTag[]): FirstSecond | undefined {
  const byId = new Map(tags.map((t) => [t.id, t]))
  const kept = sessions.filter((s) => s.triage?.status !== 'rejected')
  const row = (n: 1 | 2): NumberRow | undefined => {
    const these = kept.filter((s) => byId.get(s.id)?.serveNumber === n)
    if (!these.length) return undefined
    const type = dominantType(these)
    const form = buildProgress(these.filter((s) => typeOf(s) === type), type)
    const landed = these.map((s) => byId.get(s.id)?.outcome).filter((o) => o !== undefined)
    const speed = summarise(these)
    return {
      serveNumber: n,
      serves: these.length,
      type,
      ...(form ? { score: form.latestTrip.overall } : {}),
      ...(landed.length >= MIN_OUTCOMES_FOR_RATE ? { inRate: { inServes: landed.filter((o) => o === 'in').length, outcomes: landed.length } } : {}),
      ...(speed ? { speed } : {}),
    }
  }
  const first = row(1)
  const second = row(2)
  if (!first || !second) return undefined
  const way = first.speed && second.speed ? apart(second.speed, first.speed) : undefined
  return {
    first,
    second,
    ...(way === 'slower' ? { slower: 1 - second.speed!.ms / first.speed!.ms } : {}),
    ...(way === 'faster' ? { quicker: true } : {}),
  }
}

/**
 * The gap, said under the table: the player's own when the ranges are apart,
 * then a pro's, as a fact. Nothing when neither side was read.
 */
export function numberGapLine(p: FirstSecond): string | undefined {
  if (!p.first.speed || !p.second.speed) return undefined
  const pro = `A pro’s second serve runs about ${shareInWords(PRO_SECOND_SLOWER)} slower than their first.`
  if (p.slower !== undefined) return `Your second serve runs about ${shareInWords(p.slower)} slower than your first. ${pro}`
  if (p.quicker) return `Your second serve is the quicker one. ${pro}`
  return `Your two speeds overlap, so the gap between them is still unclear. ${pro}`
}
