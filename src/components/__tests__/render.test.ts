/**
 * Every screen, rendered, against data shaped like what storage actually holds.
 *
 * WHY THIS FILE EXISTS. The suite had 798 checks and not one of them mounted a
 * component, so the entire class of "the report throws while rendering" was
 * invisible to it — and that class is not hypothetical: `ErrorBoundary` exists
 * because it happens, and a stored basket missing one field took the whole app
 * to a blank screen with every engine test green. An engine test cannot see
 * that. It checks the numbers; the crash is in the reading of them.
 *
 * WHY `renderToStaticMarkup` AND NOT A DOM. A real DOM would mean a new
 * dependency and a second runtime for the suite to disagree with. Server
 * rendering needs neither: `react-dom` is already here, it runs the whole render
 * path — every component function, every hook that runs during render, every
 * `.map` over stored data — and it throws exactly where the browser throws.
 *
 * WHAT IT THEREFORE DOES NOT COVER, said plainly rather than discovered later:
 * effects, refs into real elements, event handlers, and anything that only
 * happens after paint. `PosePlayer`'s canvas work is all in effects and is
 * invisible here; so is every `onClick`. This file is a crash net over the
 * render path and the assertions below are deliberately about *what reached the
 * page*, not about how it looked.
 *
 * WHAT THE DATA IS. `sampleAnalysis` — the same rig `?demo` and the home
 * screen's own "See an example report" run on, built by the real engine rather
 * than hand-assembled, so a report here is a report. Where a screen is about
 * stored history rather than a live analysis, the analysis is put through
 * `normalise` first, because that is the shape a reopened report actually
 * arrives in and it is not the same object.
 */
import { DEFAULTS } from '../../lib/storage/prefs'
import { WARM_LINE } from '../../lib/courtPlan'
import { createElement } from 'react'
// `server.browser`, not `server`. The Node entry pulls in `stream` through a
// dynamic `require`, which esbuild cannot bundle into the ESM the runner
// executes; the browser entry is the same renderer with the streaming half left
// out, and `renderToStaticMarkup` is not the streaming half.
import { renderToStaticMarkup } from 'react-dom/server.browser'
import ConsistencyPanel from '../ConsistencyPanel'
import { TrendTable } from '../Trend'
import { ScoreRibbon } from '../ProgressCharts'
import type { TripPoint } from '../../lib/progress'
import Glance from '../../screens/Glance'
import Home from '../../screens/Home'
import WarmupNote from '../WarmupNote'
import type { OfflineWarmup } from '../useOfflineWarmup'
import TabBar from '../TabBar'
import FirstRunTop from '../FirstRunChrome'
import Progress from '../../screens/Progress'
import Report from '../../screens/Report'
import DrillCard from '../../screens/report/DrillCard'
import PracticeCard from '../PracticeCard'
import Analyzing from '../../screens/Analyzing'
import FilmingGuide from '../FilmingGuide'
import HistoryList from '../HistoryList'
import FixedPair from '../FixedPair'
import { STEP_PASSED_DAYS, beforeAfter, recentStepPass, stepPassPair } from '../../lib/graduationCard'
import { StepPassedCard } from '../StepPassed'
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsForSource from 'fs'
import { CLEAN_SERVE } from '../../lib/analysis/syntheticServe'
import { Cue } from '../primitives'
import TermCue from '../TermCue'
import { termSpans } from '../../lib/glossary'
import ModelServe from '../ModelServe'
import { ProgrammeBody, SessionBody } from '../ProgrammeSheets'
import { programmeFor } from '../../lib/programme'
import { modelMotion } from '../../lib/figure/modelMotion'
import { PHASE_COPY } from '../../lib/analysis/phases'
import { DEMO_DIALS, sampleAnalysis, sampleBasket } from '../../dev/sampleAnalysis'
import type { PracticeFocus } from '../../lib/practice'
import { everyProgression, progressionFor, stepCheckLine, filmable } from '../../lib/analysis/progressions'
import { causalPlan } from '../../lib/analysis/verdict'
import { buildConsistency } from '../../lib/analysis/consistency'
import { normalise, type Session } from '../../lib/storage/db'
import type { Analysis } from '../../lib/analysis/types'
import { assert, check, heading, report } from '../../lib/analysis/__tests__/harness'
import { MOVE_UP, PASSED_STEP, STAY_ON_STEP } from '../../lib/phrases'

/** Render, and let anything thrown out of the render path fail the check. */
const html = (node: Parameters<typeof renderToStaticMarkup>[0]): string =>
  renderToStaticMarkup(node)

/** A stored report, through the same repair a reopened one goes through. */
function stored(a: Analysis): Session {
  const { frames: _f, ...rest } = a
  void _f
  const s = normalise({ ...rest, id: `serve-${a.overall}-0` })
  assert(s !== undefined, 'normalise dropped a report the engine had just produced')
  return s!
}

/** A basket report: one serve, carrying the comparison the sweep produced. */
function basket(): Analysis {
  const serves = sampleBasket()
  const consistency = buildConsistency(serves, 5)
  assert(consistency !== undefined, 'the sample basket produced no comparison to render')
  return { ...serves[serves.length - 1], consistency, serves: { count: 5, index: 4 } }
}

const noop = () => {}

heading('Every screen renders, on the data storage actually hands it')

