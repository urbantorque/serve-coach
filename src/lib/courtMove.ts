/**
 * The fix's first move, said under the fault on the court screen (Teach,
 * after the close).
 *
 * From the fence the court screen named the fault in big type ("Hitting
 * elbow at drop") and stopped there: what to change on the next serve was a
 * walk to the phone and a tap into the report away. This is that change, in
 * the words the report and Today already use:
 * - a named fault's goal, Today's own title for it ("Keep your tossing arm
 *   up");
 * - a fix led by a measurement: the first sentence of that measurement's own
 *   fix, the line the report puts under the title ("**Bend the elbow** and
 *   lead up with it, racket head down behind your back.").
 *
 * A clean serve has no move: "Keep serving like this" is already the whole of
 * it.
 */
import type { Analysis } from './analysis/types'
import { GOAL_TITLE } from './programme'

/** The title a serve with nothing to fix leads with (`pickFocus`). */
export const NOTHING_TO_FIX = 'Keep serving like this'

export function courtMove(first: Pick<Analysis['focus'], 'title' | 'why' | 'flaw'>): string | undefined {
  if (first.flaw) return GOAL_TITLE[first.flaw]
  if (first.title === NOTHING_TO_FIX || !first.why.trim()) return undefined
  // Its first sentence: a full stop inside the bold marks still ends it ("**Toss straight up.** Stand…").
  const end = first.why.search(/[.!?](\*\*)?(\s|$)/)
  if (end < 0) return first.why.trim()
  const close = first.why.slice(end + 1).startsWith('**') ? 3 : 1
  return first.why.slice(0, end + close).trim()
}
