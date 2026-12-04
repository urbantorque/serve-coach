/**
 * One voice for every fix (Summit S2.8).
 *
 * A fix was about 268 words, the lesson sheet opened on the lines the report
 * had just printed, "Why it matters" often said the line above it again, and
 * the racket drop had five names. Two step names each had two hows, the
 * posture ladder coached the eyes for a fault in the waist, every drill was
 * eased "at half pace" when it stuck, a toss and a throw included, and four
 * words the drills lean on were never explained. These hold each of those.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { pickFocus } from '../../lib/analysis/analyze'
import { DRILLS, METRIC_SPECS } from '../../lib/analysis/coachingCore'
import { METRICS } from '../../lib/analysis/coaching'
import { ladderForMiss } from '../../lib/analysis/fixPlan'
import { FLAWS, type FlawId } from '../../lib/analysis/flaws'
import { LESSONS, fromLine, type Lesson } from '../../lib/analysis/lessons'
import { MISS_ALIASES, MISS_COACHING, type MissKey } from '../../lib/analysis/missCoaching'
import { everyProgression, progressionFor, type Progression } from '../../lib/analysis/progressions'
import type { Analysis, Fundamental } from '../../lib/analysis/types'
import { VERDICT_TABLES } from '../../lib/analysis/verdict'
import { wordCount } from '../../lib/analysis/voice'
import { GLOSSARY, termSpans } from '../../lib/glossary'
import { FAULT_NAME } from '../../lib/graduation'
import { easeOff } from '../../lib/practice'
import { GOAL_TITLE } from '../../lib/programme'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'
import { lessonHtml, pageHtml, printedTwice, words } from './firstLesson'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }

/** The faults a report can name. */
const NAMED = [...new Set(FLAWS.filter((f) => f.notNamed === undefined).map((f) => f.flaw as FlawId))]

/** Every fix the app can hand a player: its ladder, its lesson and the title it is shown under. */
function everyFix(): { key: string; ladder: Progression; lesson?: Lesson; title: string }[] {
  const out: { key: string; ladder: Progression; lesson?: Lesson; title: string }[] = []
  for (const flaw of NAMED) {
    const ladder = progressionFor(flaw)
    if (ladder) out.push({ key: flaw, ladder, lesson: LESSONS[flaw], title: VERDICT_TABLES.flaws[flaw].title })
  }
  for (const [key, c] of Object.entries(MISS_COACHING)) {
    if (!c) continue
    const metric = key.slice(0, key.lastIndexOf('/'))
    const side = key.endsWith('/high') ? 'high' : 'low'
    out.push({ key, ladder: c.ladder, lesson: c.lesson, title: METRICS[metric]?.title?.[side] ?? METRIC_SPECS[metric]?.label ?? '' })
  }
  return out
}

/** Every drill a player can be given, by where it is given: the ladders' steps, the misses' and the shared tables. */
function everyDrill(): { name: string; how: string; reps: string; where: string }[] {
  const out: { name: string; how: string; reps: string; where: string }[] = []
  for (const [flaw, ladder] of everyProgression()) for (const s of ladder.steps) out.push({ ...s, where: flaw })
  for (const miss of [...Object.keys(MISS_COACHING), ...Object.keys(MISS_ALIASES)] as MissKey[]) {
    for (const s of ladderForMiss(miss)?.steps ?? []) out.push({ ...s, where: miss })
  }
  for (const [key, d] of Object.entries(DRILLS)) out.push({ ...d, where: `DRILLS.${key}` })
  for (const [key, spec] of Object.entries(METRIC_SPECS)) if (spec.drill) out.push({ ...spec.drill, where: `METRIC_SPECS.${key}` })
  return out
}

/** The words of a line a reader would count, past the punctuation. */
const contentWords = (s: string): Set<string> => {
  const STOP = new Set('the a an your you it its to of and or in on at as so is are be with for from that this than then up into out one each by how what when'.split(' '))
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z’ ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w)),
  )
}
/** How much of the shorter line the longer one already says, 0 to 1. */
const overlap = (a: string, b: string): number => {
  const [x, y] = [contentWords(a), contentWords(b)]
  let shared = 0
  for (const w of x) if (y.has(w)) shared++
  return shared / Math.max(1, Math.min(x.size, y.size))
}

heading('One step, one how; one fault, one name')

