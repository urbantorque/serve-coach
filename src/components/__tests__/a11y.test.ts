/**
 * Every control named (M4.3), on every screen (Summit S1.8).
 *
 * Each screen is rendered in the states a player meets: a new player's home and
 * a returning one's, a serve being read, a live report, a refused one, the
 * example, the glance on its own and on court, an empty and a full progress, a
 * practice set at each stage, and the crash and no-signal screens. Every
 * button, link and input in it has to carry a name a screen reader can say: its
 * own text, an aria-label, or a label. Each has one heading, which takes focus
 * as the screen arrives (`screenFocus.ts`). The info pages can't render here
 * (they read the build's base address), so their source is read instead.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { DEFAULTS } from '../../lib/storage/prefs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Home from '../../screens/Home'
import Report from '../../screens/Report'
import Refused from '../../screens/report/Refused'
import Glance from '../../screens/Glance'
import Progress from '../../screens/Progress'
import Analyzing from '../../screens/Analyzing'
import PracticeScreen from '../../screens/Session'
import { CrashScreen, OfflineScreen } from '../ErrorBoundary'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { normalise, type Session } from '../../lib/storage/db'
import { refusalFor } from '../../lib/analysis/verdict'
import { lineOf } from '../../lib/session/line'
import type { PracticeSession, SessionStage } from '../../lib/session/session'
import { focusHeading, KEEPS_FOCUS } from '../../lib/screenFocus'
import type { Analysis } from '../../lib/analysis/types'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string; readdirSync: (p: string, o: { recursive: boolean }) => string[] }
const src = (f: string) => fs.readFileSync(`src/${f}`, 'utf8')

const noop = () => {}
const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(el)
const stored = (a: Analysis, id: string, at: number): Session => {
  const { frames: _f, ...rest } = a
  void _f
  return { ...normalise({ ...rest, id })!, createdAt: at }
}

/** Every control in the markup with no name a screen reader could say. */
function unnamed(markup: string): string[] {
  const out: string[] = []
  for (const m of markup.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const [, tag, attrs, inner] = m
    const text = inner.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').trim()
    if (!text && !/aria-label="[^"]+"/.test(attrs) && !/aria-labelledby="[^"]+"/.test(attrs)) out.push(`<${tag}${attrs.slice(0, 80)}>`)
  }
  for (const m of markup.matchAll(/<input\b([^>]*)>/g)) {
    const attrs = m[1]
    if (/type="hidden"|\bhidden=""/.test(attrs)) continue
    if (!/aria-label="[^"]+"/.test(attrs) && !/id="([^"]+)"/.test(attrs)) out.push(`<input${attrs.slice(0, 80)}>`)
  }
  return out
}

const homeProps = {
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
  onRecorded: noop,
  onCheckDrill: noop,
}
const history = Array.from({ length: 6 }, (_, i) => stored(sampleAnalysis(DEMO_DIALS.injury), `serve-a11y-${i}`, Date.now() - (5 - i) * 3 * 86_400_000))

const live = sampleAnalysis()
const refused = { ...live, triage: { ...live.triage, status: 'rejected', reason: 'too_blurry' } } as Analysis
const glance = (analysis: Analysis) =>
  html(createElement(Glance, { analysis, onOpenReport: noop, onBack: noop, onTagServe: noop, onTagOutcome: noop, onStartSet: noop, onRecordAnother: noop }))

/** The glance as it is on court: hands-free is on in the saved settings. */
function onCourt(): string {
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: true }), setItem: noop, removeItem: noop }
  g.window = { matchMedia: () => ({ matches: false }) }
  try {
    return glance(live)
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
}

const found = [6, 18, 30, 42, 54, 66]
const practice: PracticeSession = {
  id: 'practice-a11y',
  createdAt: Date.UTC(2026, 9, 9),
  updatedAt: Date.UTC(2026, 9, 9),
  fileName: 'Tuesday basket.mov',
  duration: 80,
  serveType: 'flat',
  handedness: 'right',
  mode: 'every',
  found,
  chosen: found.map((_, i) => i),
  lines: found.map((t, i) => lineOf(sampleAnalysis({ seed: 9200 + i }), i + 1, t)),
  phase: 'done',
  scoringVersion: 5,
}
const practiceAt = (stage: SessionStage, over: Partial<PracticeSession> = {}) =>
  html(createElement(PracticeScreen, { session: { ...practice, ...over }, stage, canRead: true, onStart: noop, onStop: noop, onPickAgain: noop, onLeave: noop }))
const reading = { phase: 'reading' as const, lines: practice.lines.slice(0, 3) }

