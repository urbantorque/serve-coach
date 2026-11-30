/**
 * What usually causes a fix, read off the same serve (Teach T1.5).
 *
 * A coach who sees a slow swing after the trophy looks at the toss before
 * saying anything: a toss higher than it needs to be makes the player wait at
 * the top, and the cure is the toss, not the swing. The engine reads both on
 * one serve, and the report said nothing joining them. This table joins them.
 *
 * HONEST BY CONSTRUCTION. A cause is named only when this serve shows it:
 *
 * - a card row's miss counts only when the row is graded, outside its band on
 *   the named side, and not soft (the same bar a fix is held to);
 * - the stop at the top (`hitch.ts`) is measured and never graded, so its line
 *   says so, and it counts only where it was read at all (60 fps and above)
 *   and stood still for a tenth of the motion or more. On the rig a serve with
 *   no stop reads 0.015 of its motion (95th percentile 0.061) and a 0.15 s
 *   stop 0.153 (5th percentile 0.107), so a tenth separates the two.
 *
 * Every pair is how coaches read the serve, marked as such; where they come
 * from is the research brief (`.scratch/research-drills.md`): a too-high toss
 * "creates waiting, which feeds the hitch" (faults 2 and 11), a low toss as
 * low contact's cause (fault 9, `causedBy: toss_height`), a toss behind as the
 * reason a player arches back (faults 3 and 4), and a shallow drop as what
 * leaves the swing from it short (fault 5).
 */
import type { FlawId } from './flaws'
import { COACHING, type Claim } from './lessons'
import type { MissKey } from './missCoaching'
import { missSide } from './progressions'
import { SOFT_MEASUREMENT } from './softness'
import type { Analysis } from './types'

/** What on the same serve points at the cause. */
export type Partner = { miss: MissKey } | { reading: 'hitch' }

export interface Cause {
  /** The fix whose cause this is: a miss, or a named fault. */
  lead: MissKey | FlawId
  partner: Partner
  /** Said under the fix. The partner first, when the partner is the thing to fix. */
  line: string
  from: Claim['from']
}

/** The stop at the top counts from a tenth of the motion: see the head of this file. */
export const HITCH_SHARE = 0.1

export const CAUSES: readonly Cause[] = [
  {
    lead: 'loadRatio/high',
    partner: { miss: 'tossPeakHeight/high' },
    line: 'Your toss went higher than it needs to, so you waited for it at the top. Fix the toss height first.',
    from: COACHING,
  },
  {
    lead: 'loadRatio/high',
    partner: { miss: 'contactBelowPeak/high' },
    line: 'You let the ball fall a long way before hitting it, so the swing slowed to wait for it.',
    from: COACHING,
  },
  {
    lead: 'loadRatio/high',
    partner: { reading: 'hitch' },
    line: 'I measured your body standing still at the top before the swing. I don’t grade that, but it is how a swing slows.',
    from: COACHING,
  },
  {
    lead: 'ballContactHeight/low',
    partner: { miss: 'tossPeakHeight/low' },
    line: 'Your toss was low, so the ball came down before you reached full height. Fix the toss height first.',
    from: COACHING,
  },
  {
    lead: 'low_contact',
    partner: { miss: 'tossPeakHeight/low' },
    line: 'Your toss was low, so the ball came down before you reached full height. Fix the toss height first.',
    from: COACHING,
  },
  {
    lead: 'armExtension/low',
    partner: { miss: 'tossPeakHeight/low' },
    line: 'Your toss was low, so you bent your arm to meet it. A higher toss gives the arm room to stretch.',
    from: COACHING,
  },
  {
    lead: 'shoulderTilt/high',
    partner: { miss: 'contactAhead/low' },
    line: 'Your toss went behind you, so you arched back to reach it. Get the toss in front first.',
    from: COACHING,
  },
  {
    lead: 'dropToContact/low',
    partner: { miss: 'dropDepth/low' },
    line: 'Your racket never fell fully behind you, so the swing from there was short. Let it fall first.',
    from: COACHING,
  },
]

/** Whether this serve shows the partner, by the bar a fix is held to. */
function shows(a: Pick<Analysis, 'fundamentals' | 'diagnosis'>, partner: Partner): boolean {
  if ('reading' in partner) {
    const share = a.diagnosis?.hitch?.share
    return share !== undefined && share >= HITCH_SHARE
  }
  const cut = partner.miss.lastIndexOf('/')
  const metric = partner.miss.slice(0, cut)
  const side = partner.miss.slice(cut + 1)
  const row = a.fundamentals.flatMap((f) => f.metrics).find((m) => m.id === metric)
  return Boolean(row && row.fix && missSide(row) === side && (row.confidence ?? 1) >= SOFT_MEASUREMENT)
}

/**
 * What this serve shows as the cause of a fix, or nothing. The first pair
 * that holds wins: a toss the player can change comes before a ball let fall,
 * and both before the stop, which is only a reading.
 */
export function causeOn(a: Pick<Analysis, 'fundamentals' | 'diagnosis'>, lead: MissKey | FlawId | undefined): Cause | undefined {
  if (!lead) return undefined
  return CAUSES.find((c) => c.lead === lead && shows(a, c.partner))
}
