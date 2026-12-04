/**
 * A first-time player knows where they are on the report (Teach T3.5, T3.6).
 *
 * A first report carries a key to the page, at most three lines and gone once
 * the player says they have it, or from their second report. And each section
 * of the report is headed by the question it answers, in the order a player
 * asks them: what to work on, how to do it, how mine compares, and everything
 * else.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { normalise, type Session } from '../../lib/storage/db'
import { cueIssues } from '../../lib/analysis/voice'
import Report from '../../screens/Report'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}
const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

/** The report's markup with this much stored in the player's preferences, on a phone or a laptop. */
function markup(props: { firstServe?: boolean; example?: boolean }, prefs: Record<string, unknown> = {}, laptop = false): string {
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify(prefs), setItem: noop, removeItem: noop }
  if (laptop) g.window = { matchMedia: () => ({ matches: true }) }
  try {
    return renderToStaticMarkup(createElement(Report, { analysis: landing(), kept: laptop ? { url: 'blob:kept' } : undefined, onBack: noop, onAnalyzeAnother: noop, ...props }))
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
}
const page = (props: { firstServe?: boolean; example?: boolean }, prefs: Record<string, unknown> = {}) => words(markup(props, prefs))

/** The key's own words, between its lead and its button. */
const keyOf = (text: string) => {
  const at = text.indexOf('How to read this:')
  return at < 0 ? undefined : text.slice(at + 'How to read this:'.length, text.indexOf('Got it', at)).trim()
}

heading('A key to the first report (T3.5)')

check('on a phone the picture says whose serve it is and each part is labelled, so the first screen needs no key (Summit S1.1)', () => {
  const text = page({ firstServe: true })
  assert(!text.includes('How to read this:'), 'a phone’s first report still has a key above the fix')
  assert(text.includes('Your serve, paused at the'), 'the picture doesn’t say it is the player’s own serve')
  let at = 0
  for (const label of ['Work on this next', 'The feel', 'What to do now', 'How you’ll know']) {
    const next = text.indexOf(label, at)
    assert(next >= 0, `no “${label}” over its part, in order`)
    at = next
  }
})

check('the laptop’s key says how to read it in two sentences, and is gone from the second report, once put away, and from the sample', () => {
  const laptop = (props: { firstServe?: boolean; example?: boolean }, prefs: Record<string, unknown> = {}) => words(markup(props, prefs, true))
  const key = keyOf(laptop({ firstServe: true }))
  assert(key !== undefined, 'a laptop’s first report has no key')
  const sentences = key!.split(/(?<=\.)\s+/).filter(Boolean)
  assert(sentences.length <= 3, `${sentences.length} sentences`)
  for (const s of sentences) assert(cueIssues(s).length === 0, `“${s}”: ${cueIssues(s).join(', ')}`)
  assert(laptop({ firstServe: true }).includes('Got it'), 'the key can’t be put away')
  assert(!laptop({ firstServe: false }).includes('How to read this:'), 'a second report has the key')
  assert(!laptop({ firstServe: true }, { reportKeySeenAt: 1 }).includes('How to read this:'), 'the key came back after “Got it”')
  assert(!laptop({ firstServe: true, example: true }).includes('How to read this:'), 'the sample has the key')
})

check('on a laptop the key names the two panes and leads the left one, so the fix’s action stays up (T3.5, T3.7)', () => {
  const html = markup({ firstServe: true }, {}, true)
  const key = keyOf(words(html))
  assert(key !== undefined, 'a laptop’s first report has no key')
  note(key!)
  assert(key!.includes('On the left') && key!.includes('On the right'), 'the laptop key describes the phone’s picture')
  for (const s of key!.split(/(?<=\.)\s+/)) assert(cueIssues(s).length === 0, `“${s}”: ${cueIssues(s).join(', ')}`)
  const pane = html.indexOf('class="report-pictures"')
  assert(pane >= 0 && html.indexOf('report-key') > pane && html.indexOf('report-key') < html.indexOf('id="watch-title"'), 'the key isn’t at the head of the left pane')
  assert((html.match(/report-key/g) ?? []).length === 1, 'the key shows twice')
})

heading('The laptop report uses its width (T3.7)')

check('on a laptop the left pane holds the pictures, the clip and then its moment beside a good serve; a phone keeps the comparison under the fix', () => {
  const laptop = markup({}, {}, true)
  const pane = laptop.indexOf('class="report-pictures"')
  assert(pane >= 0, 'a laptop report has no pane of pictures')
  assert(laptop.indexOf('id="watch-title"') > pane && laptop.indexOf('class="side"') > laptop.indexOf('id="watch-title"'), 'the comparison isn’t under the clip in the left pane')
  assert(laptop.indexOf('Work on this next') < pane, 'the fix moved into the left pane')
  const phone = markup({})
  assert(!phone.includes('report-pictures') && phone.indexOf('class="side"') > phone.indexOf('What to do now'), 'a phone lost the comparison under the fix')

  const css = (fs.readFileSync('src/styles/wide.css', 'utf8') as string).replace(/\/\*[\s\S]*?\*\//g, '')
  const rule = (selector: string) => {
    const at = css.indexOf(`${selector} {`)
    return at < 0 ? '' : css.slice(at, css.indexOf('}', at))
  }
  assert(/grid-column:\s*1/.test(rule('.report > .report-pictures')), 'the pictures don’t take the left pane')
  assert(!/sticky/.test(rule('.report > .report-pictures')), 'a pane taller than the window is held in view, its foot out of reach')
  assert(/sticky/.test(rule('.report > .report-pictures:not(:has(> .side))')), 'a short pane of pictures no longer stays in view')
})

heading('Headings that answer a player’s questions (T3.6)')

check('the report’s sections are headed by the questions, in the order a player asks them', () => {
  const text = page({})
  const asked = [
    ['what to work on', 'Work on this next'],
    ['how to do it', 'What to do now'],
    ['how mine compares', 'next to a good serve'],
    ['everything else', 'Everything I measured'],
  ] as const
  let last = -1
  for (const [question, heading] of asked) {
    const at = text.indexOf(heading)
    assert(at > last, `“${heading}” (${question}) is missing or out of order`)
    last = at
  }
})

report()
