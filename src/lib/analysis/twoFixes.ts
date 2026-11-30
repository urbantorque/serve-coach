/**
 * Up to two things to work on (Teach T1.6).
 *
 * The owner asked for it on their own serve: one fix when there is one, two
 * when there are several, each explained. Never three on the report's own
 * screen: a player handed three does none of them, and the rest of a plan
 * stays in the breakdown.
 *
 * WHICH SECOND. Not the second-worst number, which is often the first fix
 * again from another angle:
 *
 * - with a causal plan (`causalPlan`), the next fault in it that sits in
 *   another body area. The plan already leaves out what the first fault
 *   causes, so the next one stands on its own;
 * - with the fallback (a card row), the next graded row a study measures,
 *   trusted and outside its band, in another body area, that the first
 *   neither causes nor is caused by (`causes.ts`).
 *
 * WHEN THE FIRST CAUSES IT. Then it isn't a second thing to work on, it's
 * the first one showing twice: the report says so in a line instead, "This is
 * also why you meet the ball below full reach. Fix this first, and that often
 * sorts itself out." (Voice V1.2: it pasted the first fix's title into "Fix
 * your … first", which a title said as a sentence can't stand.)
 */
import { CAUSES } from './causes'
import { FUNDAMENTALS, METRICS } from './coaching'
import type { FlawId } from './flaws'
import { drillForRow, missOfFocus } from './fixPlan'
import { missKey, type MissKey } from './missCoaching'
import { areaOfFault, missSide } from './progressions'
import { SOFT_MEASUREMENT } from './softness'
import type { Analysis, FundamentalId } from './types'

type Fix = Analysis['focus']

export interface TwoFixes {
  /** The second thing to work on, when there is one that stands on its own. */
  item?: Fix
  /** The line said instead, when the first fix is what causes the next. */
  follows?: string
}

/** The body area a fix belongs to: its fault's, or its row's. */
function areaOf(fix: Fix, fundamentals: Analysis['fundamentals']): FundamentalId | undefined {
  if (fix.flaw) return areaOfFault(fix.flaw)
  const miss = missOfFocus(fix, fundamentals)
  const metric = miss?.slice(0, miss.lastIndexOf('/'))
  return metric ? fundamentals.find((f) => f.metrics.some((m) => m.id === metric))?.id : undefined
}

/** Whether `cause` is a cause of `lead`, in the table. */
const causes = (cause: MissKey | FlawId | undefined, lead: MissKey | FlawId) =>
  Boolean(cause) && CAUSES.some((c) => c.lead === lead && 'miss' in c.partner && c.partner.miss === cause)

/** A sentence's opening, lowered to follow "why": "You meet the ball…" reads "you meet the ball…". */
const lowered = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export function secondFix(a: Pick<Analysis, 'fundamentals'>, plan: readonly Fix[]): TwoFixes {
  const first = plan[0]
  if (!first) return {}
  const firstArea = areaOf(first, a.fundamentals)

  if (plan.length > 1) {
    const next = plan.slice(1).find((i) => areaOf(i, a.fundamentals) !== firstArea)
    return next ? { item: next } : {}
  }

  const firstKey = first.flaw ?? missOfFocus(first, a.fundamentals)
  const rows = a.fundamentals
    .flatMap((f) => f.metrics.map((m) => ({ m, area: f.id })))
    .filter(({ m }) => m.fix && 'study' in (METRICS[m.id]?.source ?? {}) && (m.confidence ?? 1) >= SOFT_MEASUREMENT && missSide(m))
    .sort((x, y) => x.m.score - y.m.score)
  for (const { m, area } of rows) {
    const side = missSide(m)!
    const key = missKey(m.id, side)
    if (key === firstKey || area === firstArea) continue
    // The first fix's own cause is said under it already.
    if (firstKey && causes(key, firstKey)) continue
    // Said as the miss, in a player's words, where the row has them (Voice V1.2).
    const said = METRICS[m.id]?.title?.[side]
    if (firstKey && causes(firstKey, key)) {
      return { follows: said ? `This is also why ${lowered(said)}. Fix this first, and that often sorts itself out.` : `Fix this first: it often sorts out ${lowered(m.label)} too.` }
    }
    const { drill, miss } = drillForRow(m.id, m.drill ?? FUNDAMENTALS[area].drill, undefined, undefined, side)
    return { item: { title: said ?? m.label, why: m.fix!, drill, row: m.id, ...(miss ? { miss } : {}) } }
  }
  return {}
}
