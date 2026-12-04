/**
 * Every fix gets a road (Summit S2.7): a miss from a card row, judged by its
 * own row, gets what a named fault gets. A goal with weeks up its ladder, a
 * guided set counted on its row, a place on the serve path, and a goal
 * reached once it holds. "No stop at the top", the owner's own example,
 * first.
 */
import { ladderForMiss } from '../analysis/fixPlan'
import { CHECK_SERVES, everyProgression, filmable, judgeServe, ladderOf, missLaddersReady, registerMissLadders } from '../analysis/progressions'
import { MISS_ALIASES, MISS_COACHING, type MissKey } from '../analysis/missCoaching'
import { HIERARCHY, groupOf } from '../analysis/faultOrder'
import { METRICS } from '../analysis/coaching'
import { cueIssues } from '../analysis/voice'
import { chooseGoal, goalOptions, goalsReached, programmeFor } from '../programme'
import { drilledFault, weekPlan } from '../weekPlan'
import { servePath } from '../servePath'
import { graduation, graduationLine, recheckLine } from '../graduation'
import { repLine, setIntro } from '../guidedSet'
import { tripDrillCheck, tripCheckLine } from '../tripCheck'
import { goalOfFix } from '../fixGoal'
import { DEFAULTS, type Prefs } from '../storage/prefs'
import { fixPose } from '../faultDemo'
import { MISS_DEMOS } from '../faultDemoDials'
import type { Session } from '../storage/db'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const NOW = 200 * DAY
const STOP: MissKey = 'loadRatio/high'
/** Every miss with a ladder: its own, or the fault's its line names. */
const MISSES = [...Object.keys(MISS_COACHING), ...Object.keys(MISS_ALIASES)] as MissKey[]
const BAND: [number, number] = [1, 2]
const IN = 1.5
const out = (miss: MissKey) => (miss.endsWith('/high') ? 3 : 0.5)
const other = (miss: MissKey) => (miss.endsWith('/high') ? 0.5 : 3)
const metricOf = (miss: MissKey) => miss.slice(0, miss.lastIndexOf('/'))
const sideOf = (miss: MissKey) => (miss.endsWith('/high') ? 'high' : 'low') as 'high' | 'low'

let n = 0
/** A report that names no fault and leads with a miss, its row read at `value`. */
function serve(at: number, miss: MissKey, value: number, confidence = 0.9): Session {
  const metric = metricOf(miss)
  const copy = METRICS[metric]
  const ladder = ladderOf(miss)!
  return {
    id: `serve-m${n++}-0`,
    createdAt: at,
    overall: 70,
    overallStatus: 'good',
    serveType: 'flat',
    scoringVersion: 5,
    fundamentals: [
      {
        id: 'rhythm',
        label: 'Timing',
        blurb: '',
        phase: 'drop',
        score: 60,
        status: 'fair',
        headline: '',
        metrics: [
          { id: metric, label: copy.label, value, unit: '', display: '', readout: '', target: '', decimals: 2, ideal: BAND, range: [0, 4], score: 50, status: 'work', weight: 1, insight: '', phase: 'drop', confidence },
        ],
      },
    ],
    phases: [],
    triage: { status: 'ok' },
    diagnosis: { flaws: [] },
    focus: { title: copy.title?.[sideOf(miss)] ?? copy.label, why: copy.fix[sideOf(miss)], drill: ladder.steps[Math.min(1, ladder.steps.length - 1)], miss, row: metric },
  } as unknown as Session
}

/** A trip of `values.length` serves an hour apart, from `day`. */
const trip = (day: number, miss: MissKey, values: number[]) => values.map((v, i) => serve(day * DAY + i * HOUR, miss, v))
/** Newest first, as `listSummaries` hands them back. */
const history = (...trips: Session[][]) => trips.flat().sort((a, b) => b.createdAt - a.createdAt)
const prefs = (over: Partial<Prefs> = {}): Prefs => ({ ...DEFAULTS, speedUnit: 'kmh', ...over })
const named = (miss: MissKey) => history(trip(190, miss, [out(miss), out(miss), out(miss)]), trip(195, miss, [out(miss), out(miss), out(miss)]))

