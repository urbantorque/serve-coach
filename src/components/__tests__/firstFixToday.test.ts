/**
 * Today carries the first serve's fix (Teach T1.8).
 *
 * Today's goal card is built from a named fault's ladder. A first serve whose
 * fix was a card row, the landing's own serve among them, left Today with a
 * score, "1 serve recorded" and no next step. This holds that Today now shows
 * that fix as the goal and its step as what's next on court; and that a
 * planned goal, a refused clip or a serve with nothing to fix never brings the
 * fallback card.
 *
 * Since Summit S2.7 a miss has its own ladder and a road of weeks, so the
 * landing's serve gets the goal card a fault gets, with today's session its
 * one way in, and the fallback is left for an older report that kept no miss.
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

check('one stored serve whose fix had no fault: its fix is the goal, with weeks, its step what’s next, one way in', () => {
  const text = today([landing()])
  note(text.slice(text.indexOf('Your goal'), text.indexOf('Your goal') + 160))
  // A goal says what to do, and the because line says the miss (Voice V1.2).
  assert(text.includes('Your goal') && text.includes('Bend the elbow') && text.includes('Because your arm stays straight in the racket drop.'), 'Today has no goal from the fix')
  assert(text.includes('Next on court') && text.includes('Swing from behind your back'), 'Today has no step from the fix')
  // Its own road (S2.7): weeks, and today's session the one way in.
  assert(text.includes('Start today’s session') && text.includes('weeks left'), 'the miss has no road of weeks')
  assert(!text.includes('See how to do it'), 'the fallback card doubled the goal')
})

check('an older report that kept no miss still gets the fallback, one way into its fix', () => {
  const old = { ...landing(), focus: { ...landing().focus, miss: undefined, row: undefined } }
  const text = today([old])
  assert(text.includes('Your goal') && text.includes('See how to do it'), 'an older report lost its way into the fix')
  assert(!text.includes('Start today’s session'), 'a road with no ladder under it')
})

check('after one serve Today says its score so far, never a typical score, and the serve is there to open (T3.4)', () => {
  const one = today([landing()])
  assert(one.includes('score so far') && !one.includes('typical score'), 'one serve called typical')
  // Under "Your last serves", whose card opens the report, as a fault's first serve is.
  assert(one.includes('Your last serves'), 'no way back to the report')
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
  const refusedToday = today([refused])
  assert(!refusedToday.includes('See how to do it') && !refusedToday.includes('Start today’s session'), 'a refused clip set a goal')
  const clean = { ...landing(), focus: { ...landing().focus, title: 'Keep serving like this', miss: undefined } }
  const cleanToday = today([clean])
  assert(!cleanToday.includes('See how to do it') && !cleanToday.includes('Start today’s session'), 'nothing to fix set a goal')
})

report()
