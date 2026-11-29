/**
 * "See a sample report" opens the landing's real serve (Mirror M3.1).
 *
 * The sample used to be the rig's simulated serve: a figure and no footage.
 * It is now the serve the landing plays, read in the same run as the
 * landing's card and stored with its clip, so a visitor sees a report of a
 * filmed serve, with the clip it came from. It says it's a sample, credits
 * the clip as the landing does, and claims nothing about the visitor's own
 * device or serve. Offline, where neither file is cached, the simulated serve
 * stands in, and says that.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Report from '../../screens/Report'
import { normalise } from '../../lib/storage/db'
import { SAMPLE_SOURCE, loadSampleServe } from '../../lib/sampleServe'
import { LANDING_PEEK } from '../../lib/samplePeek'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const stored = fs.readFileSync('public/landing/report.json', 'utf8')
const session = normalise(JSON.parse(stored))!
const replay = JSON.parse(fs.readFileSync('public/landing/serve.json', 'utf8')) as { source: { author: string; licence: string; url: string } }
const noop = () => {}
const visible = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

/** `loadSampleServe` with this page's fetch and connection swapped out. */
async function load(fetchAs: () => Promise<unknown>, saveData = false) {
  const g = globalThis as unknown as { fetch: unknown }
  const savedFetch = g.fetch
  const savedNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  g.fetch = fetchAs
  Object.defineProperty(globalThis, 'navigator', { value: { connection: { saveData } }, configurable: true })
  try {
    return await loadSampleServe()
  } finally {
    g.fetch = savedFetch
    if (savedNav) Object.defineProperty(globalThis, 'navigator', savedNav)
  }
}
const served = () => Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(stored)) })

heading('The sample report is the landing’s real serve')

check('it is the landing card’s read: the same score and first fix', () => {
  note(`${session.overall}, "${session.focus.title}"; the landing says ${LANDING_PEEK.score}, "${LANDING_PEEK.fix}"`)
  assert(session.overall === LANDING_PEEK.score, `the sample scores ${session.overall}, the landing ${LANDING_PEEK.score}`)
  assert(session.focus.title === LANDING_PEEK.fix, `the sample's first fix is "${session.focus.title}"`)
})

check('it says it’s a sample, credits the clip as the landing does, and plays it', () => {
  const html = renderToStaticMarkup(
    createElement(Report, { analysis: session, example: true, sample: SAMPLE_SOURCE, videoUrl: '/landing/serve.mp4', onBack: noop, onAnalyzeAnother: noop }),
  )
  const text = visible(html)
  assert(text.includes('Sample report') && text.includes('This is a sample.'), 'the sample lost its label')
  assert(text.includes(`filmed by ${SAMPLE_SOURCE.author}`) && html.includes(`href="${SAMPLE_SOURCE.url}"`) && text.includes(SAMPLE_SOURCE.licence), 'the clip is not credited')
  assert(SAMPLE_SOURCE.author === replay.source.author && SAMPLE_SOURCE.licence === replay.source.licence && SAMPLE_SOURCE.url === replay.source.url, 'the credit is not the landing’s')
  assert(html.includes('/landing/serve.mp4'), 'the sample doesn’t play its clip')
  assert(text.includes('This video came with the app'), 'the clip isn’t said to be the app’s')
  for (const claim of ['simulated', 'Measured on this device', 'saved on this', 'never left your', 'Share this serve'])
    assert(!text.includes(claim) && !html.includes(`aria-label="${claim}`), `the sample says “${claim}”`)
})

check('the simulated serve that stands in offline says it is one, and nobody filmed it', () => {
  const { frames: _f, ...rig } = sampleAnalysis(DEMO_DIALS.example)
  void _f
  const text = visible(renderToStaticMarkup(createElement(Report, { analysis: rig as never, example: true, onBack: noop, onAnalyzeAnother: noop })))
  assert(text.includes('Example report') && text.includes('This is an example.') && text.includes('simulated serve'), 'the stand-in lost its label')
  assert(!text.includes('as you filmed it') && !text.includes('never left your'), 'the simulated serve is said to have been filmed')
})

await check('fetched when asked: the report and its clip, or nothing offline', async () => {
  const got = await load(served)
  assert(got?.session.id === session.id && got.clip?.endsWith('landing/serve.mp4') === true, 'the sample didn’t load with its clip')
  const thrifty = await load(served, true)
  assert(Boolean(thrifty) && thrifty!.clip === undefined, 'a browser saving data was sent the clip')
  const offline = await load(() => Promise.reject(new TypeError('Failed to fetch')))
  const missing = await load(() => Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) }))
  assert(offline === undefined && missing === undefined, 'a failed fetch answered a sample')
})

check('the app opens it from "See a sample report", and the rig only where it can’t', () => {
  const app = fs.readFileSync('src/App.tsx', 'utf8')
  const body = /const showExample = useCallback\(async \(\) => \{([\s\S]*?)\n {2}\}, \[\]\)/.exec(app)?.[1] ?? ''
  const real = body.indexOf('loadSampleServe()')
  const rig = body.indexOf('sampleAnalysis(')
  assert(real >= 0 && rig > real && /if \(real\) return/.test(body), 'the sample report isn’t the real serve first')
  assert(/sample=\{view\.sample\?\.source\}/.test(app) && /videoUrl=\{view\.sample\?\.clip\}/.test(app), 'the report isn’t handed the sample’s clip and credit')
})

report()