heading('Every fix gets a road (Summit S2.7)')

check('the misses’ ladders are there once the report’s module has loaded', () => {
  assert(missLaddersReady(), 'nothing registered the miss ladders')
  for (const miss of MISSES) assert(ladderOf(miss) === ladderForMiss(miss), `${miss}: a different ladder`)
})

check('a serve is clean of a miss inside its band, and not clean outside it on either side', () => {
  assert(judgeServe(serve(0, STOP, IN), STOP) === 'clean', 'inside the band')
  assert(judgeServe(serve(0, STOP, out(STOP)), STOP) === 'named', 'outside on its own side')
  assert(judgeServe(serve(0, STOP, other(STOP)), STOP) === 'named', 'outside on the other side counted clean')
  assert(judgeServe(serve(0, STOP, out(STOP), 0.3), STOP) === 'unread', 'a soft row judged')
  assert(judgeServe({ ...serve(0, STOP, IN), triage: { status: 'rejected' } } as unknown as Session, STOP) === 'unread', 'a refused serve judged')
  assert(judgeServe({ ...serve(0, STOP, IN), fundamentals: [] } as unknown as Session, STOP) === 'unread', 'a serve without the row judged')
})

check('“No stop at the top” is a goal with a road of weeks up its own ladder', () => {
  const sessions = named(STOP)
  const ladder = ladderOf(STOP)!
  const p = programmeFor(sessions, prefs(), NOW)!
  assert(p.goal.kind === 'miss' && p.goal.miss === STOP, `the goal is ${JSON.stringify(p.goal)}`)
  assert(p.title === goalOfFix(sessions[0].focus).goal, `titled “${p.title}”`)
  const steps = p.weeks.filter((w) => w.kind === 'step')
  assert(steps.length === ladder.steps.length - 1 && p.weeks[p.weeks.length - 1].kind === 'hold', `${steps.length} steps and ${p.weeks[p.weeks.length - 1].kind} last`)
  assert(p.current.title === ladder.steps[1].name && p.current.step?.at === 2, `current “${p.current.title}”`)
  for (const w of p.weeks) assert(cueIssues(w.check).length === 0 && cueIssues(w.know).length === 0, `${w.title}: ${[...cueIssues(w.check), ...cueIssues(w.know)].join(', ')}`)
  assert(p.plan.items[0].miss === STOP, 'the plan doesn’t lead with it')
  assert(drilledFault(sessions, NOW) === STOP, 'the court check doesn’t drill it')
  note(`${p.title}: ${p.weeks.map((w) => w.title).join(' → ')}`)
})

check('its guided set says its cue, and counts its serves by the row', () => {
  const ladder = ladderOf(STOP)!
  const step = ladder.steps.find((s) => filmable(STOP, s.name))!
  const intro = setIntro(STOP, step.name)
  assert(intro?.includes(`${ladder.say}.`) === true, `the set opens with “${intro}”`)
  const before = named(STOP)
  const on = history(before, trip(199, STOP, [IN, IN, out(STOP), IN]))
  const latest = on[0]
  const c = tripDrillCheck(on, latest, { [STOP]: ladder.steps.indexOf(step) }, undefined, STOP, step.name)!
  assert(c.flaw === STOP && c.read === 4 && c.clean === 3, `counted ${c.clean} of ${c.read}`)
  assert(c.marks.join() === 'clean,clean,named,clean', `dots ${c.marks.join()}`)
  const line = repLine(STOP, judgeServe(latest, STOP), c)
  assert(line !== undefined && cueIssues(line).length === 0, `“${line}”`)
  assert(cueIssues(tripCheckLine(c)).length === 0, tripCheckLine(c))
})

check('it holds a place on the serve path, in its own part', () => {
  const path = servePath(named(STOP))!
  const part = path.parts.find((p) => p.group === groupOf(STOP))
  assert(part?.state === 'working' && part.fix === STOP, `its part is ${JSON.stringify(part)}`)
  assert(part!.step?.at === 2 && part!.step.of === ladderOf(STOP)!.steps.length, 'no step on its part')
})

