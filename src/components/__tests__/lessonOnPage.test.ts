/**
 * The fix is a lesson on the report's page, not a line (Teach T1.7).
 *
 * Under the first fix's title: what I saw (the player's own time, or the row's
 * line of what the body did), the cause when the serve shows one, and why it
 * matters with its source, in the report's one fold since Summit S1.2. What to
 * do now is named, with its place on the ladder; its how, every rung to the
 * goal, the easier way in, the mistake and the bar are one tap away, in the
 * lesson, and only there since S2.8, so the lesson says nothing the page has.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { pickFocus } from '../../lib/analysis/analyze'
import { METRICS } from '../../lib/analysis/coaching'
import type { Analysis, Fundamental } from '../../lib/analysis/types'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'
import { lessonHtml, pageHtml, words } from './firstLesson'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }

const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!

/** The words from the fix's title to the end of why it matters, in the fold: the report's own page of it. */
function fixWords(analysis: Analysis | Session): string {
  const html = pageHtml(analysis)
  const from = html.indexOf('hero-kicker')
  // The fix, how you'll know, and the fold's why (Summit S1.2).
  const to = html.indexOf('</section>', html.indexOf('id="why-title"'))
  return words(html.slice(from, to))
}

/** The landing serve with its fix the pause at the top. */
function paused(): Session {
  const kept = landing()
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

heading('Under the first fix, on the page and in its lesson')

check('a timing fix: the player’s own time and why it matters on the page; the step’s how and every rung to the goal in the lesson', () => {
  const serve = paused()
  const text = fixWords(serve)
  for (const want of [
    'Your racket pauses at the top of the swing',
    'you took about four tenths of a second',
    'Why it matters Skilled servers take about a third of a second',
    'Tubez and others, 2021.',
    'Start behind your back',
  ]) {
    assert(text.includes(want), `the report’s fix doesn’t show “${want}”`)
  }
  assert(!text.includes('start with the racket already hanging behind your back'), 'the step’s how is on the page and in the lesson')
  const lesson = words(lessonHtml(serve))
  for (const want of [
    'start with the racket already hanging behind your back',
    // Every rung, each marked how it is checked, then the goal (Summit S2.2).
    '1 Sock then racket check it yourself 2 Start behind your back',
    '3 Toss and swing as one film it 4 Two words with no gap film it 5 Play ten points film it The goal: No stop at the top',
  ]) {
    assert(lesson.includes(want), `the lesson doesn’t show “${want}”`)
  }
  note(text.slice(0, 400))
})

check('a fix with no time: the row’s own line of what I saw, and why, marked as coaching; the rungs in the lesson', () => {
  const text = fixWords(landing())
  assert(text.includes('Your arm stays straight in the racket drop'), 'not the landing’s fix')
  assert(text.includes('In your video the racket swings round your side as it falls'), 'what your arm does isn’t under the fix')
  assert(text.includes('Why it matters') && text.includes('Coaches teach this; no study has measured it.'), 'why it matters, or its mark, is missing')
  const lesson = words(lessonHtml(landing()))
  assert(lesson.includes('3 Throw it from the service line film it 4 Half-pace serves film it 5 Play ten points film it The goal: Bend, then throw'), 'the rungs after, or the goal, aren’t named')
})

check('a named fault: its lesson’s why, cited, on the page, and its ladder’s rungs to the goal in the lesson', () => {
  const rig = sampleAnalysis(DEMO_DIALS.example) as unknown as Session
  const text = fixWords(rig)
  assert(text.includes('Why it matters'), 'a fault’s fix has no why on the page')
  const lesson = lessonHtml(rig)
  assert(/<ol class="ladder"><li class="ladder-rung[^"]*"/.test(lesson), 'a fault’s lesson draws no ladder')
  assert(/<li class="ladder-rung ladder-goal">.*?The goal: <\/span>[A-Z]/.test(lesson), 'a fault’s ladder doesn’t end at its goal')
  assert(!/<ol class="ladder">/.test(pageHtml(rig)), 'the rungs are drawn on the page and in the lesson')
  note(text.slice(text.indexOf('Why it matters'), text.indexOf('Why it matters') + 200))
})

report()
