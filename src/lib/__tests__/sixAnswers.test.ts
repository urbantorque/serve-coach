/**
 * Every fix answers six questions (Voice V2.1).
 *
 * The owner was handed "Count it out loud" for a swing that paused at the top,
 * with nothing saying what the pause was, why it mattered to them, or how they'd
 * know they had fixed it. Each ladder, a named fault's or a miss's, now answers
 * in this order:
 * 1. what your body does now, as your own video shows it (`now`);
 * 2. why it costs you, in one adult sentence (the lesson's first cost);
 * 3. the one feel to go for, short enough to say between serves (`say`, `cue`);
 * 4. a drill on court with a real ball by step 2 (`steps`);
 * 5. how you'll know it's working, without the app (`know`);
 * 6. what the next video will be read for (`confirm`).
 * This checks the fields and the copy rules; whether a drill acts on its fault
 * is in the ladder's own sources and the owner's coach review.
 */
import { progressionFor, type Progression, type Step } from '../analysis/progressions'
import { MISS_COACHING } from '../analysis/missCoaching'
import { LESSONS, type Lesson } from '../analysis/lessons'
import { FLAWS, type FlawId } from '../analysis/flaws'
import { cueIssues, wordCount } from '../analysis/voice'
import { machineIssues } from '../analysis/machineVoice'
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { normalise, type Session } from '../storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import Report from '../../screens/Report'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

const lint = (line: string) => [...cueIssues(line), ...machineIssues(line).map((i) => `${i.habit}: ${i.words}`)]

/** Every ladder the app can hand a player, with its lesson. */
function everyLadder(): { key: string; ladder: Progression; lesson?: Lesson }[] {
  const out: { key: string; ladder: Progression; lesson?: Lesson }[] = []
  for (const flaw of [...new Set(FLAWS.map((f) => f.flaw as FlawId))]) {
    const ladder = progressionFor(flaw)
    if (ladder) out.push({ key: flaw, ladder, lesson: LESSONS[flaw] })
  }
  for (const [key, c] of Object.entries(MISS_COACHING)) if (c) out.push({ key, ladder: c.ladder, lesson: c.lesson })
  return out
}

/** A step that puts a real ball in play: served and read, or a toss, a throw, a bounce or a hit. */
const withBall = (s: Step) =>
  s.check.by === 'engine' || (/\b(toss|tosses|throw|throws|bounce|bounces|serve|serves)\b/i.test(s.how) && !/\b(no ball|without a ball)\b/i.test(s.how))

heading('Every fix answers six questions (V2.1)')

check('every ladder says what your body does now, in your own video’s terms', () => {
  const all = everyLadder()
  note(`${all.length} ladders`)
  assert(all.length >= 25, `only ${all.length} ladders`)
  for (const { key, ladder } of all) {
    assert(/^(Your|You|After|In your video)\b/.test(ladder.now), `${key}: “${ladder.now}” doesn’t say what you do`)
    assert(lint(ladder.now).length === 0, `${key}: “${ladder.now}”: ${lint(ladder.now).join(', ')}`)
  }
})

check('every ladder says why it costs you, as an adult would hear it', () => {
  for (const { key, lesson } of everyLadder()) {
    const cost = lesson?.costs[0]?.text
    assert(Boolean(cost), `${key} has no cost`)
    if (cost) assert(lint(cost).length === 0, `${key}: “${cost}”: ${lint(cost).join(', ')}`)
  }
})

check('every ladder has one feel, short enough to say between serves', () => {
  for (const { key, ladder } of everyLadder()) {
    assert(wordCount(ladder.say) <= 6, `${key}: “${ladder.say}” is ${wordCount(ladder.say)} words`)
    for (const line of [ladder.say, ladder.cue]) assert(lint(line).length === 0, `${key}: “${line}”: ${lint(line).join(', ')}`)
  }
})

check('every ladder puts a real ball in play by its second step', () => {
  for (const { key, ladder } of everyLadder()) {
    assert(ladder.steps.slice(0, 2).some(withBall), `${key}: “${ladder.steps[0].name}” and “${ladder.steps[1]?.name}” are both swings with no ball`)
  }
})

check('every ladder says how you’ll know on court, without the app', () => {
  for (const { key, ladder } of everyLadder()) {
    assert(lint(ladder.know).length === 0, `${key}: “${ladder.know}”: ${lint(ladder.know).join(', ')}`)
    assert(!/\b(app|film|video|I|I’ll|report)\b/.test(ladder.know), `${key}: “${ladder.know}” leans on the app`)
  }
})

check('every ladder says what the next video will be read for', () => {
  for (const { key, ladder } of everyLadder()) {
    assert(/^Film again\b.*\bI’ll (check|time)\b/.test(ladder.confirm), `${key}: “${ladder.confirm}” isn’t what the next video is read for`)
    assert(lint(ladder.confirm).length === 0, `${key}: “${ladder.confirm}”: ${lint(ladder.confirm).join(', ')}`)
  }
})

heading('The timing fault first (V2.2)')

check('the pause at the top is named, felt, drilled with a ball and timed on the next video', () => {
  const c = MISS_COACHING['loadRatio/high']!
  const { ladder, lesson } = c
  assert(/stops behind your head/.test(ladder.now), ladder.now)
  assert(ladder.say === 'No stop at the top', ladder.say)
  assert(!ladder.steps.some((s) => /count it out loud/i.test(s.name)), 'counting out loud is still a step')
  assert(ladder.steps.slice(1).filter((s) => s.check.by === 'engine').length >= 3, 'fewer than three served steps after the first')
  assert(/one movement/.test(ladder.know) && /third of a second/.test(ladder.confirm), `${ladder.know} / ${ladder.confirm}`)
  assert(lesson.costs.every((cost) => !/children|beginners/i.test(cost.text)), 'the cost still compares with children')
  note(`${ladder.now} · ${ladder.say} · ${ladder.steps.map((s) => s.name).join(', ')}`)
})

heading('The report shows the six answers, in order (V2.4, laid out at Summit S1.2)')

check('on the real serve and the rig, the report’s fix answers the six questions in the order a player asks them', () => {
  const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
  for (const [name, analysis] of [
    ['the real serve', landing()],
    ['the rig', sampleAnalysis(DEMO_DIALS.example)],
  ] as const) {
    const text = renderToStaticMarkup(createElement(Report, { analysis, onBack: noop, onAnalyzeAnother: noop }))
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;/g, '’')
      .replace(/\s+/g, ' ')
    const plan = (analysis.focus.flaw ? progressionFor(analysis.focus.flaw) : MISS_COACHING[analysis.focus.miss!]?.ladder)!
    // See it, feel it, drill it, check it; then why it matters, first in the report's one fold.
    const order = [plan.now, 'The feel', 'What to do now', 'How you’ll know', plan.know, plan.confirm, 'More on this serve', 'Why it matters']
    let last = -1
    for (const want of order) {
      const at = text.indexOf(want)
      assert(at > last, `${name}: “${want.slice(0, 40)}” is missing or out of order`)
      last = at
    }
    note(`${name}: ${plan.now}`)
  }
})

report()