const SCREENS: [string, string][] = [
  ['home, new player', html(createElement(Home, { ...homeProps, sessions: [] }))],
  ['home, returning', html(createElement(Home, { ...homeProps, sessions: history }))],
  ['reading a serve', html(createElement(Analyzing, { progress: { step: 'tracking', ratio: 0.4 }, fileName: 'serve.mp4', onCancel: noop }))],
  ['report, live', html(createElement(Report, { analysis: live, onBack: noop, onAnalyzeAnother: noop, onTagServe: noop, onTagOutcome: noop, onLadderStep: noop, onGlance: noop }))],
  ['report, example', html(createElement(Report, { analysis: sampleAnalysis(DEMO_DIALS.example), example: true, onBack: noop, onAnalyzeAnother: noop }))],
  ['report, refused', html(createElement(Refused, { refusal: refusalFor(refused.triage)!, topbar: null, onOverride: noop, onFilmAgain: noop }))],
  ['glance', glance(live)],
  ['glance, refused', glance(refused)],
  ['glance, on court', onCourt()],
  ['progress', html(createElement(Progress, { sessions: history, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))],
  ['progress, empty', html(createElement(Progress, { sessions: [], onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))],
  ['practice, planning', practiceAt({ state: 'planning', timed: true, perSampleMs: 120 }, { found: undefined, chosen: undefined, lines: [], phase: 'locating' })],
  ['practice, reading', practiceAt({ state: 'running', ratio: 0.5, detail: 'Reading serve 4 of 6' }, reading)],
  ['practice, paused', practiceAt({ state: 'paused', reason: 'hidden', perSampleMs: 120 }, reading)],
  ['practice, done', practiceAt({ state: 'done' })],
  [
    'crash',
    html(createElement(CrashScreen, { message: 'x', backup: 'idle', confirming: false, clearing: false, onReload: noop, onBackup: noop, onClear: noop, onConfirmClear: noop, onKeep: noop })),
  ],
  ['no signal', html(createElement(OfflineScreen, { online: false, onRetry: noop, onToday: noop }))],
]

heading('Every control named')

check('every button, link and input on every screen has a name to say', () => {
  const bad: string[] = []
  let controls = 0
  for (const [name, markup] of SCREENS) {
    controls += (markup.match(/<(button|a|input)\b/g) ?? []).length
    for (const u of unnamed(markup)) bad.push(`${name}: ${u}`)
  }
  note(`${controls} controls across ${SCREENS.length} screens`)
  assert(controls > 40, 'the screens rendered too few controls to mean anything')
  assert(bad.length === 0, `unnamed controls:\n    ${bad.join('\n    ')}`)
})

check('focus follows reading order: nothing jumps the queue with a positive tabindex', () => {
  for (const [name, markup] of SCREENS) {
    const jumps = [...markup.matchAll(/tabindex="([1-9]\d*)"/gi)].map((m) => m[0])
    assert(jumps.length === 0, `${name}: ${jumps.join(', ')}`)
  }
})

check('a toggle says whether it is on', () => {
  for (const [name, markup] of SCREENS) {
    for (const m of markup.matchAll(/<button\b([^>]*class="[^"]*(?:serve-chip|seg-item|chip--toggle)[^"]*"[^>]*)>/g)) {
      assert(/aria-pressed="(true|false)"/.test(m[1]), `${name}: a toggle without aria-pressed: ${m[1].slice(0, 80)}`)
    }
  }
})

heading('Focus lands on each screen’s heading (S1.8)')

check('every screen has one heading for focus to land on, the info pages and the app’s own error included', () => {
  for (const [name, markup] of SCREENS) {
    const h1 = (markup.match(/<h1\b/g) ?? []).length
    assert(h1 === 1, `${name} has ${h1} headings`)
  }
  // Every file that draws a screen draws a heading with it, those that can't render here included.
  const files = fs.readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.tsx') && !f.includes('__tests__'))
  let screens = 0
  for (const f of files) {
    const code = src(f.replace(/\\/g, '/'))
    const roots = (code.match(/className=(?:"|\{`)screen[ "`]/g) ?? []).length
    screens += roots
    if (roots) assert((code.match(/<h1\b/g) ?? []).length >= roots, `${f} draws ${roots} screens and fewer headings`)
  }
  note(`${SCREENS.length} screens rendered, ${screens} screen roots in the source`)
  assert(screens >= 15, `only ${screens} screen roots found`)
})

check('a screen’s heading takes focus as it arrives; a sheet, a field or a control on the same screen keeps it', () => {
  const made = () => {
    const h1 = {
      attrs: {} as Record<string, string>,
      focused: undefined as FocusOptions | undefined,
      hasAttribute(n: string) {
        return n in this.attrs
      },
      setAttribute(n: string, v: string) {
        this.attrs[n] = v
      },
      focus(o?: FocusOptions) {
        this.focused = o ?? {}
      },
    }
    const inside = { closest: () => null }
    return { h1, inside, screen: { querySelector: (s: string) => (s === 'h1' ? h1 : null), contains: (o: unknown) => o === inside } }
  }
  const body = {}
  const tab = { closest: () => null }
  const sheet = { closest: (s: string) => (s === KEEPS_FOCUS ? {} : null) }

  // The pressed button went with the old screen: focus fell to the page.
  const fell = made()
  assert(focusHeading(fell.screen, { activeElement: body, body }), 'focus left on the page wasn’t handed to the heading')
  assert(fell.h1.attrs.tabindex === '-1' && fell.h1.focused?.preventScroll === true, 'the heading was made a Tab stop, or focusing it scrolled')
  // A tab in the bar stays on the page, but the screen it opened is where the player is.
  const tabbed = made()
  assert(focusHeading(tabbed.screen, { activeElement: tab, body }) && !!tabbed.h1.focused, 'a tab bar press left focus on the tab')
  // A sheet over the screen, a field being typed in, or a control already on the new screen keeps it.
  for (const [what, active] of [
    ['a sheet or a field', sheet],
    ['a control on the screen', made().inside],
  ] as const) {
    const kept = made()
    const own = what === 'a control on the screen' ? kept.inside : active
    assert(!focusHeading(kept.screen, { activeElement: own, body }) && !kept.h1.focused, `${what} lost its focus`)
  }
  assert(KEEPS_FOCUS.includes('[role="dialog"]') && KEEPS_FOCUS.includes('input'), 'a sheet or a field no longer keeps its focus')
  // Installed once, for the whole app, and the heading draws no ring: it is not a control.
  assert(/watchScreens\(root\)/.test(src('main.tsx')), 'nothing watches for a new screen')
  assert(/h1\[tabindex='-1'\]:focus \{\s*outline: none;/.test(src('styles/tokens.css')), 'a focused heading draws a control’s ring')
})

report()
