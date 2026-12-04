/**
 * The laptop in two panes (Mirror Wave 4): the sheets and screens that sat in
 * a phone's column in the middle of a laptop, a third of its width, lay a
 * picture and its words side by side. Read off the sources and the laptop's
 * stylesheet, since a test renders neither a width nor a style.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { Sheet } from '../primitives'
import Glance from '../../screens/Glance'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string }
const read = (p: string) => fs.readFileSync(p, 'utf8')
const wide = read('src/styles/wide.css').replace(/\/\*[\s\S]*?\*\//g, '')
/** A selector's rule, alone or in a list of selectors sharing it. */
const has = (selector: string, decl: RegExp) => {
  const at = [`${selector} {`, `${selector},`].map((s) => wide.indexOf(s)).find((i) => i >= 0) ?? -1
  return at >= 0 && decl.test(wide.slice(at, wide.indexOf('}', at)))
}

heading('The laptop in two panes (Mirror Wave 4)')

check('the lesson and today’s session are wide sheets, each in two panes (M4.1)', () => {
  const out = renderToStaticMarkup(createElement(Sheet, { open: true, onClose: () => {}, title: 'x', wide: true, children: 'y' }))
  assert(out.includes('class="sheet sheet--wide"'), 'a wide sheet isn’t marked wide')
  assert(/<Sheet\s+wide\s+open=\{lesson !== undefined\}/.test(read('src/screens/Report.tsx')), 'the lesson isn’t a wide sheet')
  assert(/<Sheet wide open=\{sheet === 'session'\}/.test(read('src/screens/Home.tsx')), 'today’s session isn’t a wide sheet')
  assert(has('.sheet--wide', /max-width:\s*920px/), 'a wide sheet isn’t wider on a laptop')
  assert(has('.sheet--wide .drill-card > .fault-demo', /grid-column:\s*1/), 'the lesson’s pictures don’t hold the left pane')
  // A step the model plays takes it where the fault has no demo (Summit S2.3), so the pane isn’t left empty.
  assert(has('.sheet--wide .drill-card:not(:has(> .fault-demo)) > .step-motion', /grid-column:\s*1/), 'a step shown moving doesn’t take an empty left pane')
  assert(has('.sheet--wide .session-today > .session-blocks', /grid-column:\s*1/), 'the session’s rows don’t hold the left pane')
})

check('Settings flows into two columns on a laptop (M4.2)', () => {
  const out = renderToStaticMarkup(createElement(Sheet, { open: true, onClose: () => {}, title: 'x', columns: true, children: 'y' }))
  assert(out.includes('class="sheet sheet--wide sheet--columns"'), 'a columned sheet isn’t wide and columned')
  assert(/<Sheet columns open=\{sheet === 'settings'\}/.test(read('src/components/AppSheets.tsx')), 'Settings isn’t columned')
  assert(has('.sheet--columns .sheet-body', /columns:\s*2/) && has('.sheet--columns .sheet-body > *', /break-inside:\s*avoid/), 'Settings’ rows don’t flow into two columns whole')
})

check('the filming guide draws on the left and says its rules on the right (M4.3)', () => {
  assert(/<Sheet\s+wide\s+open=\{sheet === 'guide'\}/.test(read('src/components/AppSheets.tsx')), 'the guide isn’t a wide sheet')
  assert(has('.sheet--wide .guide > .guide-diagram', /grid-column:\s*1/) && has('.sheet--wide .guide > .guide-model', /grid-column:\s*1/), 'the drawing and the model serve aren’t in the left pane')
  assert(has('.sheet--wide .guide', /grid-template-rows:\s*auto 1fr/) && has('.sheet--wide .guide > .guide-list', /grid-row:\s*1 \/ span 2/), 'the model serve would sit a list’s height under the drawing')
})

check('a refusal’s drawn fix takes the laptop’s left pane; a phone keeps it with the words (M4.4)', () => {
  const live = sampleAnalysis()
  const refused = { ...live, triage: { ...live.triage, status: 'rejected', reason: 'body_not_visible' } } as typeof live
  const at = (wideScreen: boolean) => {
    const g = globalThis as { localStorage?: unknown; window?: unknown }
    const before = { storage: g.localStorage, window: g.window }
    g.localStorage = { getItem: () => JSON.stringify({ handsFree: false }), setItem: () => {}, removeItem: () => {} }
    g.window = { matchMedia: () => ({ matches: wideScreen }) }
    try {
      return renderToStaticMarkup(createElement(Glance, { analysis: refused, onOpenReport: () => {}, onBack: () => {} }))
    } finally {
      g.localStorage = before.storage
      g.window = before.window
    }
  }
  const laptop = at(true)
  assert(laptop.includes('glance-figure glance-figure--refusal') && !laptop.includes('glance-picture'), 'on a laptop the fix isn’t in the left pane, or is drawn twice')
  assert(laptop.indexOf('glance-figure--refusal') < laptop.indexOf('glance-body'), 'the left pane comes after the words')
  const phone = at(false)
  assert(phone.includes('glance-picture') && !phone.includes('glance-figure--refusal'), 'on a phone the fix left the words')
})

report()
