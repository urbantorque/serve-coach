/**
 * Your serve in six moments (Summit S2.6): the model held at each moment with
 * its caption, the player's fix marked on its own moment and its own part of
 * the serve, the parts in the order fixes go in with a reason each, and the
 * fold on the report and on Progress.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import SixMoments, { FIX_HERE } from '../SixMoments'
import Report from '../../screens/Report'
import Progress from '../../screens/Progress'
import { PHASE_COPY } from '../../lib/analysis/phases'
import { ARM_FIRST_AT, HIERARCHY, PART_WHY, hierarchyFor } from '../../lib/analysis/faultOrder'
import { PART_NAME } from '../../lib/graduation'
import { GLOSSARY } from '../../lib/glossary'
import { modelServe } from '../../lib/faultDemo'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { cueIssues } from '../../lib/analysis/voice'
import { machineIssues } from '../../lib/analysis/machineVoice'
import type { Analysis, PhaseId } from '../../lib/analysis/types'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
const count = (s: string, part: string) => s.split(part).length - 1
const stored = (a: Analysis, id: string, at: number): Session => {
  const { frames: _f, ...rest } = a
  void _f
  return { ...normalise({ ...rest, id })!, createdAt: at }
}
const MOMENTS = Object.keys(PHASE_COPY) as PhaseId[]
const items = (html: string, list: string) => html.split(`<ol class="${list}">`)[1].split('</ol>')[0].split('<li').slice(1)

heading('Your serve in six moments (Summit S2.6)')

check('the model is built for both hands, with all six moments on it', () => {
  for (const racket of ['right', 'left'] as const) {
    const serve = modelServe(racket)
    assert(serve !== undefined, `${racket}: no model serve`)
    assert(MOMENTS.every((id) => serve!.phases.some((p) => p.id === id)), `${racket}: a moment is missing`)
    assert(modelServe(racket) === serve, `${racket}: built again rather than kept`)
  }
})

check('six moments, in order, each with the model held at it and its caption', () => {
  const html = renderToStaticMarkup(createElement(SixMoments, { racket: 'right' }))
  const moments = items(html, 'six-list')
  assert(moments.length === 6, `${moments.length} moments`)
  MOMENTS.forEach((id, i) => {
    const text = words(moments[i])
    assert(text.includes(PHASE_COPY[id].label), `moment ${i + 1} isn’t ${PHASE_COPY[id].label}`)
    assert(text.includes(PHASE_COPY[id].caption), `${id}: its caption is missing`)
    assert(/aria-label="The model serve, paused at /.test(moments[i]), `${id}: the still isn’t labelled the model`)
  })
  assert(!html.includes('is-fix'), 'a fix marked with none given')
  assert(html.includes('class="term'), 'the serve isn’t a word to tap')
})

check('the fix is marked once, on its own moment and its own part of the serve', () => {
  const fix = { moment: 'drop' as const, flaw: 'shallow_drop' as const }
  const html = renderToStaticMarkup(createElement(SixMoments, { racket: 'left', fix }))
  const moments = items(html, 'six-list')
  const marked = moments.filter((m) => m.includes('is-fix'))
  assert(marked.length === 1 && marked[0] === moments[MOMENTS.indexOf('drop')], 'the fix isn’t on the racket drop alone')
  assert(count(html, FIX_HERE) === 2, 'the fix isn’t said once on its moment and once on its part')
  const parts = items(html, 'six-order').filter((p) => p.includes('is-fix'))
  assert(parts.length === 1 && words(parts[0]).includes('The racket drop'), 'the fix isn’t on its part of the serve')
})

check('the parts are in the order fixes go in, with the racket drop before the legs at club level', () => {
  const list = (tier?: number) =>
    items(renderToStaticMarkup(createElement(SixMoments, { racket: 'right', tier })), 'six-order').map((p) => words(p))
  for (const tier of [undefined, ARM_FIRST_AT, ARM_FIRST_AT + 1]) {
    const shown = list(tier)
    const order = hierarchyFor(tier)
    assert(shown.length === order.length, `tier ${tier}: ${shown.length} parts for ${order.length}`)
    order.forEach((g, i) => {
      assert(shown[i].toLowerCase().includes(PART_NAME[g.group].toLowerCase()), `tier ${tier}: part ${i + 1} isn’t ${g.group}`)
      assert(shown[i].includes(PART_WHY[g.group]), `tier ${tier}: ${g.group} has no reason`)
    })
  }
  const club = hierarchyFor(ARM_FIRST_AT).map((g) => g.group)
  assert(club.indexOf('drop') < club.indexOf('legs'), 'at club level the legs come before the racket drop')
  note(`order: ${HIERARCHY.map((g) => g.group).join(', ')}; at tier ${ARM_FIRST_AT} and below: ${club.join(', ')}`)
})

check('every part has a reason, and the reasons and the serve’s meaning are in the house voice', () => {
  const missing = HIERARCHY.filter((g) => !PART_WHY[g.group] || !PART_NAME[g.group])
  assert(missing.length === 0, `no reason or name: ${missing.map((g) => g.group).join(', ')}`)
  const serve = GLOSSARY.serve
  assert(serve?.meaning.startsWith('Six moments'), 'the glossary’s serve doesn’t give the six moments')
  for (const line of [...Object.values(PART_WHY), serve!.meaning]) {
    assert(cueIssues(line).length === 0, `“${line}”: ${cueIssues(line).join(', ')}`)
    assert(machineIssues(line).length === 0, `“${line}”: ${machineIssues(line).map((m) => m.words).join(', ')}`)
  }
})

check('the report and Progress each carry it folded', () => {
  const rig = sampleAnalysis(DEMO_DIALS.example)
  const page = renderToStaticMarkup(createElement(Report, { analysis: rig, onBack: noop, onAnalyzeAnother: noop }))
  assert(count(page, 'class="six-fold"') === 1, 'the report doesn’t fold it in once')
  assert(page.includes('Your serve in six moments'), 'the report’s fold has no name')
  const history = Array.from({ length: 3 }, (_, i) => stored(sampleAnalysis(DEMO_DIALS.example), `six-${i}`, Date.now() - (3 - i) * 86_400_000))
  const progress = renderToStaticMarkup(createElement(Progress, { sessions: history, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
  assert(count(progress, 'class="six-fold"') === 1, 'Progress doesn’t fold it in once')
})

report()
