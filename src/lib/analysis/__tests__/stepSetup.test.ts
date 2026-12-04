/**
 * Every drill step says where you stand, a ball or not, the target, how many
 * and what a good one looks like (Summit S2.1), and its setup agrees with the
 * step's own words.
 */
import { RENAMED_DRILLS, currentDrillName, everyProgression, progressionFor, type Step } from '../progressions'
import { DRILLS, METRICS } from '../coaching'
import { MISS_COACHING } from '../missCoaching'
import { STAND_WORDS, WHOLE_COURT_TARGETS, onWholeCourt, setupNames, setupOf, setupWhere } from '../stepSetup'
import { cueIssues } from '../voice'
import { machineIssues } from '../machineVoice'
import { assert, check, heading, note, report } from './harness'

/** Every step a player can be handed, by name: a fault's ladders, its axis variants, and a miss's own. */
function everyStep(): Map<string, Step> {
  const out = new Map<string, Step>()
  const add = (steps: readonly Step[]) => steps.forEach((s) => out.set(s.name, s))
  for (const [flaw, p] of everyProgression()) {
    add(p.steps)
    for (const axis of ['depth', 'lateral'] as const) add(progressionFor(flaw, axis)!.steps)
  }
  for (const c of Object.values(MISS_COACHING)) add(c!.ladder.steps)
  return out
}

heading('A setup for every drill step (Summit S2.1)')

check('every step of all 25 ladders has a setup, and no setup is for a step no ladder has', () => {
  const steps = everyStep()
  const ladders = everyProgression().length + Object.keys(MISS_COACHING).length
  assert(ladders === 25, `${ladders} ladders, not 25`)
  const missing = [...steps.keys()].filter((name) => !setupOf(name))
  assert(missing.length === 0, `no setup for: ${missing.join(', ')}`)
  const stale = setupNames().filter((name) => !steps.has(name))
  assert(stale.length === 0, `a setup for a step no ladder has: ${stale.join(', ')}`)
  // 60 steps on the ladders as they start, and the toss's two first steps for the way it wandered.
  // 63 until posture's three eyes steps gave way to shoulder tilt's own for the trunk (Summit S2.8).
  assert(steps.size === 62, `${steps.size} steps, not 60 and the toss's 2`)
  note(`${steps.size} steps across ${ladders} ladders, each with a setup`)
})

check('how many is the step’s own reps, said with a number and what is counted', () => {
  for (const [name, step] of everyStep()) {
    assert(/^(\d+|[a-z]+) [a-z]+/.test(step.reps) && /\d/.test(step.reps), `${name}: “${step.reps}” isn’t a count`)
  }
})

check('the setup agrees with the step’s own words: where you stand, and a ball or not', () => {
  for (const [name, step] of everyStep()) {
    const s = setupOf(name)!
    const how = step.how.toLowerCase()
    if (/from the service line/.test(how)) assert(s.stand === 'service-line', `${name}: the step says the service line, the setup ${s.stand}`)
    if (/from the baseline|behind the baseline/.test(how)) assert(s.stand === 'baseline', `${name}: the step says the baseline, the setup ${s.stand}`)
    if (/^no ball|without a ball/.test(how)) assert(s.ball === 'none', `${name}: the step has no ball, the setup ${s.ball}`)
    if (/bench/.test(how)) assert(s.stand === 'bench', `${name}: the step is on a bench`)
    if (/fence rail|beside a fence/.test(how)) assert(s.stand === 'fence', `${name}: the step is at a fence`)
    if (/sock/.test(how)) assert(s.ball === 'sock', `${name}: the step swings a sock`)
    if (/throw (an old ball|a ball|its ball)/.test(how)) assert(s.ball === 'throw', `${name}: the step throws a ball`)
    if (/toss without swinging|and catch|catch the ball|catch it/.test(how)) assert(s.ball === 'toss', `${name}: the step tosses and doesn’t swing`)
    if (/serve/.test(step.reps) || /points/.test(step.reps)) assert(s.ball === 'serve', `${name}: counted in serves, set up as ${s.ball}`)
    if (/tosses/.test(step.reps)) assert(s.ball === 'toss', `${name}: counted in tosses, set up as ${s.ball}`)
    if (/throws/.test(step.reps)) assert(s.ball === 'throw', `${name}: counted in throws, set up as ${s.ball}`)
  }
})

check('a ball across the net is drawn on the whole court, and a step close to you close up', () => {
  for (const name of setupNames()) {
    const s = setupOf(name)!
    assert(onWholeCourt(s) === WHOLE_COURT_TARGETS.includes(s.target), `${name}: a ${s.ball} aimed ${s.target} is drawn on the wrong view`)
    if (s.stand === 'open') assert(s.target === 'none', `${name}: a swing anywhere has a target`)
  }
})

check('what a good one looks like is one short sentence, in the copy’s voice', () => {
  for (const name of setupNames()) {
    const s = setupOf(name)!
    const words = s.good.split(/\s+/).length
    assert(words <= 13, `${name}: “${s.good}” is ${words} words`)
    assert(/^[A-Z].*\.$/.test(s.good) && s.good.split(/\.\s/).length === 1, `${name}: “${s.good}” isn’t one sentence`)
    assert(!s.good.includes("'"), `${name}: a straight apostrophe`)
    const issues = [...cueIssues(s.good), ...machineIssues(s.good).map((m) => m.habit)]
    assert(issues.length === 0, `${name}: “${s.good}”: ${issues.join(', ')}`)
    assert(setupWhere(s).startsWith(STAND_WORDS[s.stand]), `${name}: the caption doesn’t start where you stand`)
  }
})

heading('A step’s name has no comma (Summit S2.2)')

check('no drill a player is handed has a comma in its name, and every old name is read as one that is handed out', () => {
  // A comma in a name read as two steps in a list of them: “Half pace, arm up, Toss and catch” is three.
  const handed = new Set([...everyStep().keys(), ...Object.values(DRILLS).map((d) => d.name), ...Object.values(METRICS).map((m) => m.drill.name)])
  const commas = [...handed].filter((name) => name.includes(','))
  assert(commas.length === 0, `a comma in: ${commas.join('; ')}`)
  for (const [old, now] of Object.entries(RENAMED_DRILLS)) {
    assert(handed.has(now), `“${old}” is read as “${now}”, which no ladder or card hands out`)
    assert(currentDrillName(old) === now && !RENAMED_DRILLS[now], `“${old}” goes through two names to reach its own`)
  }
  note(`${handed.size} drill names, none with a comma; ${Object.keys(RENAMED_DRILLS).length} old names each read as a current one`)
})

report()
