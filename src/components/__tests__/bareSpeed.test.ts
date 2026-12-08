/**
 * Every speed says "about" (Summit S4.1), on every screen that shows one.
 *
 * The tour has looked for a bare speed on the screens it shoots since S1.4,
 * but the tour is not the gate, and the copy inventory can't see a unit: a
 * speed is a number the screens put beside one. So this renders each screen
 * that can show a speed, on a history whose serves all carry one, and applies
 * the tour's own rule to the words and to every aria-label: a figure in mph or
 * km/h with no "about", "likely", "between" or range just before it is bare.
 *
 * And the line S4.1 adds, said where it is true: a climb too gentle for any two
 * neighbouring sessions to clear each other says "Faster since you started"
 * once the first and the latest do, and a flat run stays silent.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { DEFAULTS } from '../../lib/storage/prefs'
import Home from '../../screens/Home'
import Report from '../../screens/Report'
import Glance from '../../screens/Glance'
import Progress from '../../screens/Progress'
import PracticeScreen from '../../screens/Session'
import ThenNow from '../ThenNow'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { normalise, type Session } from '../../lib/storage/db'
import { lineOf } from '../../lib/session/line'
import type { PracticeSession } from '../../lib/session/session'
import { fastestServe, speedSinceStart } from '../../lib/speedTrend'
import { aboutSpeed, fastestLine, serveNumberSpeedLine, sessionSpeedLine, sinceStartLine, speedTrendLine } from '../../lib/speedCopy'
import { summarise } from '../../lib/speedTrend'
import type { Analysis } from '../../lib/analysis/types'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const DAY = 86_400_000
const T0 = new Date(2026, 9, 10, 10).getTime()

/** The tour's rule (scripts/tour.mjs): a speed with no "about" or range just before it. */
function bare(text: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(/(\d{2,3})\s*(mph|km\/h)/g)) {
    const before = text.slice(Math.max(0, m.index - 24), m.index)
    if (!/about|likely|between|\bto\s*$|–\s*$/i.test(before)) out.push(text.slice(Math.max(0, m.index - 16), m.index + m[0].length).replace(/\s+/g, ' ').trim())
  }
  return out
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, '’')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')