check('every step name has one how, wherever it is given', () => {
  const hows = new Map<string, Map<string, string>>()
  for (const d of everyDrill()) hows.set(d.name, (hows.get(d.name) ?? new Map()).set(d.how, d.where))
  note(`${hows.size} step names`)
  for (const [name, by] of hows) {
    assert(by.size === 1, `“${name}” has ${by.size} hows: ${[...by].map(([how, where]) => `${where}: “${how}”`).join(' / ')}`)
  }
})

check('every named fault keeps its one name in its verdict, its goal and its short name', () => {
  for (const flaw of NAMED) {
    const name = FAULT_NAME[flaw].replace(/^Your /, '').toLowerCase()
    const copy = VERDICT_TABLES.flaws[flaw]
    const titles = [copy.title, copy.highTitle, ...Object.values(copy.byAxis ?? {}).map((a) => a?.title)].filter((t): t is string => Boolean(t))
    for (const title of titles) assert(title.toLowerCase().includes(name), `${flaw}: “${title}” doesn’t say “${name}”`)
    assert(GOAL_TITLE[flaw].toLowerCase().includes(name), `${flaw}: its goal “${GOAL_TITLE[flaw]}” doesn’t say “${name}”`)
  }
  // The racket drop had five names: one now, and its swing thought says it too.
  assert(FAULT_NAME.shallow_drop === 'Racket drop', 'the racket drop’s short name changed')
  assert(progressionFor('shallow_drop')!.say.toLowerCase().includes('racket drop'), 'the racket drop’s swing thought calls it something else')
})

heading('Each step coached for what it is')

check('the posture ladder coaches the trunk, never the eyes', () => {
  const ladder = progressionFor('posture_collapse')!
  for (const s of ladder.steps) {
    assert(!/\b(eyes?|chin|head|look|listen)\b/i.test(`${s.name} ${s.how}`), `posture: “${s.name}” coaches the eyes or head`)
  }
  const trunk = ladder.steps.filter((s) => /\b(shoulder|shoulders|waist|tall|chest|upper body|bend)\b/i.test(`${s.how} ${'bar' in s.check ? s.check.bar : ''}`))
  assert(trunk.length >= 2, `only ${trunk.length} posture steps coach the trunk`)
  note(ladder.steps.map((s) => s.name).join(' / '))
})

check('advice when a drill sticks fits what it counts: a toss or a throw is never “at half pace”', () => {
  assert(easeOff({ reps: '20 tosses' }) === 'with slower tosses, catching each one', easeOff({ reps: '20 tosses' }))
  assert(easeOff({ reps: '15 swings' }) === 'in slow motion', easeOff({ reps: '15 swings' }))
  assert(easeOff({ reps: '10 throws' }) === 'at half effort', easeOff({ reps: '10 throws' }))
  assert(easeOff({ reps: '20 serves' }) === 'at half pace', easeOff({ reps: '20 serves' }))
  const kinds = new Map<string, string>()
  for (const d of everyDrill()) {
    const said = easeOff(d)
    kinds.set(d.reps.replace(/^\d+\s+/, ''), said)
    if (/\b(toss|tosses|bounces|throws|swings)\b/.test(d.reps)) assert(said !== 'at half pace', `${d.where}: “${d.name}” (${d.reps}) eased at half pace`)
  }
  note([...kinds].map(([unit, said]) => `${unit}: ${said}`).join('; '))
})

check('every court word a drill uses is a tap away, wherever its how is drawn', () => {
  const TERMS = ['half pace', 'service line', 'baseline', 'side-on', 'hammer grip', 'trophy', 'racket drop']
  const linked = Object.values(GLOSSARY).filter((g) => !('auto' in g)).map((g) => g.word.toLowerCase())
  for (const term of TERMS) assert(linked.includes(term), `“${term}” has no glossary entry`)
  let seen = 0
  for (const d of everyDrill()) {
    const spans = termSpans(d.how)
    for (const term of TERMS) {
      if (!d.how.toLowerCase().includes(term)) continue
      seen++
      assert(
        spans.some((s) => 'id' in s && s.text.toLowerCase() === term),
        `${d.where}: “${term}” in “${d.name}” isn’t linked`,
      )
    }
  }
  note(`${seen} court words in drills, each linked`)
  // Linked wherever a drill's how is drawn.
  for (const file of ['src/screens/report/DrillCard.tsx', 'src/components/CourtCard.tsx', 'src/components/PracticeCard.tsx', 'src/components/SessionDashboard.tsx']) {
    assert(/<TermCue text=\{[^}]*how/.test(fs.readFileSync(file, 'utf8')), `${file} draws a drill’s how without its words linked`)
  }
})