check('the report renders from a live analysis', () => {
  const out = html(
    createElement(Report, {
      analysis: sampleAnalysis(),
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  assert(out.includes('Work on this next'), 'the focus card never reached the page')
  assert(out.includes('Every area I scored'), 'the fundamentals never reached the page')
})

check('any report can be tagged, and shows what was tagged (D5.1)', () => {
  // Every report, reopened ones included — not only the glance after a
  // recording. The chosen tags render pressed; a report with no handlers, such
  // as the example, renders no controls at all.
  const out = html(
    createElement(Report, {
      analysis: stored(sampleAnalysis()),
      serveNumber: 2,
      outcome: 'net',
      onTagServe: noop,
      onTagOutcome: noop,
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  assert(out.includes('What you said about this serve'), 'a reopened report offered no way to tag it')
  for (const label of ['First serve', 'Second serve', 'In', 'Long', 'Net', 'Wide']) {
    assert(out.includes(`>${label}</button>`), `no "${label}" control`)
  }
  assert(/aria-pressed="true"[^>]*>Second serve</.test(out), 'the second-serve tag wasn’t shown as chosen')
  assert(/aria-pressed="true"[^>]*>Net</.test(out), 'the net tag wasn’t shown as chosen')
  assert(!/aria-pressed="true"[^>]*>In</.test(out), 'an outcome nobody chose was shown as chosen')
  const bare = html(createElement(Report, { analysis: stored(sampleAnalysis()), onBack: noop, onAnalyzeAnother: noop }))
  assert(!bare.includes('What you said about this serve'), 'tag controls rendered with nothing to save them')
})

check('a live report offers its glance, whatever the clip came from (D6.1)', () => {
  const live = html(createElement(Report, { analysis: sampleAnalysis(), onGlance: noop, onBack: noop, onAnalyzeAnother: noop }))
  assert(live.includes('At a glance'), 'a report with a glance to open offered none')
  const saved = html(createElement(Report, { analysis: stored(sampleAnalysis()), onBack: noop, onAnalyzeAnother: noop }))
  assert(!saved.includes('At a glance'), 'a glance was offered with nothing to open it')
})

check('the report renders from a reopened one, with no frames behind it', () => {
  const out = html(
    createElement(Report, {
      analysis: stored(sampleAnalysis()),
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  // The one sentence that is only true of a report with no clip left.
  assert(
    out.includes('the video was never saved'),
    'a frameless report didn’t render as a saved one',
  )
})

check('the example report says it is one, and can’t be shared as a real serve', () => {
  const out = html(
    createElement(Report, {
      analysis: stored(sampleAnalysis()),
      example: true,
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  assert(out.includes('This is an example.'), 'the example lost its label')
  assert(!out.includes('Save or share this report'), 'a simulated serve can be shared as if it were real')
  assert(!out.includes('Measured on this device'), 'the example claims to have been measured on this device')
})

check('a report carrying a basket renders its comparison', () => {
  const out = html(
    createElement(Report, { analysis: basket(), onBack: noop, onAnalyzeAnother: noop }),
  )
  assert(out.includes('Showing serve'), 'the serve count never reached the page')
  assert(out.includes('best serve compared with your worst'), 'the comparison never reached the page')
})

check('a reopened basket renders — the shape that used to blank the app', () => {
  // The regression this file was written for. A stored comparison goes through
  // `normalise`, and the panel then indexes fields that repair is responsible
  // for; when it missed one, this render threw and the ErrorBoundary replaced
  // the entire app with an apology.
  const out = html(
    createElement(Report, { analysis: stored(basket()), onBack: noop, onAnalyzeAnother: noop }),
  )
  assert(out.includes('best serve compared with your worst'), 'a reopened comparison didn’t render')
})

check('a stored basket with no serve numbers still renders, numbered by position', () => {
  const b = basket()
  const raw = { ...b, consistency: { ...b.consistency!, serveNumbers: undefined } }
  const out = html(
    createElement(Report, {
      analysis: stored(raw as unknown as Analysis),
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  assert(out.includes('#1'), 'the chips lost their numbering entirely')
})

check('a stored basket with half a gap renders without the gap', () => {
  const b = basket()
  const half = { ...b.consistency!.gap!, differences: undefined }
  const raw = { ...b, consistency: { ...b.consistency!, gap: half } }
  const out = html(
    createElement(Report, {
      analysis: stored(raw as unknown as Analysis),
      onBack: noop,
      onAnalyzeAnother: noop,
    }),
  )
  assert(!out.includes('best serve compared with your worst'), 'half a gap was drawn rather than dropped')
  assert(out.includes('Score for each serve'), 'the rest of the comparison went with the gap')
})

heading('One place to start (L1.6)')

check('a practice card that repeats the focus doesn’t print the drill twice', () => {
  const a = sampleAnalysis()
  const practice: PracticeFocus = {
    metricId: 'tossArmHold',
    label: a.focus.title,
    fundamentalId: 'toss',
    fundamentalLabel: 'Toss',
    drill: a.focus.drill,
    scores: [40, 42, 41],
    average: 41,
    timesWeakest: 3,
    sessionsConsidered: 3,
    verdict: 'stuck',
    serveType: 'flat',
    fix: a.focus.why,
    drilled: 0,
  }
  // The lesson carries the drill and the season's log (lift): the report's first
  // screen names the drill, and the how is one tap down.
  const out = html(
    createElement(DrillCard, {
      item: a.focus,
      racket: 'right',
      rung: -1,
      season: createElement(PracticeCard, { focus: practice, onLogDrill: noop, sameAsFocus: true }),
    }),
  )
  const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  const times = out.split(escaped(a.focus.drill.how)).length - 1
  assert(times === 1, `the drill's instruction is on the page ${times} times`)
  assert(out.includes('Practise this'), 'the season card went entirely, log and all')
  assert(out.includes('I did this drill'), 'the log button went with the duplicate')
})

check('a season card that names a different fault stays off the report: one first priority', () => {
  const a = sampleAnalysis()
  const practice: PracticeFocus = {
    metricId: 'kneeBend',
    label: 'Knee bend at trophy',
    fundamentalId: 'loading',
    fundamentalLabel: 'Loading',
    drill: { name: 'Some other drill', how: 'Do something else entirely.', reps: '15 serves' },
    scores: [40, 42, 41],
    average: 41,
    timesWeakest: 3,
    sessionsConsidered: 3,
    verdict: 'stuck',
    serveType: 'flat',
    drilled: 0,
  }
  assert(practice.label !== a.focus.title, 'the sample focus is the knee bend, so this checks nothing')
  const out = html(createElement(Report, { analysis: a, practice, onLogDrill: noop, onBack: noop, onAnalyzeAnother: noop }))
  assert(out.includes('Work on this next'), 'the fix went too')
  assert(!out.includes('Practise this'), 'the report handed over a second first priority')
})

check('the fix is the report\'s headline, and the band is its caption', () => {
  const a = sampleAnalysis()
  const out = html(createElement(Report, { analysis: a, onBack: noop, onAnalyzeAnother: noop }))
  const h1 = /<h1[^>]*>([^<]*)<\/h1>/.exec(out)?.[1]
  const escaped = a.focus.title.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  assert(h1 === escaped, `the headline is "${h1}", not the fix "${a.focus.title}"`)
  // On the picture beside the studio, or in the tally under the fix (B2.1).
  assert(/class="hero-(tally-)?band"/.test(out), 'the band caption is missing')
})

check('a soft read says so beside the score, and a clear one doesn’t', () => {
  const a = sampleAnalysis()
  const soft: Analysis = { ...a, quality: { ...a.quality, confidence: 0.45 } }
  const clear: Analysis = { ...a, quality: { ...a.quality, confidence: 0.9 } }
  const softOut = html(createElement(Report, { analysis: soft, onBack: noop, onAnalyzeAnother: noop }))
  const clearOut = html(createElement(Report, { analysis: clear, onBack: noop, onAnalyzeAnother: noop }))
  assert(softOut.includes('Rough result'), 'a soft read looked as sure as any other')
  assert(softOut.indexOf('Rough result') < softOut.indexOf('What to do now'), 'the rough-read line isn’t up by the score')
  assert(!clearOut.includes('Rough result'), 'a clear read was called rough')
})

check('the basket line beside the chips defers to the first fix', () => {
  const out = html(createElement(Report, { analysis: basket(), onBack: noop, onAnalyzeAnother: noop }))
  assert(!out.includes('before anything else'), 'the basket still claims to come first')
  assert(out.includes('once your first fix holds'), 'the basket line doesn’t say where it sits in the order')
})

check('today names one goal and one thing to do next (lift)', () => {
  // Two trips on the injury demo: the plan leads on the grip and the fold, and
  // the season's weakest reading is the tossing arm, which no fault in the
  // plan reads. Today must still say one thing.
  const DAY = 86_400_000
  const now = Date.now()
  const sessions = [0, 2].map((d) => ({
    ...stored(sampleAnalysis(DEMO_DIALS.injury)),
    id: `serve-week-${d}-0`,
    createdAt: now - d * DAY,
  }))
  const out = html(
    createElement(Home, {
      sessions,
      offlineReady: true,
      sessionsLoaded: true,
      prefs: DEFAULTS,
      onPrefs: noop,
      onFilm: noop,
      onOpen: noop,
      onShowHistory: noop,
      onShowSettings: noop,
      onShowProgress: noop,
      onShowExample: noop,
    }),
  )
  assert(out.includes('Your goal'), 'the seeded season has no goal')
  assert((out.match(/class="btn btn--primary[^"]*"/g) ?? []).length === 1, 'today has more than one main action')
  assert(!out.includes('Practise this') && !out.includes('Working on'), 'today named a second thing to work on')
})

check('a drill that has stopped moving says so on the goal it is about, and only there (N7.4)', () => {
  const DAY = 86_400_000
  const now = Date.now()
  const sessions = [0, 2].map((d) => ({
    ...stored(sampleAnalysis(DEMO_DIALS.injury)),
    id: `serve-stuck-${d}-0`,
    createdAt: now - d * DAY,
  }))
  const prefs = { ...DEFAULTS, goal: { kind: 'fault' as const, flaw: 'shallow_drop' as const, startedAt: now - 3 * DAY } }
  const stuck = (metricId: string) =>
    ({
      metricId,
      label: 'Racket drop',
      verdict: 'stuck',
      drilled: 2,
      rungsLeft: 3,
      timesWeakest: 2,
      sessionsConsidered: 2,
      serveType: 'flat',
    }) as unknown as PracticeFocus
  const props = (practice: PracticeFocus) => ({
    sessions,
    practice,
    offlineReady: true,
    sessionsLoaded: true,
    prefs,
    onPrefs: noop,
    onFilm: noop,
    onOpen: noop,
    onShowHistory: noop,
    onShowSettings: noop,
    onShowProgress: noop,
    onShowExample: noop,
  })
  const on = html(createElement(Home, props(stuck('dropDepth'))))
  assert(on.includes('class="next-stuck"') && on.includes('hasn’t improved'), 'a stuck drill on the goal said nothing on the goal')
  const off = html(createElement(Home, props(stuck('kneeBend'))))
  assert(!off.includes('class="next-stuck"'), 'a stuck drill on another row spoke on the goal')
})

check('the refusal screen renders instead of a score', () => {
  const refused: Analysis = {
    ...sampleAnalysis(),
    triage: { status: 'rejected', reason: 'too_blurry' } as Analysis['triage'],
  }
  const out = html(
    createElement(Report, { analysis: refused, onBack: noop, onAnalyzeAnother: noop }),
  )
  assert(out.includes('No score for this clip'), 'a rejected clip rendered as an ordinary report')
  assert(!out.includes('Work on this next'), 'a rejected clip still offered an instruction')
})

check('the panel says which serves it compared when it didn’t compare them all (L2.2)', () => {
  const c = basket().consistency!
  // The demo basket read four of five, one too unclear: every serve attempted.
  const whole = html(createElement(ConsistencyPanel, { consistency: c, onDismiss: noop, createdAt: 0, clipServes: 5 }))
  assert(!whole.includes('This clip holds'), 'a comparison that tried every serve claimed to have skipped some')
  // The same serves out of a clip of twelve: six were never read.
  const part = html(createElement(ConsistencyPanel, { consistency: c, onDismiss: noop, createdAt: 0, clipServes: 12 }))
  assert(part.includes('This clip holds 12 serves. I compared 4 of them'), 'the panel didn’t say which serves it covered')
})

check('the analysing screen names the serves a sweep is comparing (L2.2)', () => {
  const out = html(
    createElement(Analyzing, {
      progress: { step: 'engine', ratio: 0.2 },
      fileName: 'IMG_0001.MOV',
      onCancel: noop,
      sweep: { total: 6, firstNumber: 5, done: [] },
    }),
  )
  assert(out.includes('Found 10 serves · comparing serves 5 to'), 'the sweep didn’t say which serves it was reading')
  const all = html(
    createElement(Analyzing, {
      progress: { step: 'engine', ratio: 0.2 },
      fileName: 'IMG_0001.MOV',
      onCancel: noop,
      sweep: { total: 4, firstNumber: 1, done: [] },
    }),
  )
  assert(!all.includes('Found'), 'a sweep of every serve claimed to be comparing a subset')
})

check('a basket where nothing moved says so at its foot, and names no row', () => {
  // H43: a tie at 100 has no ends, and the foot says what that means.
  const c = basket().consistency!
  const still = {
    ...c,
    metrics: c.metrics.map((m) => ({ ...m, score: 100 })),
    weakest: undefined,
    steadiest: undefined,
    uncalibrated: undefined,
  }
  const out = html(createElement(ConsistencyPanel, { consistency: still, onDismiss: noop, createdAt: 0 }))
  assert(out.includes('Every change here is small enough to be the camera, not you.'), 'a still basket didn’t say nothing moved')
  assert(!out.includes('Worst first'), 'a still basket pointed at a worst row')
})

check('a basket whose least steady row still held says so at its foot', () => {
  // The middle of the panel's three feet, which no test held (H45).
  const c = basket().consistency!
  const held = { ...c, metrics: c.metrics.map((m, i) => ({ ...m, score: i ? 100 : 90 })) }
  held.weakest = held.metrics[0]
  const out = html(createElement(ConsistencyPanel, { consistency: held, onDismiss: noop, createdAt: 0 }))
  assert(out.includes('Every part stayed steady. The least steady part is at the top.'), 'a basket that held didn’t say so')
  assert(!out.includes('Worst first'), 'a basket that held pointed at a worst row')
})

check('the consistency panel renders on its own', () => {
  const c = basket().consistency!
  const out = html(createElement(ConsistencyPanel, { consistency: c, onDismiss: noop, createdAt: 0 }))
  assert(out.includes('Score for each serve'), 'the panel rendered nothing recognisable')
})

check('a steady fault in a basket is called off target, not praised (L1.8)', () => {
  // Every demo serve keeps its legs straight: the knee row holds still and is
  // outside its band on every serve.
  const c = basket().consistency!
  const knee = c.metrics.find((m) => m.id === 'kneeBend')
  assert(knee?.offTarget === true, 'the straight-legged basket didn’t mark the knee off target')
  const out = html(createElement(ConsistencyPanel, { consistency: c, onDismiss: noop, createdAt: 0 }))
  assert(out.includes('steady, but outside the target'), 'a steady fault was shown without saying it is off target')
})

check('the report answers on its first screen, then how you’ll know, the serve, and one fold for the rest (lift, Summit S1.2)', () => {
  const out = html(
    createElement(Report, {
      analysis: { ...sampleAnalysis(DEMO_DIALS.example), consistency: buildConsistency(sampleBasket(), 5) },
      onBack: noop,
      onAnalyzeAnother: noop,
      onTagServe: noop,
      onTagOutcome: noop,
    }),
  )
  const at = (marker: string) => {
    const i = out.indexOf(marker)
    assert(i >= 0, `"${marker}" isn’t on the report`)
    return i
  }
  const order = [
    ['the score', 'class="hero"'],
    ['the fix', '<h1'],
    ['the feel', 'The feel'],
    ['what to do now', 'What to do now'],
    ['how you’ll know', 'How you’ll know'],
    ['the serve', 'next to a good serve'],
    ['the fold', 'More on this serve'],
    ['why it matters', 'Why it matters'],
    // The plan's second, never a third in full (Teach T1.6), now in the fold (Summit S1.2).
    ['the second fix', 'Then work on'],
    ['the tags', 'What you said about this serve'],
    ['everything measured', 'Everything I measured'],
    ['the basket', 'best serve compared with your worst'],
    ['how it was read', 'What I saw in this video'],
    ['the areas', 'Every area I scored'],
  ] as const
  for (let i = 1; i < order.length; i++) {
    assert(at(order[i - 1][1]) < at(order[i][1]), `${order[i - 1][0]} comes after ${order[i][0]}`)
  }
  // One fold, found by its name, to its own closing tag past any fold inside it.
  assert((out.match(/<details class="report-more"/g) ?? []).length === 1, 'the report has more than one fold of its own')
  const start = out.indexOf('<details class="report-more"')
  let end = start
  for (let depth = 0, i = start; ; ) {
    const open = out.indexOf('<details', i + 1)
    const close = out.indexOf('</details>', i + 1)
    if (open >= 0 && open < close) {
      depth++
      i = open
    } else if (depth > 0) {
      depth--
      i = close
    } else {
      end = close
      break
    }
  }
  const fold = out.slice(start, end)
  for (const [what, marker] of order.slice(7)) assert(fold.includes(marker), `${what} is outside the fold`)
  assert(!/<details class="report-more"[^>]*open/.test(out), 'the fold starts open')
  // One "what next" on the screen: the step, then one way forward at the end; sharing is one button at the top.
  assert((out.match(/What to do now/g) ?? []).length === 1, 'the report says what to do now more than once')
  assert((out.match(/class="report-bar"/g) ?? []).length === 1, 'the report doesn’t end on one action')
  assert(!out.includes('Send to my coach') && !out.includes('Save or share this report'), 'the three stacked exits came back')
})

check('a fix opens to a lesson: the feel, how the step is passed, the ladder and why open (L4.2, Teach T1.7)', () => {
  const analysis = sampleAnalysis(DEMO_DIALS.injury)
  const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  const plan = causalPlan(analysis.triage, analysis.diagnosis)
  assert(plan.length >= 2, `the fixture ranked ${plan.length} fix(es); the check needs two`)
  const ladder = progressionFor(plan[0].flaw!, plan[0].axis)!
  const rung = ladder.steps.findIndex((s) => s.name === plan[0].drill.name)
  const step = ladder.steps[rung]
  const lesson = html(createElement(DrillCard, { item: plan[0], racket: 'right', rung, onLadderStep: noop }))
  // The ladder and the why start open (Teach T1.7): the lesson is what the
  // player opened the sheet for, and a fold hid all of it on a first look.
  assert(/<details class="drill-ladder" open="">/.test(lesson), 'the ladder started folded')
  assert(/<details class="drill-ladder drill-lesson" open="">/.test(lesson), 'why it matters started folded')
  assert(lesson.includes(escaped(ladder.cue)), 'the feel is folded away')
  assert(lesson.includes(escaped(stepCheckLine(ladder, step))), 'the step doesn’t say how it is passed')
  assert(
    lesson.includes('I can do this') === (step.check.by === 'self'),
    `a ${step.check.by}-checked step ${step.check.by === 'self' ? 'has no' : 'has a'} self-pass button`,
  )
  // On the report, every later fix is a row that opens its own lesson.
  const out = html(createElement(Report, { analysis, onBack: noop, onAnalyzeAnother: noop, onLadderStep: noop }))
  const rows = out.split('class="plan-item"').length - 1
  assert(rows === plan.length - 1, `${rows} rows for ${plan.length - 1} later fixes`)
})

check('a model serve to watch: a real serve looped with its moments and checkpoints, in three places (L4.3, lift)', () => {
  const serve = modelMotion('right')
  assert(serve !== undefined, 'the real serve couldn’t be built')
  const player = html(createElement(ModelServe, { racket: 'right', serve }))
  // Six moment pills, in the serve's order, each a button.
  const at = Object.values(PHASE_COPY).map((p) => player.indexOf(`>${p.label}</button>`))
  assert(at.every((i) => i >= 0), `a moment pill is missing: ${at.join(', ')}`)
  assert(at.every((i, k) => k === 0 || i > at[k - 1]), 'the moments are out of order')
  // A checkpoint under them, and a way to stop the loop.
  assert(Object.values(PHASE_COPY).some((p) => player.includes(p.caption)), 'no checkpoint caption')
  assert(player.includes('aria-label="Pause"') || player.includes('aria-label="Play"'), 'a loop with no pause')
  assert(player.includes('Speed: Slow'), 'the full player lost its speeds')

  // In the guide, one tap down and closed.
  const guide = html(createElement(FilmingGuide, { racket: 'left' }))
  assert(/<details class="guide-model">/.test(guide) && guide.includes('Watch a model serve'), 'the guide has no model serve')
  // On the analysing screen, what the coach reads, under the status.
  const reading = html(createElement(Analyzing, { progress: { step: 'tracking', ratio: 0.4 }, fileName: 'serve.mp4', onCancel: noop }))
  assert(
    reading.indexOf('What I look for') > reading.indexOf('role="progressbar"'),
    'the wait teaches nothing under its status',
  )
  assert((reading.match(/<button/g) ?? []).length === 1, 'the wait has more than one thing to press')
  // On the example, and not on a player's own report.
  const example = html(createElement(Report, { analysis: sampleAnalysis(DEMO_DIALS.example), example: true, onBack: noop, onAnalyzeAnother: noop }))
  const own = html(createElement(Report, { analysis: sampleAnalysis(DEMO_DIALS.example), onBack: noop, onAnalyzeAnother: noop }))
  // The example shows its model serve beside the player's, played phase for
  // phase (N4.1); the separate looped one would be the same serve twice (N5.1).
  assert(/next to a good serve/.test(example) && /A good serve<\/(button|span)>/.test(example), 'the example has no good serve beside it, its meaning a tap away')
  assert(!example.includes('A model serve to watch'), 'the example shows the model serve twice')
  assert(!own.includes('A model serve to watch'), "a player's own report carries the model serve")
})

check('a live report draws the best serve under the video, and says so (L4.8)', () => {
  const analysis = sampleAnalysis(DEMO_DIALS.example)
  const best = { ...stored(sampleAnalysis()), id: 'serve-best-0', createdAt: analysis.createdAt - 86_400_000 }
  const live = html(createElement(Report, { analysis, videoUrl: 'blob:clip', best, onBack: noop, onAnalyzeAnother: noop }))
  assert(live.includes('Your best serve so far is drawn in dashes'), 'the live report doesn’t draw the best serve')
  const alone = html(createElement(Report, { analysis, videoUrl: 'blob:clip', onBack: noop, onAnalyzeAnother: noop }))
  assert(!alone.includes('The dashed outline is'), 'a dashed body was promised with no serve to draw')
})

check("today's session is timed, in the order the hit runs, and ends on a filmed check (N1.4, Q9, lift)", () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const sessions = [last, { ...last, id: 'serve-older-0', createdAt: last.createdAt - 2 * 86_400_000 }]
  const programme = programmeFor(sessions, DEFAULTS)!
  const out = html(createElement(SessionBody, { programme, onFilmCheck: noop }))
  assert(out.includes('45 min') && out.includes(WARM_LINE), 'the length or the warm-up went missing')
  const at = (s: string) => out.indexOf(s)
  assert(at('Warm up with easy serves') < at('session-block--drill') && at('session-block--drill') < at('Serve freely'), 'the hit isn’t in the order it runs')
  // A check where the step has a served ball to read; a plain serve where it has none (W5.2).
  // Filmed from its own row, where the session reaches it (E1.2).
  const first = programme.plan.items[0]
  const want = !first || filmable(first.flaw, first.drill.name) ? 'serves to check the first drill' : 'Film a serve to see where you are'
  assert(out.includes(want) && at(want) > at('class="session-block-film"') && at('class="session-block-film"') > 0, `the check row doesn’t say "${want}"`)
  // One main action, with the minutes said as minutes and the calendar a quiet link (E1.2).
  assert((out.match(/btn--primary/g) ?? []).length === 1 && out.includes('Show the drill full screen'), 'the sheet has more or less than one main action')
  assert(!out.includes('btn--ghost') && out.includes('link-btn--quiet') && out.includes('Add to calendar'), 'the calendar is a button again')
  assert(out.includes('session-block-unit'), 'the minutes lost their unit')
})

check('today knows a returning player, and a new one gets one thing to do (L4.10, lift)', () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const older = (n: number) => ({ ...stored(sampleAnalysis({ seed: 40 + n })), id: `serve-old${n}-0`, createdAt: last.createdAt - n * 3 * 86_400_000 })
  const props = (sessions: Session[]) => ({
    sessions,
    offlineReady: true,
    sessionsLoaded: true,
    prefs: DEFAULTS,
    onPrefs: noop,
    onFilm: noop,
    onOpen: noop,
    onShowHistory: noop,
    onShowSettings: noop,
    onShowProgress: noop,
    onShowExample: noop,
  })
  const known = html(createElement(Home, props([last, older(1), older(2), older(3)])))
  assert(!known.includes('Film one serve') && !known.includes('Film my serve'), 'a returning player got the pitch')
  const at = (s: string) => known.indexOf(s)
  assert(at('Your goal') > 0 && at('Your goal') < at('class="momentum"'), 'the goal doesn’t lead')
  assert(at('class="momentum"') < at('Your last serves'), 'the momentum is under the serves')
  const fresh = html(createElement(Home, props([])))
  assert(fresh.includes('Film one serve') && fresh.includes('Film my serve'), 'a new player lost the promise')
  assert((fresh.match(/<button/g) ?? []).length === 2, 'a new player has more than two things to press')
})

check('the glance renders', () => {
  const out = html(
    createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop }),
  )
  assert(out.includes('Open the full report'), 'the glance lost its way out')
})

/** Render with these prefs in storage, and the window a phone or a desk would have. */
function withPrefs<T>(prefs: object | undefined, coarse: boolean, run: () => T): T {
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const had = { storage: 'localStorage' in g, window: 'window' in g }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => (prefs ? JSON.stringify(prefs) : null), setItem: () => {}, removeItem: () => {} }
  g.window = { matchMedia: (q: string) => ({ matches: coarse && q === '(pointer: coarse)' }) }
  try {
    return run()
  } finally {
    if (had.storage) g.localStorage = before.storage
    else delete g.localStorage
    if (had.window) g.window = before.window
    else delete g.window
  }
}

check('on court, the next serve sits under the figure, not under every tag (Q8)', () => {
  const props = { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, onRecordAnother: noop, onTagServe: noop, onTagOutcome: noop }
  const court = withPrefs({ handsFree: true }, false, () => html(createElement(Glance, props)))
  assert(court.includes('court-readout'), 'hands-free didn’t open the court glance')
  assert((court.match(/Film another serve/g) ?? []).length === 1, 'the next serve is offered twice, or not at all')
  assert(court.indexOf('Film another serve') < court.indexOf('Which serve was it?'), 'the next serve is still under the tags')
  const desk = withPrefs({ handsFree: false }, false, () => html(createElement(Glance, props)))
  assert(!desk.includes('court-readout'), 'a glance with hands-free off opened in court mode')
  assert(desk.indexOf('Film another serve') > desk.indexOf('Where did it land?'), 'the footer lost its order off court')
})

check("a phone player who never set hands-free gets the court glance, as the viewfinder filmed (Q8)", () => {
  const props = { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, onRecordAnother: noop }
  assert(withPrefs(undefined, true, () => html(createElement(Glance, props))).includes('court-readout'), 'the phone default stopped at the viewfinder')
  assert(!withPrefs(undefined, false, () => html(createElement(Glance, props))).includes('court-readout'), 'a desk opened in court mode')
})

check('which serve it was is one row of chips, like the landing (Q8)', () => {
  const out = html(createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, onTagServe: noop }))
  const tags = out.slice(out.indexOf('Which serve was it?'))
  assert(/class="reading-chips"/.test(tags), 'the serve tags aren’t a chip row')
  assert(!/btn--full[^>]*aria-pressed/.test(tags.slice(0, 600)), 'a serve tag is still a full-width button')
})

check('the glance sets the score against the last serve, on the line the camera sets', () => {
  // Inside the camera's own move: the dash, and the plain caption.
  const same = html(
    createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, scoreMove: { delta: 4, alike: true } }),
  )
  assert(same.includes('vs your last serve'), 'the glance didn’t say what the chip is against')
  assert(same.includes('no real change'), 'a four-point move was shown as a change')
  // Past it, an arrow and the number.
  const up = html(
    createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, scoreMove: { delta: 9, alike: true } }),
  )
  assert(up.includes('delta--great') && up.includes('>9<'), 'a nine-point gain wasn’t shown')
  // Measured differently: the soft mark, and words that do not compare.
  const soft = html(
    createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, scoreMove: { delta: 9, alike: false } }),
  )
  assert(soft.includes('measured differently from your last serve'), 'the soft move was captioned as a comparison')
  assert(!soft.includes('delta--great'), 'a move between serves read differently was coloured as a gain')
})

check('the glance shows the trip drill check, and offers the move only once it is passed (N1.3)', () => {
  // Driven the way the app drives it: the history and the ladder, worked out
  // inside the glance. Six serves of this trip judged for the drop.
  const live = sampleAnalysis()
  const judged = (k: number, detected: boolean) =>
    ({
      ...stored(sampleAnalysis()),
      id: `serve-trip${k}-0`,
      createdAt: live.createdAt - (6 - k) * 60_000,
      triage: { schema: 1, status: 'ok', injury_risk: [], suppressed_count: 0 },
      diagnosis: { flaws: [{ flaw: 'shallow_drop', detected, severity: detected ? 'medium' : 'none', confidence: 0.9, signal: 's', value: 0, unit: 'ratio', miss: 0, target: [0, 1], target_tier: 4 }], signals: {} },
    }) as unknown as Session
  const glance = (history: Session[], rung = 1) =>
    html(
      createElement(Glance, {
        analysis: live,
        onOpenReport: noop,
        onBack: noop,
        onLadderStep: noop,
        history,
        trip: { ladder: { shallow_drop: rung }, target: 'shallow_drop' },
      }),
    )
  const clean = [0, 1, 2, 3, 4, 5].map((k) => judged(k, false))
  const passed = glance(clean)
  assert(passed.includes(PASSED_STEP), 'a passed trip didn’t say so')
  assert(passed.includes(MOVE_UP), 'a passed trip offered no move')
  const short = glance([0, 1, 2, 3, 4, 5].map((k) => judged(k, true)))
  assert(short.includes(STAY_ON_STEP) && !short.includes(MOVE_UP), 'a failed trip offered the move')
  const steps = progressionFor('shallow_drop')!.steps.length
  assert(!glance(clean, steps - 1).includes(MOVE_UP), 'the last step offered a move past the end of the ladder')
  assert(!html(createElement(Glance, { analysis: live, onOpenReport: noop, onBack: noop })).includes('glance-check'), 'a check was drawn with no history')
  // Six dots for the serves counted, oldest first (Summit S2.5): green, grey, and rings still to film.
  // Three of this trip and the live serve, which the engine read clean of the drop.
  const counting = glance([0, 1, 2].map((k) => judged(k, k === 1)))
  const dots = counting.slice(counting.indexOf('check-dots'), counting.indexOf('</span>', counting.indexOf('check-dots')))
  assert((dots.match(/<i/g) ?? []).length === 6, 'not six dots')
  assert((dots.match(/is-clean/g) ?? []).length === 3 && (dots.match(/is-named/g) ?? []).length === 1, `the dots aren’t the serves: ${dots}`)
  assert(dots.includes('4 of 6 serves checked: fault gone on 3, still there on 1. 2 more to film.'), 'the dots aren’t said')
  assert(!/Film d more serve/.test(counting), 'still asks for more serves the dots show')
  // An ordinary trip, no drill chosen, on a step serves can't show: its own bar, no dots.
  const self = html(createElement(Glance, { analysis: live, onOpenReport: noop, onBack: noop, history: clean, trip: { ladder: { shallow_drop: 1 } } }))
  const named = /Drill: ([^<]+)</.exec(self)?.[1]
  const step = everyProgression().flatMap(([, l]) => l.steps).find((x) => x.name === named)
  assert(step?.check.by === 'self', `the glance's own step, ${named}, has a served ball, so this proves nothing`)
  assert(self.includes('Check it yourself: move up when'), 'a self step was counted on serves')
  assert(!self.includes('check-dots') && !self.includes(MOVE_UP), 'a self step drew dots, or offered a move from serves')
})

check('the trip chart draws each trip with the range its serves ran over (L3.2)', () => {
  const tripAt = (i: number, overall: number, low: number, high: number, serves: number): TripPoint => ({
    id: `t${i}`,
    createdAt: i * 3 * 86_400_000,
    to: i * 3 * 86_400_000 + 3_600_000,
    overall,
    status: 'good',
    byArea: {},
    scoringVersion: 5,
    serves,
    low,
    high,
  })
  const trips = [tripAt(0, 62, 55, 70, 5), tripAt(1, 71, 71, 71, 1), tripAt(2, 74, 66, 80, 6)]
  const chart = html(createElement(ScoreRibbon, { points: trips }))
  // A range for each trip with a spread, and none for the trip of one.
  assert((chart.match(/class="ribbon-range"/g) ?? []).length === 2, 'the ranges weren’t one per spread trip')
  assert(chart.includes('across 3 sessions, most recent 74'), 'the chart didn’t name what it plots')
  const table = html(createElement(TrendTable, { points: trips }))
  assert(table.includes('6, 66 to 80') && table.includes('>1<'), 'the table lost the serves or the range')
})

check('the glance refuses rather than scoring an unreadable clip', () => {
  const refused: Analysis = {
    ...sampleAnalysis(),
    triage: { status: 'rejected', reason: 'body_not_visible' } as Analysis['triage'],
  }
  const out = html(createElement(Glance, { analysis: refused, onOpenReport: noop, onBack: noop }))
  assert(
    out.includes('couldn’t see enough of you'),
    'the glance didn’t lead with the refusal',
  )
})

check('the home screen renders with no history at all', () => {
  const out = html(
    createElement(Home, {
      sessions: [],
      offlineReady: false,
      sessionsLoaded: true,
      prefs: DEFAULTS,
      onPrefs: noop,
      onFilm: noop,
      onOpen: noop,
      onShowHistory: noop,
      onShowSettings: noop,
      onShowProgress: noop,
      onShowExample: noop,
      onUpload: noop,
    }),
  )
  assert(out.includes('Film my serve'), 'the first-run screen lost its one button')
  assert(out.includes('See a sample report'), 'a first-time player lost the example report')
  // A clip already on the phone, from the first screen, not behind the camera.
  assert(out.includes('Upload a video'), 'a first-time player can’t upload a clip from the first screen')
  // Still one main action: the upload and the sample are quiet, side by side.
  assert((out.match(/btn--primary/g) ?? []).length === 1, 'the first screen has more than one main action')
})

check('before storage answers, a returning player isn’t invited to see an example', () => {
  const out = html(
    createElement(Home, {
      sessions: [],
      offlineReady: undefined,
      sessionsLoaded: false,
      prefs: DEFAULTS,
      onPrefs: noop,
      onFilm: noop,
      onOpen: noop,
      onShowHistory: noop,
      onShowSettings: noop,
      onShowProgress: noop,
      onShowExample: noop,
    }),
  )
  assert(!out.includes('See a sample report'), 'the first run flashed before the history loaded')
  assert(!/\d[ \u00a0]MB/.test(out), 'a download was mentioned before the cache was asked')
})

check('the home screen renders with a history behind it', () => {
  const history = [70, 64, 76].map((overall, i) => {
    const s = stored(sampleAnalysis())
    return { ...s, id: `serve-h-${i}`, overall, createdAt: i * 86_400_000 }
  })
  const out = html(
    createElement(Home, {
      sessions: history,
      offlineReady: true,
      sessionsLoaded: true,
      prefs: DEFAULTS,
      onPrefs: noop,
      onFilm: noop,
      onOpen: noop,
      onShowHistory: noop,
      onShowSettings: noop,
      onShowProgress: noop,
      onShowExample: noop,
    }),
  )
  assert(out.includes('class="momentum"'), 'the momentum never reached the page')
})

check("today's goal is the report's first fix, on the player's own rung, and the road is its ladder (D4.4, lift)", () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const plan = causalPlan(last.triage, last.diagnosis)
  assert(plan.length >= 2, `the fixture report ranked ${plan.length} fix(es); the check needs two`)
  const home = (sessions: Session[], ladder?: Partial<Record<string, number>>) =>
    html(
      createElement(Home, {
        sessions,
        offlineReady: true,
        sessionsLoaded: true,
        prefs: { ...DEFAULTS, ladder },
        onPrefs: noop,
        onFilm: noop,
        onOpen: noop,
        onShowHistory: noop,
        onShowSettings: noop,
        onShowProgress: noop,
        onShowExample: noop,
      }),
    )
  const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  const out = home([last])
  assert(out.includes('Your goal'), 'no goal on today')
  const own = progressionFor(plan[0].flaw!, plan[0].axis)!
  assert(out.includes(escaped(plan[0].drill.name)), 'today doesn’t name the first fix')

  // The rung the player moved to, not the report's.
  const moved = home([last], { [plan[0].flaw!]: 1 })
  assert(
    moved.includes(escaped(own.steps[1].name)) && moved.includes(`step 2 of ${own.steps.length}`),
    'today ignored the rung the player had moved to',
  )

  // The road: every step of the ladder still to pass, and a way to change goal.
  const programme = programmeFor([last], DEFAULTS)!
  const road = html(createElement(ProgrammeBody, { programme, sessions: [last], prefs: DEFAULTS, onChoose: noop }))
  for (const w of programme.weeks) assert(road.includes(w.label), `${w.label} isn’t on the road`)
  assert(road.includes(escaped(programme.current.check)), 'the road doesn’t say how this step is passed')
  assert(road.includes('Rather work on something else?'), 'no way to change the goal')

  // A refused clip filmed since does not blank it.
  const refused: Session = {
    ...stored(sampleAnalysis()),
    id: 'serve-refused-0',
    createdAt: last.createdAt + 1,
    triage: { ...last.triage!, status: 'rejected', reason: 'too_blurry' },
  }
  assert(home([refused, last]).includes(escaped(plan[0].drill.name)), 'a refused clip blanked the plan')
})

check('progress keeps first and second serves apart, and counts the weeks (D5.3, D5.4)', () => {
  const day = 86_400_000
  const history = Array.from({ length: 8 }, (_, i) => {
    const s = stored(sampleAnalysis())
    return { ...s, id: `serve-p-${i}`, overall: 70 + i, createdAt: Date.now() - (7 - i) * 4 * day }
  })
  const tags = history.map((s, i) => ({
    id: s.id,
    serveNumber: (i % 2 ? 2 : 1) as 1 | 2,
    outcome: i < 6 ? ('in' as const) : ('net' as const),
    taggedAt: s.createdAt,
  }))
  const out = html(
    createElement(Progress, {
      sessions: history,
      tags,
      onLogDrill: noop,
      onUndoDrill: noop,
      seeded: false,
      onBack: noop,
    }),
  )
  // Out of the fold as a table since Summit S4.4, each number on its own row.
  const text = out.replace(/<[^>]+>/g, '')
  assert(out.includes('id="numbers-title"') && text.includes('First and second serves'), 'no serve-number block')
  assert(text.includes('First serve · 4 serves'), 'first serves weren’t counted on their own')
  assert(text.includes('Second serve · 4 serves'), 'second serves weren’t counted on their own')
  assert(out.includes('in on 6 of the 8 you marked'), 'no in-rate for the serve type')
  assert(out.includes('Serves per week'), 'no weekly count')
  const bare = html(createElement(Progress, { sessions: history, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
  assert(!bare.includes('First and second serves'), 'a serve-number block with no taps behind it')
})

check('progress leads its faults and serves with pictures, and folds the prose (N4.3)', () => {
  const day = 86_400_000
  const history = Array.from({ length: 12 }, (_, i) => ({
    ...stored(sampleAnalysis(DEMO_DIALS.injury)),
    id: `serve-pic-${i}`,
    overall: 70 + (i % 5),
    createdAt: Date.now() - (11 - i) * 3 * day,
  }))
  const tags = history.map((s, i) => ({ id: s.id, serveNumber: (i % 2 ? 2 : 1) as 1 | 2, outcome: i % 3 ? ('in' as const) : ('net' as const), taggedAt: s.createdAt }))
  const out = html(createElement(Progress, { sessions: history, tags, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
  assert(/class="fault-cells"[^>]*role="img"[^>]*aria-label="[^"]+seen on \d+ of \d+/.test(out), 'no fault grid with a text version')
  assert((out.match(/class="fault-cell is-named"/g) ?? []).length > 0, 'the grid drew no named serve')
  // Each number's in-rate is a cell in the first-and-second table since Summit S4.4.
  assert(/First serve<span class="chart-hint">[^<]*<\/span><\/th><td class="tnum">\d+<\/td><td class="tnum">4 of 6<\/td>/.test(out), 'no in-rate for first serves, in text')
  const open = (out.match(/<section class="block"/g) ?? []).length
  assert(open <= 7, `${open} sections stand open`)
  assert(out.includes('class="block progress-more progress-deeper"'), 'nothing was folded')
  assert((out.match(/class="block progress-more/g) ?? []).length === 1, 'more than one fold: the rest belongs in one (D1.2)')
})

check('progress says what the misses share, and the best sets, and nothing from noise (N3.1, N3.2)', () => {
  // The fixture `misses.test.ts` plants: the net serves struck lower.
  let clock = 0
  const tagged = (outcome: 'in' | 'net', reach: number, n: number, seed: number) =>
    Array.from({ length: n }, (_, i) => {
      const { frames: _f, ...rest } = sampleAnalysis({ noise: 0.004, seed: seed + i, contactReach: reach }) as Analysis
      void _f
      clock += 86_400_000
      return { ...rest, id: `serve-miss${seed + i}`, createdAt: clock } as Session
    }).map((s) => ({ s, tag: { id: s.id, outcome, taggedAt: s.createdAt } }))
  const planted = [...tagged('in', 1.25, 6, 11), ...tagged('net', 1.05, 6, 17)]
  const sets = [{ serveNumber: 1 as const, startedAt: 1, endedAt: 2, inServes: 7 }]
  const out = html(
    createElement(Progress, {
      sessions: planted.map((p) => p.s),
      tags: planted.map((p) => p.tag),
      sets,
      onLogDrill: noop,
      onUndoDrill: noop,
      seeded: false,
      onBack: noop,
    }),
  )
  assert(out.includes('Your serves into the net had contact lower.'), 'the planted pattern wasn’t said')
  assert(out.includes('Best set of 10 first serves: 7 in.'), 'the best set wasn’t in the records')
  const same = [...tagged('in', 1.15, 7, 40), ...tagged('net', 1.15, 7, 47)]
  const noise = html(
    createElement(Progress, { sessions: same.map((p) => p.s), tags: same.map((p) => p.tag), onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }),
  )
  assert(!noise.includes('Your serves into the net had'), 'a pattern was read out of noise')
})

check('home points a player with reports at reading a whole practice, until they have one (N3.6)', () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const base = {
    offlineReady: true,
    sessionsLoaded: true,
    prefs: DEFAULTS,
    onPrefs: noop,
    onFilm: noop,
    onOpen: noop,
    onShowHistory: noop,
    onShowSettings: noop,
    onShowProgress: noop,
    onShowExample: noop,
  }
  assert(html(createElement(Home, { ...base, sessions: [last] })).includes('Check a whole practice'), 'no way into sessions was offered')
  assert(!html(createElement(Home, { ...base, sessions: [] })).includes('Check a whole practice'), 'a new player was offered sessions before a serve')
  const withSession = html(createElement(Home, { ...base, sessions: [last], practiceSessions: [{ id: 'p1', createdAt: last.createdAt, updatedAt: last.createdAt, fileName: 'p.mp4', duration: 600, serveType: 'flat', handedness: 'right', mode: 'sample', found: [10, 20], lines: [], phase: 'done' } as never] }))
  assert(!withSession.includes('Check a whole practice'), 'a player with a session was still told how to make one')
})

check('Today is easier to get around: Upload at the top, plain numbers, one note, a labelled Film', () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const base = {
    offlineReady: true,
    sessionsLoaded: true,
    prefs: DEFAULTS,
    onPrefs: noop,
    onFilm: noop,
    onOpen: noop,
    onShowHistory: noop,
    onShowSettings: noop,
    onShowProgress: noop,
    onShowExample: noop,
    onUpload: noop,
  }
  const today = html(createElement(Home, { ...base, sessions: [last] }))
  assert(today.includes('aria-label="Upload a video"'), 'Today has no way to upload a clip')
  // Dismissed, the whole-practice tip stays gone.
  const seen = html(createElement(Home, { ...base, sessions: [last], prefs: { ...DEFAULTS, practiceTipSeenAt: 1 } }))
  assert(!seen.includes('Check a whole practice'), 'a dismissed tip came back')
  assert(today.includes('Got it'), 'the tip can’t be dismissed')
  // The one action between the two places says what it does.
  const bar = html(createElement(TabBar, { on: 'today', onTab: noop, onFilm: noop }))
  assert(bar.includes('>Film</span>'), 'the film button has no word under it')
  // A first visitor can find their way: how it works, at the top of the landing.
  const top = html(createElement(FirstRunTop, { onShowPage: noop }))
  assert(top.includes('href="#first-how"') && top.includes('Plans') && top.includes('Privacy'), 'the landing has no way around at the top')
})

check('the first run says the download with its size, only while it is needed (N3.7, lift)', () => {
  // The landing's line is its own chunk (WarmupNote, 2026-11-25), rendered here directly.
  const first = (ready?: boolean, warming?: OfflineWarmup) =>
    html(createElement(WarmupNote, { ready, warming, onGetReady: noop }))
  assert(/needs a one-time download of \d+\u00a0MB/.test(first(false)), 'the download wasn’t said with its size')
  assert(!first(true).includes('one-time download'), 'said a download already stored')
  assert(!first(undefined).includes('one-time download'), 'said a download before the cache answered')
  // The download is one tap from the landing, and the line follows it through.
  assert(first(false).includes('Download it now'), 'the landing doesn’t offer the download')
  const running = first(false, { stage: 'downloading', ratio: 0.4, loadedMb: 23, totalMb: 57 })
  assert(running.includes('Downloading the coach: 23 of 57\u00a0MB.') && !running.includes('Download it now'), 'the progress isn’t said, or the button stayed')
  assert(first(false, { stage: 'failed', stalled: true }).includes('Try again'), 'a stopped download has no way to retry')
  assert(first(true).includes('works with no signal'), 'a downloaded coach doesn’t say so')
  assert(!first(true).includes('Download it now'), 'a downloaded coach was offered again')
})

check('the history groups serves by trip, newest first, each with its typical score (N3.5)', () => {
  const base = stored(sampleAnalysis())
  const at = (id: string, day: number, hour: number, overall: number) =>
    ({ ...base, id, overall, createdAt: day * 86_400_000 + hour * 3_600_000 }) as Session
  const sessions = [at('a', 100, 9, 60), at('b', 100, 10, 70), at('c', 100, 11, 80), at('d', 103, 9, 75)]
  const out = html(createElement(HistoryList, { sessions, onOpen: noop, onDelete: noop }))
  assert((out.match(/history-trip"/g) ?? []).length === 2, 'serves three days apart were one trip')
  assert(out.includes('3 serves, typical score 70'), 'the trip of three didn’t lead with its median')
  assert(out.indexOf('1 serve') < out.indexOf('3 serves'), 'the older trip came first')
})

check('a glossary word in a coaching line is a tap away, once, wherever the line opts in (N3.4)', () => {
  const spans = termSpans('Hold the trophy. At the trophy, let the racket drop begin.')
  const terms = spans.filter((s) => 'id' in s)
  assert(terms.length === 2, `marked ${terms.length} words`)
  assert(spans.map((s) => s.text).join('') === 'Hold the trophy. At the trophy, let the racket drop begin.', 'the sentence changed')
  assert(termSpans('Stanced trophyish').every((s) => !('id' in s)), 'a word inside another word was marked')
  const on = html(createElement(TermCue, { text: '**Knees bent** at the trophy.' }))
  assert(on.includes('term-word') && on.includes('cue-key'), 'the term or the bold was lost')
  assert(!html(createElement(Cue, { text: 'At the trophy.' })).includes('term-word'), 'a line that didn’t opt in was marked')
})

check('a step passed draws the fault then and now; nothing is drawn without both halves (N3.3)', () => {
  // The example serve names its tossing arm; the rig's clean serve judges it clean.
  const then = { ...stored(sampleAnalysis(DEMO_DIALS.example)), id: 'serve-then-0', createdAt: 1_000 }
  const now = { ...stored(sampleAnalysis(CLEAN_SERVE)), id: 'serve-now-0', createdAt: 5_000 }
  const flaw = then.triage?.primary_flaw?.flaw
  assert(Boolean(flaw), 'the example serve named nothing, so this checks nothing')
  const pair = beforeAfter([then, now], flaw!, 2_000)
  assert(Boolean(pair), 'a named serve before and a clean one after drew no pair')
  assert(beforeAfter([then], flaw!, 2_000) === undefined, 'a pair was drawn with no serve after')
  if (!pair) return
  assert(pair.then.at === 1_000 && pair.now.at === 5_000, 'the halves were the wrong serves')
  const out = html(createElement(FixedPair, { then: pair.then, now: pair.now, title: 'That step, then and now' }))
  assert(out.includes('Then,') && out.includes('Now,') && (out.match(/<canvas/g) ?? []).length === 2, 'the pair didn’t draw both halves')
  assert(beforeAfter([then, now], flaw!, 10_000) === undefined, 'a pair was drawn with nothing since the change')
})

check('a step passed is a moment on Home, then and now, for a few days (Q10)', () => {
  const then = { ...stored(sampleAnalysis(DEMO_DIALS.example)), id: 'serve-then-0', createdAt: 1_000 }
  const now = { ...stored(sampleAnalysis(CLEAN_SERVE)), id: 'serve-now-0', createdAt: 5_000 }
  const later = { ...now, id: 'serve-later-0', createdAt: 9_000 }
  const flaw = then.triage?.primary_flaw?.flaw
  assert(Boolean(flaw), 'the example serve named nothing, so this checks nothing')
  if (!flaw) return
  // The evidence is what came before the move: a serve on the new step never stands in.
  const pair = stepPassPair([then, now, later], flaw, 6_000)
  assert(pair?.then.at === 1_000 && pair.now.at === 5_000, 'the pair wasn’t the serves that passed the step')
  assert(stepPassPair([then, now], flaw, 3_000) === undefined, 'a pair was drawn with no clean serve before the move')
  // Which step Home shows, and for how long.
  const day = 86_400_000
  const at = 100 * day
  assert(recentStepPass({ [flaw]: at - day }, { [flaw]: 2 }, at)?.rung === 2, 'a step passed yesterday wasn’t shown')
  assert(recentStepPass({ [flaw]: at - STEP_PASSED_DAYS * day }, { [flaw]: 2 }, at) === undefined, 'an old step stayed up')
  assert(recentStepPass({ [flaw]: at - day }, { [flaw]: 0 }, at) === undefined, 'the first rung was shown as a step passed')
  const two = recentStepPass({ toss_height: at - 2 * day, [flaw]: at - day }, { toss_height: 1, [flaw]: 1 }, at)
  assert(two?.flaw === flaw, 'the older of two passes was shown')
  // The card itself.
  const out = html(createElement(StepPassedCard, { sessions: [then, now], flaw, rung: 1, passedAt: 6_000 }))
  const ladder = progressionFor(flaw)!
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  assert(out.includes('Step passed') && out.includes(esc(ladder.steps[0].name)) && out.includes(esc(ladder.steps[1].name)), 'the card didn’t name both steps')
  assert(out.includes('That step, then and now'), 'the card didn’t draw the step')
  assert(html(createElement(StepPassedCard, { sessions: [then, now], flaw, rung: 0, passedAt: 6_000 })) === '', 'a card was drawn for the first rung')
})

check('only a move up is recorded as a step passed, and every ladder button says where it came from (Q10)', () => {
  const fs = fsForSource as { readFileSync: (p: string, e: 'utf8') => string }
  const app = fs.readFileSync('src/App.tsx', 'utf8')
  assert(/const passed = from !== undefined && step > from/.test(app), 'a step back could be recorded as a pass')
  assert(app.includes('...(passed ? { ladderPassedAt:'), 'a pass isn’t stored apart from a move')
  // The report's drilled step has its own file since E5.5.
  for (const f of ['src/screens/report/DrilledLine.tsx', 'src/screens/Glance.tsx', 'src/components/SessionDashboard.tsx']) {
    const calls = fs.readFileSync(f, 'utf8').match(/onLadderStep\([^)]*\)/g) ?? []
    assert(calls.length > 0, `${f} has no ladder button`)
    for (const c of calls) assert(c.split(',').length === 3, `${f}: ${c} doesn’t say which rung it leaves`)
  }
})

check('a basket\'s drill check leads the focus card, above the drill (N4.2)', () => {
  const base = sampleAnalysis()
  const flaw = causalPlan(base.triage, base.diagnosis)[0].flaw!
  const analysis = { ...base, drillCheck: { flaw, read: 6, clean: 5, need: progressionFor(flaw)!.pass, outcome: 'passed' as const } }
  const out = html(createElement(DrillCard, { item: causalPlan(base.triage, base.diagnosis)[0], racket: 'right', check: analysis.drillCheck, rung: 0, onLadderStep: noop }))
  const said = out.indexOf(PASSED_STEP)
  assert(said > 0, 'the passed check wasn’t said')
  assert(said < out.indexOf('class="drill-how"'), 'the check still follows the drill')
})

check('a first read says so, with the full read a tap away; a full read says nothing (M1.3)', () => {
  const first = html(createElement(Report, { analysis: { ...sampleAnalysis(), firstRead: true }, onBack: noop, onAnalyzeAnother: noop, onReadFully: noop }))
  assert(first.includes('A quick check.') && first.includes('Check it again in full'), 'a first read wasn’t said, or had no way to the full read')
  const full = html(createElement(Report, { analysis: sampleAnalysis(), onBack: noop, onAnalyzeAnother: noop, onReadFully: noop }))
  assert(!full.includes('A quick check.'), 'a full read was called a first read')
})

check('tagging is one short row above the fold, under the fix (N1.9, lift)', () => {
  const out = html(createElement(Report, { analysis: sampleAnalysis(), onBack: noop, onAnalyzeAnother: noop, onTagServe: noop, onTagOutcome: noop }))
  const tag = out.indexOf('What you said about this serve')
  assert(tag > 0, 'no tag row on a live report')
  assert(tag < out.indexOf('Everything I measured'), 'tagging is still inside the fold')
  assert(tag > out.indexOf('Work on this next'), 'tagging jumped above the fix')
})

check('the glance says the best set on each set chip (N3.2)', () => {
  const out = html(createElement(Glance, { analysis: sampleAnalysis(), onOpenReport: noop, onBack: noop, onTagOutcome: noop, onStartSet: noop, bestSets: { 1: 7 } }))
  assert(out.includes('best 7'), 'the first-serve chip didn’t carry its best')
  assert((out.match(/best \d/g) ?? []).length === 1, 'a best was shown for a serve number with no set')
})

/* ------------------------------------------- every stored shape, one at a time */

/**
 * The generalisation of the two checks above.
 *
 * A stored report outlives the code that wrote it. Fields get added, backups get
 * hand-edited, a newer build writes a key an older one has never seen, and a
 * half-written row survives a browser being killed mid-save. `normalise` is the
 * one gate between all of that and a render, and its contract is two-valued:
 * either it drops the row, or what it hands back can be drawn. Nothing in
 * between — a partially repaired row is a blank screen behind the ErrorBoundary,
 * which is the worst outcome available, because the player has lost the whole
 * app rather than one report.
 *
 * So this asserts the contract directly instead of enumerating the fields that
 * have bitten so far. Every key on a real report, and every key on the nested
 * shapes the screens reach through, is knocked out four ways in turn; whatever
 * survives `normalise` is rendered. It found the two defects this file opens
 * with by construction, and it is the part that will find the third.
 */
const KNOCKOUTS: { name: string; to: unknown }[] = [
  { name: 'absent', to: undefined },
  { name: 'null', to: null },
  { name: 'a number', to: 0 },
  { name: 'an empty array', to: [] },
]

/** The same row with one path replaced, without touching the original. */
function mutate(row: Record<string, unknown>, path: string[], to: unknown): unknown {
  if (path.length === 0) return to
  const [head, ...rest] = path
  const base = row[head]
  if (Array.isArray(base)) {
    const copy = [...base]
    copy[0] = mutate(copy[0] as Record<string, unknown>, rest, to)
    return { ...row, [head]: copy }
  }
  return { ...row, [head]: mutate((base ?? {}) as Record<string, unknown>, rest, to) }
}

/** Every path worth knocking out: the top level, plus what the screens index into. */
function pathsOf(row: Record<string, unknown>): string[][] {
  const nested = ['phases', 'fundamentals', 'consistency', 'triage', 'diagnosis', 'quality', 'focus']
  const out: string[][] = Object.keys(row).map((k) => [k])
  for (const key of nested) {
    const value = row[key]
    const inner = Array.isArray(value) ? value[0] : value
    if (inner && typeof inner === 'object') {
      out.push(...Object.keys(inner as object).map((k) => [key, k]))
    }
  }
  // One level deeper on the two the panel and the cards walk element by element.
  const metric = (row.fundamentals as { metrics?: unknown[] }[] | undefined)?.[0]?.metrics?.[0]
  if (metric && typeof metric === 'object') {
    out.push(...Object.keys(metric as object).map((k) => ['fundamentals', 'metrics', k]))
  }
  const spread = (row.consistency as { metrics?: unknown[] } | undefined)?.metrics?.[0]
  if (spread && typeof spread === 'object') {
    out.push(...Object.keys(spread as object).map((k) => ['consistency', 'metrics', k]))
  }
  const gap = (row.consistency as { gap?: object } | undefined)?.gap
  if (gap) out.push(...Object.keys(gap).map((k) => ['consistency', 'gap', k]))
  return out
}

heading('normalise either drops a stored row or hands back one that draws')

check('every field of a stored basket, knocked out four ways, still ends in a screen', () => {
  const { frames: _f, ...whole } = basket()
  void _f
  const row = { ...whole, id: 'serve-fuzz-0' } as unknown as Record<string, unknown>

  const paths = pathsOf(row)
  assert(paths.length > 30, `only ${paths.length} paths found — the walk isn’t reaching the shape`)

  const broken: string[] = []
  let drawn = 0
  let dropped = 0

  for (const path of paths) {
    for (const knockout of KNOCKOUTS) {
      const where = `${path.join('.')} = ${knockout.name}`
      let markup: string | undefined
      try {
        const s = normalise(mutate(row, path, knockout.to))
        if (!s) {
          dropped++
          continue
        }
        markup = html(
          createElement(Report, { analysis: s, onBack: noop, onAnalyzeAnother: noop }),
        )
      } catch (err) {
        broken.push(`${where} → ${(err as Error).message}`)
        continue
      }
      // Surviving `normalise` is a promise that the row is drawable, so an
      // empty render is a failure of the same contract by a quieter route.
      if (!markup || markup.length < 200) broken.push(`${where} → rendered almost nothing`)
      else drawn++
    }
  }

  assert(
    broken.length === 0,
    `${broken.length} of ${paths.length * KNOCKOUTS.length} mutations broke the render:\n      ` +
      broken.slice(0, 40).join('\n      ') +
      (broken.length > 40 ? `\n      …and ${broken.length - 8} more` : ''),
  )
  // A walk that dropped everything would pass the assertion above while
  // proving nothing, which is the failure mode of every fuzz test.
  assert(drawn > paths.length, `only ${drawn} mutations reached a render (${dropped} dropped)`)
})

report()