/** What a reader sees, block by block, and what a screen reader says for each labelled thing. */
function said(markup: string): string[] {
  const words = decode(markup.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
  const labels = [...markup.matchAll(/aria-label="([^"]*)"/g)].map((m) => decode(m[1]))
  return [words, ...labels]
}

/** A stored serve with this speed, in metres a second, ±6%. */
function served(id: string, at: number, ms: number): Session {
  const { frames: _f, ...rest } = sampleAnalysis(DEMO_DIALS.injury)
  void _f
  const s = { ...normalise({ ...rest, id })!, createdAt: at }
  return { ...s, speed: { speed: { ms, low: ms * 0.94, high: ms * 1.06, samples: 6, span: 0.08, depthAngle: 4 } } } as Session
}

/** Trips of three serves an hour apart, a fortnight between trips, at these speeds. */
const history = (speeds: number[]) => speeds.flatMap((ms, t) => [0, 1, 2].map((k) => served(`t${t}-${k}`, T0 + t * 14 * DAY + k * 3_600_000, ms + k * 0.1)))
// Each trip 1.6 m/s up: neighbours overlap at ±6%, the first and the latest don't.
const climbing = history([33, 34.6, 36.2, 37.8, 39.4])
const flat = history([36, 36.4, 35.8, 36.3, 36])

const progress = (sessions: Session[]) => renderToStaticMarkup(createElement(Progress, { sessions, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
const home = (sessions: Session[]) =>
  renderToStaticMarkup(
    createElement(Home, {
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
      onCheckDrill: noop,
      sessions,
    }),
  )
const live = sampleAnalysis()
const found = [6, 18, 30, 42, 54, 66]
const practice: PracticeSession = {
  id: 'practice-speed',
  createdAt: T0,
  updatedAt: T0,
  fileName: 'Tuesday basket.mov',
  duration: 80,
  serveType: 'flat',
  handedness: 'right',
  mode: 'every',
  found,
  chosen: found.map((_, i) => i),
  lines: found.map((t, i) => lineOf(sampleAnalysis({ seed: 9300 + i }) as Analysis, i + 1, t)),
  phase: 'done',
  scoringVersion: 5,
}

heading('Every speed says “about” (S4.1)')

check('the rule catches a bare speed and passes a hedged one', () => {
  assert(bare('Fastest serve: 130 km/h.').length === 1, 'a bare speed went unseen')
  assert(bare('Fastest serve: about 130 km/h, likely 122 to 139.').length === 0, 'a hedged speed was called bare')
  assert(bare('Likely 122 to 139 mph.').length === 0, 'a range was called bare')
})

const SCREENS: [string, string][] = [
  ['Today, a climbing history', home(climbing)],
  ['the report', renderToStaticMarkup(createElement(Report, { analysis: live, onBack: noop, onAnalyzeAnother: noop, onTagServe: noop, onTagOutcome: noop, onLadderStep: noop, onGlance: noop }))],
  ['the example report', renderToStaticMarkup(createElement(Report, { analysis: sampleAnalysis(DEMO_DIALS.example), example: true, onBack: noop, onAnalyzeAnother: noop }))],
  ['the court screen', renderToStaticMarkup(createElement(Glance, { analysis: live, onOpenReport: noop, onBack: noop, onTagServe: noop, onTagOutcome: noop, onStartSet: noop, onRecordAnother: noop }))],
  ['Progress, climbing', progress(climbing)],
  ['Progress, flat', progress(flat)],
  ['a practice set, done', renderToStaticMarkup(createElement(PracticeScreen, { session: practice, stage: { state: 'done' }, canRead: true, onStart: noop, onStop: noop, onPickAgain: noop, onLeave: noop }))],
]

check('no screen shows a speed without “about” or its range', () => {
  let speeds = 0
  const found: string[] = []
  for (const [name, markup] of SCREENS) {
    for (const text of said(markup)) {
      speeds += [...text.matchAll(/(\d{2,3})\s*(mph|km\/h)/g)].length
      for (const b of bare(text)) found.push(`${name}: “${b}”`)
    }
  }
  note(`${SCREENS.length} screens, ${speeds} speeds said, ${found.length} bare`)
  assert(speeds >= SCREENS.length, `only ${speeds} speeds were said: the screens lost their readings, so the check proves nothing`)
  assert(found.length === 0, `bare speeds:\n    ${found.join('\n    ')}`)
})

check('every line that says a speed says it with “about”', () => {
  const r = { ms: 36.1, low: 34, high: 38.4 }
  const lines = [
    aboutSpeed(r, 'mph'),
    fastestLine({ ...r, isNew: true }, 'kmh'),
    speedTrendLine({ direction: 'faster', now: r, then: { ms: 30, low: 28, high: 32 } }, 'mph'),
    sinceStartLine({ direction: 'faster', now: r, then: { ms: 30, low: 28, high: 32 } }, 'kmh'),
    sinceStartLine({ direction: 'slower', now: { ms: 30, low: 28, high: 32 }, then: r }, 'mph'),
    serveNumberSpeedLine({ first: r, second: { ms: 30, low: 28, high: 32 } }, 'mph'),
    sessionSpeedLine({ read: 6, fastest: r, typical: { ms: 33, low: 31, high: 35 } }, 'kmh'),
  ]
  const found = lines.flatMap(bare)
  assert(found.length === 0, `bare: ${found.join('; ')}`)
})

heading('Faster since you started (S4.1)')

check('a gentle climb says it once the first and the latest are apart, where last time alone never could', () => {
  const t = speedSinceStart(climbing, [])
  assert(t?.direction === 'faster', `the climb said ${t?.direction}`)
  const page = said(progress(climbing))[0]
  assert(page.includes('Faster since you started: about'), 'Progress never said the climb')
  assert(!page.includes('than your last time on court'), 'a last-time change was claimed between neighbours that overlap')
})

check('a flat run stays silent, on the speed block and under the two bodies', () => {
  assert(speedSinceStart(flat, []) === undefined, 'a flat run was called a change')
  const page = said(progress(flat))[0]
  assert(!/since you started: about|than when you started: about|than your last time on court/.test(page), 'a flat run said a speed moved')
})

check('two sessions say it once, not as both the start and last time', () => {
  const two = history([33, 39])
  const page = said(progress(two))[0]
  assert(page.includes('Faster since you started'), 'two sessions clear of each other said nothing')
  assert(!page.includes('than your last time on court'), 'the same two sessions were said twice')
})

check('the line under the two bodies is the since-start one, when it is said', () => {
  const t = speedSinceStart(climbing, [])!
  const out = renderToStaticMarkup(createElement(ThenNow, { then: climbing[0], now: climbing.at(-1)!, since: { first: true, gone: [], speed: sinceStartLine(t, 'mph') } }))
  assert(out.includes('Since you started') && out.includes('Faster since you started: about'), 'the head and its speed line disagree')
})

check('the trips it compares are the ones the chart draws', () => {
  const first = summarise(climbing.slice(0, 3))!
  const latest = summarise(climbing.slice(-3))!
  const t = speedSinceStart(climbing, [])!
  assert(t.then.ms === first.ms && t.now.ms === latest.ms, 'the comparison is not the first trip against the latest')
  assert(fastestServe(climbing) !== undefined, 'the climbing history has no fastest serve')
})

report()