heading('Fewer words, each said once')

/** The words a fix asks a player to read, on the report and in its lesson. */
const FIX_BUDGET = 210
/** "Why it matters": its costs and what good looks like. */
const WHY_BUDGET = 45

check(`every fix reads in ${FIX_BUDGET} words or fewer, its why in ${WHY_BUDGET}`, () => {
  const totals: [string, number][] = []
  for (const { key, ladder, lesson, title } of everyFix()) {
    const why = [...(lesson?.costs ?? []).map((c) => c.text), lesson?.good.text ?? ''].reduce((n, l) => n + wordCount(l), 0)
    const six = [ladder.now, ladder.cue, ladder.know, ladder.confirm, ladder.easier, ladder.mistake].reduce((n, l) => n + wordCount(l ?? ''), 0)
    const step = Math.max(...ladder.steps.map((s) => wordCount(s.how)))
    const names = ladder.steps.reduce((n, s) => n + wordCount(s.name), 0)
    const total = wordCount(title) + six + step + names + why
    totals.push([key, total])
    assert(total <= FIX_BUDGET, `${key}: ${total} words`)
    assert(why <= WHY_BUDGET, `${key}: “Why it matters” is ${why} words`)
  }
  const mean = Math.round(totals.reduce((n, [, t]) => n + t, 0) / totals.length)
  note(`${totals.length} fixes, mean ${mean} words, most ${Math.max(...totals.map(([, t]) => t))}`)
})

check('“Why it matters” says what it costs, never the line above it again', () => {
  for (const { key, ladder, lesson } of everyFix()) {
    for (const cost of lesson?.costs ?? []) {
      const said = overlap(cost.text, ladder.now ?? '')
      assert(said < 0.35, `${key}: “${cost.text}” says “${ladder.now}” again (${said.toFixed(2)})`)
    }
    if (lesson) {
      const said = overlap(lesson.good.text, ladder.know ?? '')
      assert(said < 0.5, `${key}: when it’s right, “${lesson.good.text}”, says how you’ll know again (${said.toFixed(2)})`)
    }
  }
})

/** The landing serve with its fix the pause at the top, as the T1.7 check has it. */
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
const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!

check('the report and the lesson that opens over it never print the same line twice', () => {
  const serves: [string, Analysis | Session][] = [
    ['the real serve', landing()],
    ['a pause at the top', paused()],
    ['the rig’s example', sampleAnalysis(DEMO_DIALS.example)],
    ['the rig with stiff legs', sampleAnalysis(DEMO_DIALS.collapsed)],
  ]
  for (const [name, serve] of serves) {
    const page = pageHtml(serve)
    // The lesson is built from the report's first fix, so that must be the serve's focus.
    assert(words(page).includes(serve.focus.title), `${name}: the report’s first fix isn’t its focus`)
    const lesson = lessonHtml(serve)
    const ladder = progressionFor(serve.focus.flaw!) ?? MISS_COACHING[serve.focus.miss!]?.ladder
    const sources = [...Object.values(LESSONS), ...Object.values(MISS_COACHING).map((c) => c?.lesson)].flatMap((l) =>
      l ? [...l.costs.map((c) => fromLine(c.from)), fromLine(l.good.from)] : [],
    )
    // A step is named on the report and on the lesson's rungs, and a source is marked wherever it is cited.
    const except = new Set([...(ladder?.steps.map((s) => s.name) ?? []), ...sources])
    const twice = printedTwice(page, lesson, except)
    assert(twice.length === 0, `${name}: said twice: ${twice.map((t) => `“${t}”`).join(', ')}`)
    assert(!lesson.includes('class="drill-for"'), `${name}: the lesson opens on the report’s title`)
    // And the check bites: the lesson as it was is caught saying the report's lines again.
    assert(printedTwice(page, lessonHtml(serve, false), except).length >= 3, `${name}: the old lesson’s repeats went unseen`)
    note(`${name}: ${words(lesson).split(' ').length} words in its lesson`)
  }
})

report()
