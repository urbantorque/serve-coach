/**
 * Coaching for the graded misses no named fault covers (Teach T1.2 to T1.4).
 *
 * Eleven faults have a ladder and a lesson (`progressions.ts`, `lessons.ts`),
 * and eight of the 29 ways a card row can miss reach one of them through the
 * number they share (`faultForMetric`). The other 21 had one line and one
 * drill. This is where each of them gets the same as a fault: a feel, three
 * to five steps from the most guided to the most like a match, an easier way
 * in, the mistake to watch for, the bar for moving up, what it costs and what
 * good looks like, every claim cited or marked as coaching.
 *
 * Keyed by the miss, `metric/side`, because the two sides of one row are
 * opposite problems: a toss let go too low and one let go too high are not
 * one fix, and giving both the same drill is how "Speed up after the trophy"
 * came to be handed to a player who already rushed after it.
 *
 * Runtime imports stay one way: `progressions.ts` reads this table, so this
 * file takes nothing but types from it.
 */
import type { Lesson } from './lessons'
import type { MissSide, Progression, Step, StepCheck } from './progressions'
import type { Drill } from './types'

/** A graded miss: a card row and the side of its band it fell outside. */
export type MissKey = `${string}/${MissSide}`

export const missKey = (metric: string, side: MissSide): MissKey => `${metric}/${side}`

/** A miss's own coaching: a ladder and a lesson, as a fault has. */
export interface MissCoaching {
  ladder: Progression
  lesson: Lesson
}

/** Engine-judged and self-judged steps, as `progressions.ts` builds them. */
const ENGINE: StepCheck = { by: 'engine' }
export const served = (drill: Drill): Step => ({ ...drill, check: ENGINE })
export const selfChecked = (drill: Drill, bar: string): Step => ({ ...drill, check: { by: 'self', bar } })

export const MISS_COACHING: Partial<Record<MissKey, MissCoaching>> = {}
