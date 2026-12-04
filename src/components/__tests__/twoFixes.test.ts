/**
 * Up to two things to work on, on the report's own screen (Teach T1.6).
 *
 * The owner asked for one fix when there is one and two when there are
 * several, each explained, and never more on the first screens. This holds
 * the rule that picks the second: another body area, standing on its own, and
 * a line instead when the first fix is what causes it. Since Summit S1.2 the
 * second sits first in the report's one fold, "More on this serve", so the
 * first screen has one "what next".
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { pickFocus } from '../../lib/analysis/analyze'
import { FUNDAMENTALS, METRICS } from '../../lib/analysis/coaching'
import { secondFix } from '../../lib/analysis/twoFixes'
import type { Fundamental, FundamentalId, Metric } from '../../lib/analysis/types'
import { cueIssues } from '../../lib/analysis/voice'
import { normalise, type Session } from '../../lib/storage/db'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { causalPlan } from '../../lib/analysis/verdict'
import Report from '../../screens/Report'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

type Row = Partial<Metric> & { id: string }

/** The landing's real serve with its card rewritten: these rows out of band (worst first), the rest in. */
function serveWith(rows: Row[]): Session {
  const kept = normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
  const fundamentals: Fundamental[] = kept.fundamentals.map((f) => {
    const added = rows
      .filter((r) => !kept.fundamentals.some((g) => g.metrics.some((m) => m.id === r.id)) && FUNDAMENTALS[f.id as FundamentalId]?.metrics.includes(r.id))
      .map((r): Metric => {
        const c = METRICS[r.id]
        return { label: c.label, value: 0, unit: c.unit, display: '', readout: '', target: '', decimals: c.decimals, ideal: c.ideal, range: c.range, score: 40, status: 'work', weight: c.weight, insight: '', phase: c.phase, confidence: 1, ...r } as Metric
      })
    return {
      ...f,
      metrics: [
        ...f.metrics.map((m) => {
          const r = rows.find((x) => x.id === m.id)
          return r ? { ...m, status: 'work' as const, confidence: 1, ...r } : { ...m, fix: undefined, drill: undefined }
        }),
        ...added,
      ],
    }
  })
  return { ...kept, fundamentals, triage: undefined, diagnosis: undefined, focus: pickFocus(fundamentals) }
}

/** A row outside its band on one side, at a score (lower is worse, and leads). */
const out = (id: string, side: 'low' | 'high', score: number): Row => {
  const m = METRICS[id]
  return { id, score, value: side === 'high' ? m.ideal[1] * 1.3 + 1 : m.ideal[0] * 0.7 - 1, fix: m.fix[side], insight: m.insight[side], drill: m.drill }
}

const page = (serve: Session) => renderToStaticMarkup(createElement(Report, { analysis: serve, onBack: noop, onAnalyzeAnother: noop }))
// The fix, how you'll know, and the fold's "After this fix" (Summit S1.2).
const face = (html: string) => {
  const plan = html.indexOf('id="plan-title"')
  return html.slice(html.indexOf('hero-kicker'), html.indexOf('</section>', plan >= 0 ? plan : html.indexOf('class="hero-after"')))
}

heading('Which second')

check('two misses in two body areas: both on the report’s screen, the second with its first step', () => {
  const serve = serveWith([out('loadRatio', 'high', 30), out('kneeBend', 'low', 50)])
  const two = secondFix(serve, [serve.focus])
  assert(serve.focus.row === 'loadRatio' && serve.focus.title === METRICS.loadRatio.title!.high, `the first is ${serve.focus.title}`)
  assert(two.item?.row === 'kneeBend' && two.item?.title === METRICS.kneeBend.title!.low, `the second is ${two.item?.title}`)
  const shown = face(page(serve))
  assert(shown.includes('Then work on') && shown.includes(METRICS.kneeBend.title!.low!), 'the second isn’t on the report’s screen')
  note(`first: ${serve.focus.title}; then: ${two.item!.title}, ${two.item!.drill.name}`)
})

check('never three: a third miss stays off the report’s screen', () => {
  const serve = serveWith([out('loadRatio', 'high', 30), out('kneeBend', 'low', 50), out('releaseHeight', 'low', 55)])
  const shown = face(page(serve))
  assert(!shown.includes(METRICS.releaseHeight.label), 'a third fix is on the report’s screen')
  assert((shown.match(/class="plan-rank"/g) ?? []).length === 1, 'more than one numbered fix under the first')
})

check('a second in the first’s own body area is passed over', () => {
  // Both read the legs: the knee bend and the push.
  const serve = serveWith([out('kneeBend', 'low', 30), out('legDrive', 'low', 40)])
  const two = secondFix(serve, [serve.focus])
  assert(two.item === undefined && two.follows === undefined, `a second from the same area: ${two.item?.title}`)
})

check('when the first fix causes the next, a line says so instead of a second fix', () => {
  const serve = serveWith([out('tossPeakHeight', 'low', 30), out('ballContactHeight', 'low', 45)])
  assert(serve.focus.row === 'tossPeakHeight', `the first is ${serve.focus.title}`)
  const two = secondFix(serve, [serve.focus])
  assert(two.item === undefined && Boolean(two.follows), 'the caused miss was listed as a second fix')
  note(two.follows!)
  assert(cueIssues(two.follows!).length === 0, cueIssues(two.follows!).join(', '))
  assert(face(page(serve)).includes('often sorts itself out'), 'the line isn’t on the report’s screen')
})

check('a causal plan’s second is its next fault in another area, on the report’s screen', () => {
  const rig = sampleAnalysis(DEMO_DIALS.example)
  const plan = causalPlan(rig.triage, rig.diagnosis)
  assert(plan.length >= 2, `the example plans ${plan.length}`)
  const two = secondFix(rig, plan)
  assert(two.item === plan[1], `the second is ${two.item?.title}, the plan’s is ${plan[1].title}`)
  assert(face(page({ ...rig, id: 'x' } as unknown as Session)).includes(plan[1].title), 'the plan’s second isn’t on the report’s screen')
  note(`${plan[0].title}, then ${plan[1].title}`)
})

report()
