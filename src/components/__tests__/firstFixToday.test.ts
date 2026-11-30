/**
 * Today carries the first serve's fix (Teach T1.8).
 *
 * Today's goal card is built from a named fault's ladder. A first serve whose
 * fix was a card row, the landing's own serve among them, left Today with a
 * score, "1 serve recorded" and no next step. This holds that Today now shows
 * that fix as the goal and its step as what's next on court, with one action
 * that opens the report; and that a planned goal, a refused clip or a serve
 * with nothing to fix never brings it.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { DEFAULTS } from '../../lib/storage/prefs'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import type { Analysis } from '../../lib/analysis/types'
import Home from '../../screens/Home'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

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

const today = (sessions: Session[]) => renderToStaticMarkup(createElement(Home, { ...homeProps, sessions })).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const landing = (): Session => ({ ...normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!, createdAt: Date.now() - 3_600_000 })
const stored = (a: Analysis, id: string): Session => {
  const { frames: _f, ...rest } = a
  void _f
  return { ...normalise({ ...rest, id })!, createdAt: Date.now() - 3_600_000 }
}

heading('Today after a first serve')

check('one stored serve whose fix had no fault: its fix is the goal, its step what’s next, one way in', () => {
  const text = today([landing()])
  note(text.slice(text.indexOf('Your goal'), text.indexOf('Your goal') + 160))
  // A goal says what to do, and the because line says the miss (Voice V1.2).
  assert(text.includes('Your goal') && text.includes('Bend the elbow') && text.includes('Because your arm stays straight in the racket drop.'), 'Today has no goal from the fix')
  assert(text.includes('Next on court') && text.includes('Swing from behind your back'), 'Today has no step from the fix')
  assert(text.includes('See how to do it'), 'Today has no way into the fix')
})

check('after one serve Today says its score so far, never a typical score, and its card opens the report (T3.4)', () => {
  const one = today([landing()])
  assert(one.includes('score so far') && !one.includes('typical score'), 'one serve called typical')
  assert(one.includes('See how to do it'), 'no way back to the report')
  const several = today(Array.from({ length: 3 }, (_, i) => ({ ...landing(), id: `serve-landing-${i}`, createdAt: Date.now() - (i + 1) * 3_600_000 })))
  assert(several.includes('typical score'), 'three serves and still not typical')
})

check('a planned goal keeps its own card: the fallback never doubles it', () => {
  const text = today([stored(sampleAnalysis(DEMO_DIALS.example), 'serve-rig-0')])
  assert((text.match(/Your goal/g) ?? []).length === 1, 'two goal cards')
  assert(!text.includes('See how to do it'), 'the fallback showed over a planned goal')
})

check('a refused clip or a serve with nothing to fix brings no fallback', () => {
  const refused = { ...landing(), triage: { status: 'rejected', reason: 'too_few_frames' } } as unknown as Session
  assert(!today([refused]).includes('See how to do it'), 'a refused clip set a goal')
  const clean = { ...landing(), focus: { ...landing().focus, title: 'Keep serving like this', miss: undefined } }
  assert(!today([clean]).includes('See how to do it'), 'nothing to fix set a goal')
})

report()
