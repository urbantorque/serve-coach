/**
 * A fix from a card row is coached, not named (Teach T1.2).
 *
 * The owner's own serve led with "Time from trophy to contact", too slow, and
 * got "Speed up after the trophy": a drill that said its fix again, with no
 * ladder and no lesson behind it. This holds that the timing misses now hand
 * out a step of their own ladder, that the report and its lesson show the
 * steps, the why with its source, and the player's own time, and that a report
 * kept from before still finds its miss.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { pickFocus } from '../../lib/analysis/analyze'
import { METRICS } from '../../lib/analysis/coaching'
import { fixPlanForMiss, ladderForMiss, ladderOfFix, measuredLine, measuredSpan, missOfFocus } from '../../lib/analysis/fixPlan'
import { MISS_ALIASES } from '../../lib/analysis/missCoaching'
import { progressionFor, startingRung } from '../../lib/analysis/progressions'
import type { Fundamental } from '../../lib/analysis/types'
import { normalise, type Session } from '../../lib/storage/db'
import Report from '../../screens/Report'
import DrillCard from '../../screens/report/DrillCard'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

/** The landing's real serve, read again as one whose swing slowed after the trophy. */
function slowAfterTrophy(): Session {
  const kept = normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
  const fundamentals: Fundamental[] = kept.fundamentals.map((f) => ({
    ...f,
    metrics: f.metrics.map((m) =>
      m.id === 'loadRatio'
        ? { ...m, value: 55, score: 40, status: 'work', fix: METRICS.loadRatio.fix.high, drill: METRICS.loadRatio.drill, insight: METRICS.loadRatio.insight.high }
        : { ...m, fix: undefined, drill: undefined },
    ),
  }))
  return { ...kept, fundamentals, triage: undefined, diagnosis: undefined, focus: pickFocus(fundamentals) }
}

heading('A timing miss hands out its own ladder')

check('the report’s fix names its miss and hands out a step of the miss’s ladder, not the fix said again', () => {
  const serve = slowAfterTrophy()
  const ladder = ladderForMiss('loadRatio/high')!
  assert(serve.focus.title === METRICS.loadRatio.title!.high && serve.focus.row === 'loadRatio', `the fix is “${serve.focus.title}”`)
  assert(serve.focus.miss === 'loadRatio/high', `the fix names ${serve.focus.miss}`)
  assert(serve.focus.drill === ladder.steps[startingRung(ladder)], `“${serve.focus.drill.name}” isn’t the ladder’s starting step`)
  assert(serve.focus.drill.name !== 'Speed up after the trophy', 'still the drill that said its fix again')
  note(`“${serve.focus.drill.name}”, step ${startingRung(ladder) + 1} of ${ladder.steps.length}`)
})

check('a report kept from before finds its miss by the row’s label, and its old drill starts on the ladder', () => {
  const serve = slowAfterTrophy()
  const old = { ...serve.focus, miss: undefined, drill: { name: 'Speed up after the trophy', how: 'From the trophy on, keep the racket speeding up all the way to the ball.', reps: '20 serves' } }
  assert(missOfFocus(old, serve.fundamentals) === 'loadRatio/high', 'the old report lost its miss')
  assert(missOfFocus({ ...old, flaw: 'shallow_drop' }, serve.fundamentals) === undefined, 'a fault’s fix was read as a miss')
  const page = renderToStaticMarkup(createElement(Report, { analysis: { ...serve, focus: old }, onBack: noop, onAnalyzeAnother: noop }))
  const now = page.slice(page.indexOf('now-label'), page.indexOf('now-label') + 400)
  assert(/step 2 of 5/.test(now) && now.includes('Start behind your back'), `“What to do now” isn’t on the ladder: ${now.replace(/<[^>]+>/g, ' ')}`)
})

check('a short swing from the drop borrows the racket drop’s ladder, and keeps its own rung', () => {
  assert(MISS_ALIASES['dropToContact/low'] === 'shallow_drop', 'no alias')
  const plan = fixPlanForMiss('dropToContact', 'low')!
  assert(plan.ladder === progressionFor('shallow_drop') && plan.miss === 'dropToContact/low' && !plan.flaw, 'the alias isn’t borrowed, or claims the fault')
})

heading('What the player sees')

