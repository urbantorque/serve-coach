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
 * Each list below is a ratchet: a miss may leave it, never join it. A miss
 * that leaves is a note asking for its line to go, so the lists only shrink,
 * and Teach's Wave 1 empties them.
 */
import { METRICS } from '../coaching'
import { LESSONS } from '../lessons'
import { drillForMetric, faultForMetric, progressionFor, type MissSide } from '../progressions'
import { assert, check, heading, note, report } from './harness'

/** Misses with one line and one drill: no ladder, no lesson. */
const SHORT = new Set([
  'releaseHeight/low',
  'releaseHeight/high',
  'tossArmHold/high',
  'contactBelowPeak/high',
  'kneeBend/low',
  'kneeBend/high',
  'shoulderTilt/low',
  'shoulderTilt/high',
  'dropDepth/high',
  'elbowAtDrop/low',
  'elbowAtDrop/high',
  'handUnderElbow/low',
  'dropToContact/low',
  'dropToContact/high',
  'contactHeight/high',
  'ballContactHeight/low',
  'ballContactHeight/high',
  'armExtension/low',
  'armExtension/high',
  'loadRatio/low',
  'loadRatio/high',
])

/** Misses whose drill says the fix again in other words, and so gives nothing to do. */
const REPEATS = new Set(['loadRatio/high'])

/** Measurements whose two sides hand out the same drill, for opposite problems. */
const BOTH_SIDES = new Set([
  'releaseHeight',
  'tossArmHold',
  'tossPeakHeight',
  'kneeBend',
  'shoulderTilt',
  'dropDepth',
  'elbowAtDrop',
  'dropToContact',
  'contactHeight',
  'ballContactHeight',
  'armExtension',
  'loadRatio',
])

interface Miss {
  key: string
  metric: string
  side: MissSide
  fix: string
}

const misses: Miss[] = Object.entries(METRICS).flatMap(([metric, m]) =>
  (['low', 'high'] as const).filter((side) => m.fix[side]).map((side) => ({ key: `${metric}/${side}`, metric, side, fix: m.fix[side] })),
)

/** The parts of a fix a miss has, by name. */
function partsOf(miss: Miss): Record<string, boolean> {
  const m = METRICS[miss.metric]
  const flaw = faultForMetric(miss.metric, miss.side)
  const ladder = flaw ? progressionFor(flaw) : undefined
  const lesson = flaw ? LESSONS[flaw] : undefined
  return {
    saw: Boolean(m.insight[miss.side]),
    why: Boolean(lesson?.costs.length),
    feel: Boolean(ladder?.cue),
    steps: (ladder?.steps.length ?? 0) >= 3,
    easier: Boolean(ladder?.easier),
    mistake: Boolean(ladder?.mistake),
    bar: (ladder?.pass ?? 0) > 0,
  }
}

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

/** Every drill a side of a measurement can hand out: its ladder's steps, or its own. */
function drillsFor(metric: string, side: MissSide): Set<string> {
  const flaw = faultForMetric(metric, side)
  const ladder = flaw ? progressionFor(flaw) : undefined
  if (ladder) return new Set(ladder.steps.map((s) => s.name))
  return new Set([drillForMetric(metric, METRICS[metric].drill, undefined, undefined, side).drill.name])
}

heading('Every graded miss, and what it is coached with')

check('29 ways to miss, every one with a line of what I saw', () => {
  assert(misses.length === 29, `${misses.length} graded misses; the lists below were drawn for 29`)
  for (const miss of misses) assert(partsOf(miss).saw, `${miss.key} has a fix and no line of what I saw`)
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
    const { drill } = drillForMetric(miss.metric, METRICS[miss.metric].drill, undefined, undefined, miss.side)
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
