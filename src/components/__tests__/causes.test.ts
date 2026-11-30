/**
 * What usually causes a fix, read off the same serve (Teach T1.5).
 *
 * A slow swing after the trophy, with a toss higher than it needs to be, is a
 * toss to fix first; with the body stood still at the top, a stop the engine
 * measures and doesn't grade. This holds that the report names a cause only
 * when the serve shows it, on the bar a fix is held to, and says the stop is
 * ungraded when it names that.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { pickFocus } from '../../lib/analysis/analyze'
import { CAUSES, HITCH_SHARE, causeOn } from '../../lib/analysis/causes'
import { FUNDAMENTALS, METRICS } from '../../lib/analysis/coaching'
import { FLAWS } from '../../lib/analysis/flaws'
import type { Fundamental, FundamentalId, Metric } from '../../lib/analysis/types'
import { cueIssues } from '../../lib/analysis/voice'
import { normalise, type Session } from '../../lib/storage/db'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import Report from '../../screens/Report'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

type Row = Partial<Metric> & { id: string }

/**
 * The landing's real serve, its card rewritten: these rows out of band, the
 * rest in and unflagged. Its ball wasn't tracked, so a row the card lacks (the
 * toss's height) is added to the area that reads it, as the engine files one.
 */
function serveWith(rows: Row[]): Session {
  const kept = normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
  const fundamentals: Fundamental[] = kept.fundamentals.map((f) => {
    const missing = rows.filter((r) => !kept.fundamentals.some((g) => g.metrics.some((m) => m.id === r.id)) && FUNDAMENTALS[f.id as FundamentalId]?.metrics.includes(r.id))
    const added = missing.map((r): Metric => {
      const c = METRICS[r.id]
      return { label: c.label, value: 0, unit: c.unit, display: '', readout: '', target: '', decimals: c.decimals, ideal: c.ideal, range: c.range, score: 40, status: 'work', weight: c.weight, insight: '', phase: c.phase, confidence: 1, ...r } as Metric
    })
    return {
      ...f,
      metrics: [
        ...f.metrics.map((m) => {
          const r = rows.find((x) => x.id === m.id)
          return r ? { ...m, status: 'work' as const, score: 40, ...r } : { ...m, fix: undefined, drill: undefined }
        }),
        ...added,
      ],
    }
  })
  return { ...kept, fundamentals, triage: undefined, diagnosis: undefined, focus: pickFocus(fundamentals) }
}

/** A row outside its band on one side, with that side's fix, as the engine files one. */
const out = (id: string, side: 'low' | 'high', extra: Partial<Metric> = {}): Row => {
  const m = METRICS[id]
  return { id, value: side === 'high' ? m.ideal[1] * 1.3 + 1 : m.ideal[0] * 0.7 - 1, fix: m.fix[side], insight: m.insight[side], ...extra }
}

heading('The table')

check('every pair names a miss the engine grades, on a side with a fix, and keeps the copy rules', () => {
  const flaws = new Set(FLAWS.map((f) => f.flaw as string))
  for (const c of CAUSES) {
    const misses = [c.lead as string, 'miss' in c.partner ? c.partner.miss : ''].filter((k) => k.includes('/'))
    for (const k of misses) {
      const [metric, side] = k.split('/') as [string, 'low' | 'high']
      assert(Boolean(METRICS[metric]?.fix[side]), `${k} isn’t a graded miss with a fix`)
    }
    if (!c.lead.includes('/')) assert(flaws.has(c.lead), `${c.lead} isn’t a fault`)
    assert(c.lead !== ('miss' in c.partner ? c.partner.miss : ''), `${c.lead} is its own cause`)
    const issues = cueIssues(c.line)
    assert(issues.length === 0, `“${c.line}”: ${issues.join(', ')}`)
    if ('reading' in c.partner) assert(/don’t grade/.test(c.line), `the ungraded stop is named as if graded: “${c.line}”`)
  }
  note(`${CAUSES.length} pairs`)
})

heading('Named only when the serve shows it')

check('a slow swing after the trophy with a toss too high names the toss first', () => {
  // The toss misses by less than the swing, so the swing leads and the toss is its cause.
  const serve = serveWith([out('loadRatio', 'high'), out('tossPeakHeight', 'high', { score: 60 })])
  assert(serve.focus.miss === 'loadRatio/high', `the fix is ${serve.focus.title}`)
  const cause = causeOn(serve, 'loadRatio/high')
  assert(Boolean(cause?.partner) && 'miss' in cause!.partner && (cause!.partner as { miss: string }).miss === 'tossPeakHeight/high', 'the toss wasn’t named')
  note(cause!.line)
  const page = renderToStaticMarkup(createElement(Report, { analysis: serve, onBack: noop, onAnalyzeAnother: noop }))
  const hero = page.slice(page.indexOf('hero-kicker'), page.indexOf('class="now"'))
  assert(hero.includes(cause!.line.replace('’', '&#x27;')) || hero.includes(cause!.line), 'the report’s fix doesn’t say its cause')
})

check('nothing is named that the serve didn’t show: a toss in its band, a soft toss, a toss on the other side', () => {
  assert(causeOn(serveWith([out('loadRatio', 'high')]), 'loadRatio/high') === undefined, 'a cause from a toss in its band')
  assert(causeOn(serveWith([out('loadRatio', 'high'), out('tossPeakHeight', 'high', { confidence: 0.3 })]), 'loadRatio/high') === undefined, 'a cause from a soft toss')
  const low = causeOn(serveWith([out('loadRatio', 'high'), out('tossPeakHeight', 'low')]), 'loadRatio/high')
  assert(low === undefined, `a low toss named as making the player wait: “${low?.line}”`)
  const page = renderToStaticMarkup(createElement(Report, { analysis: serveWith([out('loadRatio', 'high')]), onBack: noop, onAnalyzeAnother: noop }))
  for (const c of CAUSES) assert(!page.includes(c.line.slice(0, 30)), `the report named “${c.line}” with nothing to show it`)
})

check('on the rig at 60 fps, a stop at the trophy is read, named as ungraded, and absent without the stop', () => {
  const stopped = sampleAnalysis({ trophyHitchSeconds: 0.3 }, undefined, 60)
  const flowing = sampleAnalysis({}, undefined, 60)
  const share = stopped.diagnosis?.hitch?.share
  note(`stop at the trophy: ${share?.toFixed(3)} of the motion; none: ${flowing.diagnosis?.hitch?.share?.toFixed(3)}`)
  assert(share !== undefined && share >= HITCH_SHARE, `a 0.3 s stop read ${share}`)
  const named = causeOn(stopped, 'loadRatio/high')
  assert(named !== undefined && 'reading' in named.partner, 'the stop wasn’t named')
  assert(causeOn(flowing, 'loadRatio/high') === undefined, 'a flowing serve was said to stop')
  // At the 32 fps the rig reads by default, no stop is read at all, so none is said.
  assert(causeOn(sampleAnalysis({ trophyHitchSeconds: 0.3 }), 'loadRatio/high') === undefined, 'a stop said below 60 fps')
})

report()
