/**
 * A drill step's setup, drawn (Summit S2.1): every setup draws inside its
 * frame, and the lesson, the drill full screen and the session sheet draw it.
 * The guided set's is in `courtScreen.test.ts`.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import SetupCourt from '../SetupCourt'
import { CourtCard } from '../CourtCard'
import { SessionBody } from '../ProgrammeSheets'
import DrillCard from '../../screens/report/DrillCard'
import { setupNames, setupOf } from '../../lib/analysis/stepSetup'
import { progressionFor } from '../../lib/analysis/progressions'
import { causalPlan } from '../../lib/analysis/verdict'
import { programmeFor } from '../../lib/programme'
import { normalise, type Session } from '../../lib/storage/db'
import { DEFAULTS } from '../../lib/storage/prefs'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import type { Analysis } from '../../lib/analysis/types'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const html = (node: Parameters<typeof renderToStaticMarkup>[0]): string => renderToStaticMarkup(node)
const setups = (out: string) => out.split('<figure class="setup').length - 1

function stored(a: Analysis): Session {
  const { frames: _f, ...rest } = a
  void _f
  return normalise({ ...rest, id: `serve-${a.overall}-0` })!
}

heading('Every step’s setup, drawn (Summit S2.1)')

check('every setup draws inside its frame, says itself to a screen reader, and says a good one under it', () => {
  for (const name of setupNames()) {
    const out = html(createElement(SetupCourt, { name }))
    const frame = out.match(/<svg class="guide-diagram" viewBox="0 0 320 (\d+)" role="img" aria-label="Seen from above: [^"]+\."/)
    assert(frame !== null, `${name}: no picture, or no words for it`)
    const tall = Number(frame![1])
    assert(out.includes(setupOf(name)!.good.replace(/"/g, '&quot;')), `${name}: what a good one looks like isn’t under the picture`)
    for (const [, attr, v] of out.matchAll(/ (x|cx|y|cy)="(-?[\d.]+)"/g)) {
      const n = Number(v)
      const max = attr.endsWith('x') ? 320 : tall
      assert(n >= 0 && n <= max, `${name}: ${attr}=${n} is outside the picture`)
    }
  }
  note(`${setupNames().length} setups drawn`)
})

check('a drill that is no ladder’s step draws nothing, and a renamed one is found by its new name', () => {
  assert(html(createElement(SetupCourt, { name: 'Not a step' })) === '', 'a drill with no setup drew an empty picture')
  assert(html(createElement(SetupCourt, { name: 'Racket on the court' })).includes('onto the strings'), 'an old name found no setup')
})

check('the lesson draws its step’s setup, under how to do it', () => {
  const analysis = sampleAnalysis(DEMO_DIALS.injury)
  const plan = causalPlan(analysis.triage, analysis.diagnosis)
  const ladder = progressionFor(plan[0].flaw!, plan[0].axis)!
  const rung = ladder.steps.findIndex((s) => s.name === plan[0].drill.name)
  const lesson = html(createElement(DrillCard, { item: plan[0], racket: 'right', rung, onLadderStep: noop }))
  assert(setups(lesson) === 1, `the lesson drew ${setups(lesson)} setups`)
  assert(lesson.indexOf('class="drill-how"') < lesson.indexOf('<figure class="setup'), 'the setup comes before how to do it')
  assert(lesson.includes(setupOf(ladder.steps[rung].name)!.good), 'the lesson drew another step’s setup')
})

check('the drill full screen draws it', () => {
  const step = progressionFor('toss_drift')!.steps[1]
  const out = html(createElement(CourtCard, { item: { drill: step, flaw: 'toss_drift', check: 'Move up when…' }, onClose: noop }))
  assert(setups(out) === 1 && out.includes('onto the strings'), 'the drill full screen drew no setup')
})

check('the session sheet draws one under each drill row', () => {
  const last = stored(sampleAnalysis(DEMO_DIALS.injury))
  const programme = programmeFor([last, { ...last, id: 'serve-older-0', createdAt: last.createdAt - 2 * 86_400_000 }], DEFAULTS)!
  const out = html(createElement(SessionBody, { programme, onFilmCheck: noop }))
  const rows = out.split('session-block--drill').length - 1
  assert(rows >= 1 && setups(out) === rows, `${rows} drill rows, ${setups(out)} setups`)
})

report()
