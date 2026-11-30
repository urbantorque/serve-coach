/**
 * What each graded miss is coached with (Teach T0.2).
 *
 * The engine grades 17 measurements, and each can miss low or high where its
 * copy has a fix for that side: 29 ways to miss. A full fix says what I saw,
 * why it matters, what to feel, three or more steps from the most guided to
 * the most like a match, an easier way in, the mistake to watch for and the
 * bar for moving up. In November 2026 only the misses that lead to a fault's
 * ladder had those; the rest had one line and one drill, and the owner, on
 * their own serve, got "Speed up after the trophy" and nothing to do with it.
 *
 * Each list below was a ratchet: a miss could leave it, never join it, and
 * Teach's Wave 1 emptied them (T1.4). Empty, each is now a plain failing
 * check: a graded miss with a fix and no full coaching fails the suite, as
 * does a drill that says its fix again or one drill for opposite problems.
 */
import { METRICS } from '../coaching'
import { drillForRow, everyMissPlan, fixPlanForMiss, partsOf as planParts } from '../fixPlan'
import { POINTS, THREE_DEPTHS } from '../ladderSteps'
import { fromLine } from '../lessons'
import { stepCheckLine, type MissSide } from '../progressions'
import { cueIssues } from '../voice'
import { assert, check, heading, note, report } from './harness'

/** Misses with one line and one drill: no ladder, no lesson. Emptied by T1.4. */
const SHORT = new Set<string>([])

/** Misses whose drill says the fix again in other words, and so gives nothing to do. Emptied by T1.2. */
const REPEATS = new Set<string>([])

/** Measurements whose two sides hand out the same drill, for opposite problems. Emptied by T1.4. */
const BOTH_SIDES = new Set<string>([])

/**
 * Measurements whose two sides share a ladder on purpose: one aimed at a
 * height, not a direction. The toss height's steps toss to a rail set a
 * racket length above the reach, which corrects a toss too low and one too
 * high alike, and its cue says the height (T1.4). Its lesson names both
 * costs: waiting for a high toss, and hurrying for a low one.
 */
const TWO_SIDED = new Set(['tossPeakHeight'])

interface Miss {
  key: string
  metric: string
  side: MissSide
  fix: string
}

const misses: Miss[] = Object.entries(METRICS).flatMap(([metric, m]) =>
  (['low', 'high'] as const).filter((side) => m.fix[side]).map((side) => ({ key: `${metric}/${side}`, metric, side, fix: m.fix[side] })),
)

/** The parts of a fix a miss has, by name, read through its plan (T1.1). */
const partsOf = (miss: Miss): Record<string, boolean> => planParts(fixPlanForMiss(miss.metric, miss.side)!)

