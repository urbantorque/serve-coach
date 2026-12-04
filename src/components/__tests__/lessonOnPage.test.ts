/**
 * The fix is a lesson on the report's page, not a line (Teach T1.7).
 *
 * Under the first fix's title: what I saw (the player's own time, or the row's
 * line of what the body did), the cause when the serve shows one, why it
 * matters with its source, what to do now with its how, and the steps after.
 * The easier way in, the mistake and the bar stay one tap away, in the lesson.
 * Since Summit S1.2 why it matters, the step's how and the steps after are in
 * the report's one fold, "More on this serve", each under its own heading.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { pickFocus } from '../../lib/analysis/analyze'
import { METRICS } from '../../lib/analysis/coaching'
import type { Fundamental } from '../../lib/analysis/types'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import Report from '../../screens/Report'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!

/** The words from the fix's title to the end of its steps, in the fold: the report's own page of it. */
function fixWords(analysis: Session): string {
  const html = renderToStaticMarkup(createElement(Report, { analysis, onBack: noop, onAnalyzeAnother: noop }))
  const from = html.indexOf('hero-kicker')
  // The fix, how you'll know, and the fold's why and steps (Summit S1.2).
  const to = html.indexOf('</section>', html.indexOf('id="steps-title"'))
  return html
    .slice(from, to)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, '’')
    .replace(/\s+/g, ' ')
}

heading('Under the first fix, on the page')

check('a timing fix: the player’s own time, why it matters with its source, the step’s how, then every rung to the goal', () => {
  const kept = landing()
  const fundamentals: Fundamental[] = kept.fundamentals.map((f) => ({
    ...f,
    metrics: f.metrics.map((m) =>
      m.id === 'loadRatio'
        ? { ...m, value: 55, score: 40, status: 'work', fix: METRICS.loadRatio.fix.high, drill: METRICS.loadRatio.drill, insight: METRICS.loadRatio.insight.high }
        : { ...m, fix: undefined, drill: undefined },
    ),
  }))
  const text = fixWords({ ...kept, fundamentals, triage: undefined, diagnosis: undefined, focus: pickFocus(fundamentals) })
  for (const want of [
    'Your racket pauses at the top of the swing',
    'you took about four tenths of a second',
    'Why it matters Skilled servers take about a third of a second',
    'Tubez and others, 2021.',
    'Start behind your back',
    'start with the racket already hanging behind your back',
    // Every rung, each marked how it is checked, then the goal (Summit S2.2).
    '1 Sock then racket check it yourself 2 Start behind your back',
    '3 Toss and swing as one film it 4 Two words with no gap film it 5 Play ten points film it The goal: No stop at the top',
  ]) {
    assert(text.includes(want), `the report’s fix doesn’t show “${want}”`)
  }
  note(text.slice(0, 400))
})

check('a fix with no time: the row’s own line of what I saw, and why, marked as coaching', () => {
  const text = fixWords(landing())
  assert(text.includes('Your arm stays straight in the racket drop'), 'not the landing’s fix')
  assert(text.includes('In your video the racket swings round your side as it falls'), 'what your arm does isn’t under the fix')
  assert(text.includes('Why it matters') && text.includes('Coaches teach this; no study has measured it.'), 'why it matters, or its mark, is missing')
  assert(text.includes('3 Throw it from the service line film it 4 Half-pace serves film it 5 Play ten points film it The goal: Bend, then throw'), 'the rungs after, or the goal, aren’t named')
})

check('a named fault: its lesson’s why, cited, and its ladder’s rungs to the goal', () => {
  const rig = sampleAnalysis(DEMO_DIALS.example) as unknown as Session
  const text = fixWords(rig)
  assert(text.includes('Why it matters'), 'a fault’s fix has no why on the page')
  const html = renderToStaticMarkup(createElement(Report, { analysis: rig, onBack: noop, onAnalyzeAnother: noop }))
  assert(/<ol class="ladder"><li class="ladder-rung[^"]*"/.test(html), 'a fault’s fix draws no ladder')
  assert(/<li class="ladder-rung ladder-goal">.*?The goal: <\/span>[A-Z]/.test(html), 'a fault’s ladder doesn’t end at its goal')
  note(text.slice(text.indexOf('Why it matters'), text.indexOf('Why it matters') + 200))
})

report()
