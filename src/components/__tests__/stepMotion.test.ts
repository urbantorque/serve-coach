/**
 * Drills shown moving (Summit S2.3): every step either has a part of the
 * model serve to play, or is drawn only and says why; each part is cut from
 * the clean serve where it should be; and the lesson plays it, labelled the
 * model, under how to do the step.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import DrillCard from '../../screens/report/DrillCard'
import StepMotion from '../StepMotion'
import { everyProgression, progressionFor, type Step } from '../../lib/analysis/progressions'
import { MISS_COACHING } from '../../lib/analysis/missCoaching'
import { DRAWN_WHY, SEGMENT_LINE, drawnOnly, motionNames, segmentOf, type Segment } from '../../lib/stepMotion'
import { modelSegment } from '../../lib/faultDemo'
import { cueIssues } from '../../lib/analysis/voice'
import { machineIssues } from '../../lib/analysis/machineVoice'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const html = (node: Parameters<typeof renderToStaticMarkup>[0]): string => renderToStaticMarkup(node)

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

heading('Drills shown moving (Summit S2.3)')

check('every step is played by the model or drawn only, never both, and none is left out', () => {
  const steps = everyStep()
  const missing = [...steps.keys()].filter((name) => !segmentOf(name) && !drawnOnly(name))
  assert(missing.length === 0, `neither played nor drawn only: ${missing.join(', ')}`)
  const stale = motionNames().filter((name) => !steps.has(name))
  assert(stale.length === 0, `named for a step no ladder has: ${stale.join(', ')}`)
  const both = [...steps.keys()].filter((name) => segmentOf(name) && drawnOnly(name))
  assert(both.length === 0, `played and drawn only: ${both.join(', ')}`)
  const played = [...steps.keys()].filter((name) => segmentOf(name))
  const by = (s: Segment) => played.filter((name) => segmentOf(name) === s).length
  note(`${played.length} of ${steps.size} steps played: ${by('toss')} the toss, ${by('drop')} from the racket drop, ${by('half')} at half pace, ${by('flow')} with no stop`)
  const drawn = [...steps.keys()].filter((name) => drawnOnly(name))
  const kinds = [...new Set(drawn.map((name) => drawnOnly(name)!))]
  note(`${drawn.length} drawn only: ${kinds.map((k) => `${k} ${drawn.filter((n) => drawnOnly(n) === k).length}`).join(', ')}`)
})

check('the part played agrees with the step’s own words', () => {
  for (const [name, step] of everyStep()) {
    const segment = segmentOf(name)
    const why = drawnOnly(name)
    const tosses = /\btosses$/.test(step.reps)
    assert(tosses === (segment === 'toss'), `${name}: counted in “${step.reps}”, played as ${segment ?? why}`)
    if (/half[ -]pace/i.test(step.how)) assert(segment === 'half', `${name}: said at half pace, played as ${segment ?? why}`)
    if (segment === 'half') assert(/half[ -]pace|slowly/i.test(step.how), `${name}: played at half pace, and its how doesn’t say so`)
    if (segment === 'drop') assert(/behind|down your back|starts up/.test(step.how), `${name}: played from the racket drop, and its how isn’t about it`)
    assert(/\bthrows$/.test(step.reps) === (why === 'throw'), `${name}: counted in “${step.reps}”, drawn as ${why ?? segment}`)
    assert(/\bpoints$/.test(step.reps) === (why === 'points'), `${name}: counted in “${step.reps}”, drawn as ${why ?? segment}`)
    if (why === 'sock') assert(/sock/.test(step.how), `${name}: drawn as a sock, and its how has none`)
    if (why === 'bench') assert(/bench/.test(step.how), `${name}: drawn on a bench, and its how has none`)
    if (why === 'hop') assert(/hop/.test(step.how), `${name}: drawn as a hop, and its how has none`)
  }
})

check('what each part says, and why a step is drawn only, are in the copy’s voice', () => {
  for (const line of [...Object.values(SEGMENT_LINE), ...Object.values(DRAWN_WHY)]) {
    assert(!line.includes("'"), `“${line}”: a straight apostrophe`)
    assert(line.split(/\s+/).length <= 25, `“${line}”: over 25 words`)
    const issues = [...cueIssues(line), ...machineIssues(line).map((m) => m.habit)]
    assert(issues.length === 0, `“${line}”: ${issues.join(', ')}`)
  }
  for (const line of Object.values(SEGMENT_LINE)) assert(/^The model/.test(line), `“${line}” doesn’t say it is the model`)
})

heading('Each part, cut from the clean serve')

const ids = (s: NonNullable<ReturnType<typeof modelSegment>>) => s.phases.map((p) => p.id).join(' ')
/** Seconds from the start of the serve to contact: what `motionSeconds` sets, and half pace doubles. */
const seconds = (s: NonNullable<ReturnType<typeof modelSegment>>) => s.frames[s.phases.find((p) => p.id === 'contact')!.frame].t - s.frames[0].t