const STOP = new Set('a an the to of and or your you it its from on in at with so as all way then this that is be by for'.split(' '))
const content = (s: string) => new Set(s.toLowerCase().replace(/\*\*/g, '').match(/[a-z’']+/g)?.filter((w) => !STOP.has(w)) ?? [])

/**
 * The words a drill's "how" adds to its fix. A share of words in common can't
 * tell a repeat from a good drill: "Loose arm serve" shares three quarters of
 * its words with its fix and still says how (a light grip, straighten as you
 * reach). What a repeat lacks is anything new. Across the 29, the rhythm
 * drill added none and every other drill three or more.
 */
function adds(fix: string, drill: { how: string }): string[] {
  const said = content(fix)
  return [...content(drill.how)].filter((w) => !said.has(w))
}

/** Every drill a side of a measurement can hand out: its plan's steps. */
const drillsFor = (metric: string, side: MissSide): Set<string> =>
  new Set(
    fixPlanForMiss(metric, side)!
      .steps // The match steps that close many ladders aren't a drill for either problem.
      .filter((s) => s !== POINTS && s !== THREE_DEPTHS)
      .map((s) => s.name),
  )

heading('Every graded miss, and what it is coached with')

check('29 ways to miss, every one with a plan and a line of what I saw (T1.1)', () => {
  assert(misses.length === 29, `${misses.length} graded misses; the lists below were drawn for 29`)
  const plans = everyMissPlan()
  assert(plans.length === misses.length, `${plans.length} plans for ${misses.length} misses`)
  for (const miss of misses) assert(partsOf(miss).saw, `${miss.key} has a fix and no line of what I saw`)
  const keyed = plans.filter((p) => p.flaw).length
  note(`${keyed} plans keyed by a fault’s ladder, ${plans.length - keyed} by the miss itself`)
})

check('every line a plan can show keeps the copy rules', () => {
  let lines = 0
  for (const plan of everyMissPlan()) {
    const shown = [
      plan.saw,
      plan.fix,
      ...plan.steps.flatMap((s) => [s.name, s.how]),
      ...(plan.ladder ? [plan.ladder.cue, plan.ladder.easier, plan.ladder.mistake, ...plan.ladder.steps.map((s) => stepCheckLine(plan.ladder!, s))] : []),
      ...(plan.lesson ? [...plan.lesson.costs.flatMap((c) => [c.text, fromLine(c.from)]), plan.lesson.good.text, fromLine(plan.lesson.good.from)] : []),
    ]
    for (const text of shown) {
      lines++
      const issues = cueIssues(text)
      assert(issues.length === 0, `${plan.metric}/${plan.side}: “${text}”: ${issues.join(', ')}`)
    }
  }
  note(`${lines} lines`)
})

check('a miss with one line and one drill is on the list, and the list only shrinks', () => {
  const short: string[] = []
  for (const miss of misses) {
    const parts = partsOf(miss)
    const missing = Object.entries(parts)
      .filter(([, has]) => !has)
      .map(([part]) => part)
    if (!missing.length) {
      if (SHORT.has(miss.key)) note(`${miss.key} is complete now: take it off SHORT`)
      continue
    }
    short.push(miss.key)
    assert(SHORT.has(miss.key), `${miss.key} is missing ${missing.join(', ')}, and isn’t on the list`)
  }
  note(`${misses.length - short.length} of ${misses.length} complete; one line and one drill: ${short.join(', ')}`)
})

check('a drill that says its fix again is on the list, and the list only shrinks', () => {
  const found: string[] = []
  for (const miss of misses) {
    const { drill } = drillForRow(miss.metric, METRICS[miss.metric].drill, undefined, undefined, miss.side)
    const fresh = adds(miss.fix, drill)
    if (fresh.length >= 2) {
      if (REPEATS.has(miss.key)) note(`${miss.key}’s drill no longer says its fix again: take it off REPEATS`)
      continue
    }
    found.push(`${miss.key} (“${drill.name}” adds ${fresh.length ? fresh.join(', ') : 'nothing'})`)
    assert(REPEATS.has(miss.key), `${miss.key}: “${drill.name}” adds ${fresh.length ? `only “${fresh.join(', ')}”` : 'nothing'} to its fix`)
  }
  note(`drills that say their fix again: ${found.join('; ') || 'none'}`)
})

check('a drill handed out for both sides of one measurement is on the list, and the list only shrinks', () => {
  const found: string[] = []
  for (const metric of Object.keys(METRICS)) {
    const m = METRICS[metric]
    if (!m.fix.low || !m.fix.high) continue
    const low = drillsFor(metric, 'low')
    const shared = [...drillsFor(metric, 'high')].filter((d) => low.has(d))
    if (TWO_SIDED.has(metric)) {
      assert(shared.length > 0, `${metric} no longer shares a ladder: take it off TWO_SIDED`)
      // A shared ladder has to say a height, not a direction.
      const cue = fixPlanForMiss(metric, 'low')!.ladder!.cue
      assert(!/\b(higher|lower)\b/i.test(cue), `${metric}’s shared cue points one way: “${cue}”`)
      continue
    }
    if (!shared.length) {
      if (BOTH_SIDES.has(metric)) note(`${metric} no longer gives one drill for both sides: take it off BOTH_SIDES`)
      continue
    }
    found.push(`${metric} (${shared.join(', ')})`)
    assert(BOTH_SIDES.has(metric), `${metric} hands out ${shared.join(', ')} for too low and too high`)
  }
  note(`one drill for both sides: ${found.join('; ') || 'none'}`)
})

report()
