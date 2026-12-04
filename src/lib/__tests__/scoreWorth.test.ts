/**
 * What a fix is worth (Voice V3.1).
 *
 * "Fix this and you'd score about N" is said only as the arithmetic gives it:
 * the engine's own area and overall scoring, run again with one row moved to
 * the edge of its range. This holds that arithmetic to the engine on the
 * landing's real serve and the rig, and holds every estimate to its bounds.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { normalise, type Session } from '../storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { overallOf } from '../analysis/coaching'
import { SOLID_SCORE } from '../analysis/geometry'
import { areaScoreOf, nextBand, pointsLost, scoreIfFixed } from '../analysis/scoreWorth'
import type { Fundamental } from '../analysis/types'
import type { FlawId } from '../analysis/flaws'
import { faultMetric } from '../lookFor'
import { LAB_SERVES } from '../scoreScale'
import { cueIssues } from '../analysis/voice'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Report from '../../screens/Report'
import Progress from '../../screens/Progress'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
const serves = (): [string, { overall: number; fundamentals: Fundamental[]; focus: { row?: string; title: string } }][] => [
  ['the real serve', landing()],
  ['the rig', sampleAnalysis(DEMO_DIALS.example)],
]

heading('What a fix is worth (V3.1)')

check('the area and overall arithmetic is the engine’s own, to the point', () => {
  for (const [name, a] of serves()) {
    for (const f of a.fundamentals) if (f.metrics.length) assert(areaScoreOf(f.metrics) === f.score, `${name}: ${f.id} rescored to ${areaScoreOf(f.metrics)}, the engine said ${f.score}`)
    assert(overallOf(a.fundamentals) === a.overall, `${name}: overall ${overallOf(a.fundamentals)} against ${a.overall}`)
  }
})

check('every row out of its range is worth what moving it to the edge gives, never more than putting it at the middle', () => {
  for (const [name, a] of serves()) {
    const said: string[] = []
    for (const f of a.fundamentals) {
      for (const m of f.metrics) {
        const worth = scoreIfFixed(a.fundamentals, m.id)
        if (m.score >= SOLID_SCORE) {
          assert(worth === undefined, `${name}: ${m.id} is in its range and was given a worth`)
          continue
        }
        assert(Boolean(worth) && worth!.now === a.overall && worth!.gain >= 0, `${name}: ${m.id}: ${JSON.stringify(worth)}`)
        // The most it could be worth: the row at the middle of its range, 100.
        const best = a.fundamentals.map((g) => (g.id === f.id ? { ...g, score: areaScoreOf(g.metrics.map((x) => (x.id === m.id ? { ...x, score: 100 } : x))) } : g))
        assert(worth!.then <= overallOf(best), `${name}: ${m.id} claims ${worth!.then}, more than ${overallOf(best)} at the middle`)
        said.push(`${m.id} +${worth!.gain}`)
      }
    }
    note(`${name} (${a.overall}): ${said.join(', ') || 'nothing out of range'}`)
  }
})

check('the fix the report leads with has a worth on the real serve', () => {
  const a = landing()
  const worth = scoreIfFixed(a.fundamentals, a.focus.row!)
  note(`${a.focus.title}: ${worth?.now} → ${worth?.then}`)
  assert(Boolean(worth) && worth!.gain > 0, 'the landing’s first fix is worth nothing')
})

check('the missing points add up to the gap to 100, largest first; the next band is the next line up', () => {
  for (const [name, a] of serves()) {
    const lost = pointsLost(a.fundamentals)
    const sum = lost.reduce((s, l) => s + l.lost, 0)
    assert(Math.abs(sum - (100 - a.overall)) <= 1, `${name}: ${sum.toFixed(1)} lost against a gap of ${100 - a.overall}`)
    assert(lost.every((l, i) => i === 0 || lost[i - 1].lost >= l.lost), `${name}: not largest first`)
    note(`${name}: ${lost.map((l) => `${l.label} ${l.lost.toFixed(1)}`).join(', ')}`)
  }
  assert(nextBand(84)?.from === 85 && nextBand(60)?.from === 70 && nextBand(40)?.from === 55 && nextBand(85) === undefined, 'the bands are out of order')
})

heading('The five answers under the number (V3.2)')

check('the report says what its number means, why not 100, where the points go, what the first fix is worth and what’s next', () => {
  for (const [name, a] of serves()) {
    const html = renderToStaticMarkup(createElement(Report, { analysis: a as never, onBack: () => {}, onAnalyzeAnother: () => {} }))
    const at = html.indexOf('score-why')
    assert(at >= 0, `${name}: nothing says what the number means`)
    // Its own section in the report's one fold, "More on this serve" (Summit S1.2).
    const text = html.slice(at, html.indexOf('</section>', at)).replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
    note(`${name}: ${text.trim()}`)
    assert(text.includes(`What does ${a.overall} mean?`), `${name}: the section isn’t the number’s`)
    assert(text.includes(`A good serve scores about ${LAB_SERVES.median} here`), `${name}: no good serve to set it against`)
    assert(text.includes('Why not 100?'), `${name}: why not 100 isn’t answered`)
    const [top, second] = pointsLost(a.fundamentals)
    assert(text.includes(`in your ${top.label.toLowerCase()} and your ${second.label.toLowerCase()}`), `${name}: the missing points aren’t placed`)
    const row = a.focus.row ?? faultMetric(a.fundamentals, (a.focus as { flaw?: FlawId }).flaw)?.id
    const worth = row ? scoreIfFixed(a.fundamentals, row) : undefined
    if (worth && worth.gain > 0) assert(text.includes(`would score about ${worth.then}`), `${name}: the first fix’s worth isn’t its arithmetic`)
    const next = nextBand(a.overall)
    assert(next ? text.includes(`${next.from}`) || /That’s a /.test(text) : text.includes('top band'), `${name}: the next step up isn’t named`)
    assert(text.split(/(?<=[.?])\s+/).every((s) => s.trim() === '' || cueIssues(s).length === 0), `${name}: a line breaks the copy rules`)
  }
})

heading('Progress names the next step up (V3.4)')

check('Progress says the next band above the typical serve, how far it is, and what the latest fix is worth', () => {
  const stored = (i: number): Session => {
    const { frames: _f, ...rest } = sampleAnalysis(DEMO_DIALS.example)
    void _f
    return { ...normalise({ ...rest, id: `serve-next-${i}` })!, createdAt: Date.now() - (4 - i) * 86_400_000 }
  }
  const history = Array.from({ length: 4 }, (_, i) => stored(i))
  const html = renderToStaticMarkup(createElement(Progress, { sessions: history, onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }))
  const text = html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
  const at = text.indexOf('The next step up is')
  note(text.slice(at, at + 190))
  assert(at >= 0, 'Progress names no next step up')
  assert(/The next step up is 85: a seriously good serve, \d+ points? above your typical serve\./.test(text), 'the next band or its gap is missing')
  assert(/Fixing the first thing on your latest report would be worth about \d+ points?\./.test(text), 'the latest fix’s worth is missing')
})

report()