check('passed on its top step and held over two sessions, it is a goal reached', () => {
  const ladder = ladderOf(STOP)!
  const top = ladder.steps.length - 1
  const sessions = history(named(STOP), trip(197, STOP, [IN, IN, IN]), trip(199, STOP, [IN, IN, IN]))
  const held = graduation(sessions, STOP)
  assert(held !== undefined && held.flaw === STOP, 'six clean rows over two sessions didn’t hold')
  const reached = goalsReached(sessions, prefs({ ladder: { [STOP]: top } }), NOW)
  assert(reached.some((g) => g.goal.kind === 'miss' && g.goal.miss === STOP), 'not a goal reached')
  for (const line of [graduationLine(held!), recheckLine(held!)]) assert(cueIssues(line).length === 0, `“${line}”: ${cueIssues(line).join(', ')}`)
  note(graduationLine(held!))
  assert(programmeFor(sessions, prefs({ ladder: { [STOP]: top } }), NOW)?.goal.kind !== 'miss', 'still the goal once fixed')
})

check('a miss can be picked as the goal, and is offered beside a fault', () => {
  const pick = chooseGoal({ kind: 'miss', miss: STOP }, 5)
  assert(pick.goal?.kind === 'miss' && pick.goal.miss === STOP && pick.goal.startedAt === 5, JSON.stringify(pick))
  const sessions = named('kneeBend/high')
  const chosen = programmeFor(sessions, prefs(pick), NOW)!
  assert(chosen.goal.kind === 'miss' && chosen.goal.miss === STOP && chosen.chosen, 'the pick didn’t stand')
  const options = goalOptions(history(named(STOP), trip(196, 'kneeBend/high', [3, 3])), prefs(), NOW)
  assert(options.some((o) => o.goal.kind === 'miss'), 'no miss offered')
})

check('every one of the 25 fixes has a road, a set and a place', () => {
  const faults = everyProgression().length
  const own = Object.keys(MISS_COACHING).length
  assert(faults + own === 25, `${faults} faults and ${own} misses`)
  for (const miss of MISSES) {
    const ladder = ladderOf(miss)!
    const sessions = named(miss)
    const p = programmeFor(sessions, prefs(), NOW)
    assert(p?.goal.kind === 'miss' && p.goal.miss === miss, `${miss}: no road`)
    assert(p!.weeks.length === ladder.steps.length, `${miss}: ${p!.weeks.length} weeks for ${ladder.steps.length} steps from step 2`)
    assert(ladder.steps.some((s) => setIntro(miss, s.name)), `${miss}: no step a set can count`)
    assert(HIERARCHY.some((g) => g.group === groupOf(miss)), `${miss}: no part of the serve`)
    assert(servePath(sessions)?.parts.find((x) => x.group === groupOf(miss))?.fix === miss, `${miss}: not on the path`)
    assert(weekPlan(sessions)?.items[0]?.step !== undefined, `${miss}: its plan item has no step`)
  }
  note(`${faults} faults and ${own} misses with their own ladders, and ${Object.keys(MISS_ALIASES).length} that borrow a fault’s`)
})

check('a miss the rig can pose shows the model at its moment beside its drill, as a fault does', () => {
  const posed = Object.keys(MISS_DEMOS) as MissKey[]
  assert(posed.includes(STOP), 'the stop at the top has no pose')
  for (const miss of posed) {
    const pose = fixPose(miss, 'right')
    assert(pose !== undefined && pose.moment === MISS_DEMOS[miss]!.moment, `${miss}: no pose at its moment`)
  }
  note(`${posed.length} misses posed`)
})

check('before the ladders load, a miss keeps the one row its report stored', () => {
  // Filmed while the ladders were in, read before they load again.
  const sessions = named(STOP)
  registerMissLadders(() => undefined)
  try {
    const p = programmeFor(sessions, prefs(), NOW)!
    assert(p.goal.kind === 'miss' && p.current.drill.name === sessions[0].focus.drill.name, 'the stored step was lost')
  } finally {
    registerMissLadders(ladderForMiss)
  }
})

void CHECK_SERVES
report()