check('the report says the player’s own time, on the serve’s clock, as a player would say it', () => {
  const serve = slowAfterTrophy()
  const line = measuredLine('loadRatio/high', serve)!
  note(line)
  assert(line === 'From the trophy to the hit, you took about four tenths of a second.', `“${line}”`)
  assert(Math.abs(measuredSpan('loadRatio/high', serve)!.err - 0.03) < 0.005, 'the span’s error isn’t a frame')
  // A clip in slow motion four times over: the file's seconds are four of the
  // serve's, at the same frames a file second, so a frame is a quarter as long.
  const slowed = { ...serve, phases: serve.phases.map((p) => ({ ...p, t: p.t * 4 })), stretch: { factor: 4, source: 'file' as const } }
  const slowLine = measuredLine('loadRatio/high', slowed)
  assert(slowLine === line, `slow motion read as “${slowLine}”`)
  assert(Math.abs(measuredSpan('loadRatio/high', slowed)!.err - 0.01) < 0.005, 'slow motion’s frame isn’t a quarter as long')
  // A soft row says nothing in seconds.
  const soft = { ...serve, fundamentals: serve.fundamentals.map((f) => ({ ...f, metrics: f.metrics.map((m) => (m.id === 'loadRatio' ? { ...m, confidence: 0.3 } : m)) })) }
  assert(measuredLine('loadRatio/high', soft) === undefined, 'a soft row gave a time')
  assert(measuredLine('kneeBend/low', serve) === undefined, 'a row that isn’t a time gave one')
  const page = renderToStaticMarkup(createElement(Report, { analysis: serve, onBack: noop, onAnalyzeAnother: noop }))
  const hero = page.slice(page.indexOf('hero-kicker'), page.indexOf('class="now"'))
  assert(hero.includes(line), 'the report’s fix doesn’t say the time')
})

check('the lesson shows the steps, the easier way in, the mistake and the why with its source', () => {
  const serve = slowAfterTrophy()
  const miss = missOfFocus(serve.focus, serve.fundamentals)!
  const ladder = ladderOfFix(serve.focus, miss)!
  const out = renderToStaticMarkup(
    createElement(DrillCard, { item: serve.focus, miss, measured: measuredLine(miss, serve), racket: 'right', rung: startingRung(ladder), onLadderStep: noop }),
  )
  const text = out.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const want of [
    'Step 2 of 5',
    'Feel:',
    'Why it matters',
    'Tubez and others, 2021',
    'Coaches teach this; no study has measured it.',
    'Every step to the goal',
    'Sock then racket check it yourself',
    'Start behind your back , the step you’re on film it',
    'The goal: No stop at the top',
    'Too hard?',
    'Watch for:',
    'you took about four tenths of a second',
  ]) {
    assert(text.includes(want), `the lesson doesn’t show “${want}”`)
  }
  // Its served steps are counted on its row, as a fault's are (Summit S2.7): no moving up on the player's word.
  assert(text.includes(`Move up when the fault is gone on ${ladder.pass} of them.`) && text.includes('serves show none of this fault'), 'a miss’s served step has no count')
  assert(!text.includes('I can do this, move up a step'), 'a filmed step moved on the player’s word')
  const filmed = renderToStaticMarkup(
    createElement(DrillCard, { item: serve.focus, miss, racket: 'right', rung: startingRung(ladder), onLadderStep: noop, onFilmCheck: noop }),
  )
  assert(filmed.includes('Film serves to check it'), 'a miss offered no filmed check')
  // Its own demo, the stop at the top beside the serve without it (Summit S2.4).
  assert(out.includes('class="fault-demo"'), 'the lesson shows no demo of the stop at the top')
})

check('a miss listed with no demo offers none, and a fault’s lesson keeps the fault’s own (Summit S2.4)', () => {
  const serve = slowAfterTrophy()
  const lesson = (miss: 'loadRatio/low' | 'loadRatio/high', flaw?: 'shallow_drop') =>
    renderToStaticMarkup(createElement(DrillCard, { item: { ...serve.focus, ...(flaw ? { flaw } : {}) }, miss, racket: 'right', rung: 0, onLadderStep: noop }))
  assert(!lesson('loadRatio/low').includes('class="fault-demo"'), 'a rushed swing, which the rig can’t pose, offered a demo')
  const fault = lesson('loadRatio/high', 'shallow_drop')
  assert((fault.match(/class="fault-demo"/g) ?? []).length === 1, 'a fault’s lesson showed two demos')
})

report()
