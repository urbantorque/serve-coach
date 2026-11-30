/**
 * One name per fault, everywhere (Teach T3.3).
 *
 * The owner met the tossing arm as "Keep your tossing arm up" on Today, "Your
 * tossing arm comes down early" on the report, "Tossing arm timing" in the
 * comparison and "Toss and point" as the drill, and couldn't tell they were
 * one thing. The fault's own name is now the one title the report, the court
 * screen and Progress lead with, and Today's goal carries it under the goal
 * ("Because your tossing arm comes down early."). This holds the screens to
 * that one table, for the rig's planned fault.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { DEFAULTS } from '../../lib/storage/prefs'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { VERDICT_TABLES, becauseLine, causalPlan } from '../../lib/analysis/verdict'
import { GOAL_TITLE } from '../../lib/programme'
import type { FlawId } from '../../lib/analysis/flaws'
import { cueIssues } from '../../lib/analysis/voice'
import type { Analysis } from '../../lib/analysis/types'
import Home from '../../screens/Home'
import Report from '../../screens/Report'
import Glance from '../../screens/Glance'
import Progress from '../../screens/Progress'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
const stored = (a: Analysis, id: string, at: number): Session => {
  const { frames: _f, ...rest } = a
  void _f
  return { ...normalise({ ...rest, id })!, createdAt: at }
}

heading('The fault’s own name, on every screen that names it')

check('every fault with a goal has a because line in its own title, within the copy rules', () => {
  for (const flaw of Object.keys(GOAL_TITLE) as FlawId[]) {
    const title = VERDICT_TABLES.flaws[flaw]?.title
    if (!title) continue
    const line = becauseLine(flaw)!
    assert(line.toLowerCase().includes(title.toLowerCase()), `${flaw}: “${line}” isn’t its title`)
    assert(cueIssues(line).length === 0, `${flaw}: “${line}”: ${cueIssues(line).join(', ')}`)
  }
})

check('the report, the court screen, Today and Progress name the rig’s first fault in one set of words', () => {
  const rig = sampleAnalysis(DEMO_DIALS.example)
  const flaw = causalPlan(rig.triage, rig.diagnosis)[0].flaw!
  const title = VERDICT_TABLES.flaws[flaw].title
  note(`${flaw}: “${title}”, goal “${GOAL_TITLE[flaw]}”`)

  const page = words(renderToStaticMarkup(createElement(Report, { analysis: rig, onBack: noop, onAnalyzeAnother: noop })))
  assert(page.includes(title), 'the report doesn’t lead with the fault’s name')

  const glance = words(renderToStaticMarkup(createElement(Glance, { analysis: rig, onOpenReport: noop, onBack: noop, onRecordAnother: noop })))
  assert(glance.includes(title), 'the court screen calls it something else')

  const history = Array.from({ length: 4 }, (_, i) => stored(sampleAnalysis(DEMO_DIALS.example), `serve-names-${i}`, Date.now() - (4 - i) * 86_400_000))
  const today = words(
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
        sessions: history,
      }),
    ),
  )
  assert(today.includes(GOAL_TITLE[flaw]), 'Today’s goal isn’t the fault’s goal')
  assert(today.includes(becauseLine(flaw)!), 'Today’s goal doesn’t name the fault the report names')

  const progress = words(renderToStaticMarkup(createElement(Progress, { sessions: history, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop })))
  assert(progress.includes(title), 'Progress calls the fault something else')
})

report()