check('the toss: from the start to the ball at its height, the ball drawn, and no swing to contact', () => {
  for (const racket of ['right', 'left'] as const) {
    const toss = modelSegment('toss', racket)!
    const whole = modelSegment('flow', racket)!
    assert(Boolean(toss && whole), `${racket}: the toss wasn’t built`)
    assert(toss.frames[0].t === whole.frames[0].t, `${racket}: the toss doesn’t start where the serve does`)
    assert(ids(toss).startsWith('ready toss trophy') && !ids(toss).includes('contact'), `${racket}: the toss holds ${ids(toss)}`)
    assert(toss.ball !== undefined, `${racket}: the toss has no ball`)
    const end = toss.frames[toss.frames.length - 1].t
    assert(end >= toss.ball!.apex.t - 1 / 60, `${racket}: the toss stops before the ball peaks`)
  }
})

check('from the racket drop up: from the trophy, through the drop and contact, to the finish', () => {
  const drop = modelSegment('drop', 'right')!
  assert(ids(drop) === 'trophy drop contact finish', `the drop holds ${ids(drop)}`)
  assert(drop.phases[0].frame === 0, 'the drop doesn’t start at the trophy')
})

check('half pace: the same six moments, taking about twice as long; no stop at the top: the whole serve at its own pace', () => {
  const half = modelSegment('half', 'right')!
  const flow = modelSegment('flow', 'right')!
  assert(ids(flow) === 'ready toss trophy drop contact finish', `the whole serve holds ${ids(flow)}`)
  assert(ids(half) === ids(flow), `half pace holds ${ids(half)}`)
  const ratio = seconds(half) / seconds(flow)
  assert(ratio > 1.7 && ratio < 2.3, `half pace takes ${ratio.toFixed(2)} times as long`)
  note(`to contact: the whole serve ${seconds(flow).toFixed(2)} s, at half pace ${seconds(half).toFixed(2)} s`)
})

heading('In the lesson')

check('a step the model plays shows it under how to do it, labelled the model; a step drawn only shows none', () => {
  const played = progressionFor('shallow_drop')!
  const rung = played.steps.findIndex((s) => s.name === 'Swing from behind your back')
  const lesson = html(createElement(DrillCard, { item: { drill: played.steps[rung], flaw: 'shallow_drop', title: 'Let the racket fall behind you', why: '' }, racket: 'right', rung, onLadderStep: noop }))
  const at = lesson.indexOf('<figure class="step-motion" data-segment="drop">')
  assert(at > lesson.indexOf('class="drill-how"'), 'the lesson doesn’t play the step under how to do it')
  assert(lesson.includes(`<figcaption>${SEGMENT_LINE.drop}</figcaption>`), 'the part played isn’t labelled the model')
  const drawn = progressionFor('collapsed_elbow')!
  const throwAt = drawn.steps.findIndex((s) => s.name === 'Overhead throws')
  const other = html(createElement(DrillCard, { item: { drill: drawn.steps[throwAt], flaw: 'collapsed_elbow', title: 'Throw the racket head up', why: '' }, racket: 'right', rung: throwAt, onLadderStep: noop }))
  assert(!other.includes('step-motion'), 'a throw is played by a model that only serves')
  assert(html(createElement(StepMotion, { name: 'Not a step', racket: 'right' })) === '', 'a drill with no step played something')
})

report()
