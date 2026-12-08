/**
 * Where the points go, over a session (Summit S4.5).
 *
 * Each area's share of the gap between the typical score and 100, taken over
 * the latest session's serves, and what the plan's two fixes are worth across
 * them. The shares are proved to add up to the gap, on rig sessions and on
 * every split the rounding can meet.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Progress from '../../screens/Progress'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { sessionPoints, sessionPointsLines, wholeShares } from '../sessionPoints'
import { pointsLost } from '../analysis/scoreWorth'
import { buildProgress } from '../progress'
import { weekPlan } from '../weekPlan'
import { cueIssues } from '../analysis/voice'
import { normalise, type Session } from '../storage/db'
import type { ServeDials } from '../analysis/syntheticServe'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const DAY = 86_400_000
const T0 = Date.now() - 20 * DAY
/** Two sessions of five noisy rig serves; `odd` dials the newest serve apart from the rest. */
function season(odd: Partial<ServeDials> = {}): Session[] {
  const out: Session[] = []
  for (let d = 0; d < 2; d++) {
    for (let i = 0; i < 5; i++) {
      const { frames: _f, ...a } = sampleAnalysis({ noise: 0.006, seed: 300 + d * 10 + i, ...(d === 1 && i === 4 ? odd : {}) })
      void _f
      out.push({ ...normalise({ ...a, id: `sp${d}${i}` })!, createdAt: T0 + d * 10 * DAY + i * 60_000 } as Session)
    }
  }
  return out.sort((a, b) => b.createdAt - a.createdAt)
}
const of = (sessions: Session[]) => sessionPoints(sessions, buildProgress(sessions)!, weekPlan(sessions))
const sum = (xs: readonly { points: number }[]) => xs.reduce((s, x) => s + x.points, 0)
const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

heading('Where the points go, over a session (S4.5)')

check('the shares add up to the gap between the typical score and 100, to the point', () => {
  for (const odd of [{}, { tossArmHold: 0.72 }, { trophyKneeAngle: 140 }]) {
    const sessions = season(odd)
    const form = buildProgress(sessions)!
    const p = of(sessions)!
    note(`typical ${form.latestTrip.overall}: ${p.areas.map((a) => `${a.label} ${a.points}`).join(', ')}`)
    assert(p.gap === 100 - form.latestTrip.overall, `gap ${p.gap} for a typical ${form.latestTrip.overall}`)
    assert(sum(p.areas) === p.gap, `the shares add up to ${sum(p.areas)}, not ${p.gap}`)
    assert(p.serves === 5, `over ${p.serves} serves`)
    assert(p.areas.every((a, i) => i === 0 || a.points <= p.areas[i - 1].points), 'not largest first')
  }
})

check('over one serve the areas’ points add up to 100 less its overall, the arithmetic the split stands on', () => {
  for (const s of season().slice(0, 5)) {
    const lost = pointsLost(s.fundamentals).reduce((t, a) => t + a.lost, 0)
    assert(Math.abs(lost + s.overall - 100) <= 0.5, `${s.id}: ${lost.toFixed(2)} lost on an overall of ${s.overall}`)
  }
})

check('rounding: whole points that always add up to the total, each within a point of its share', () => {
  let seed = 7
  const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647)
  for (let k = 0; k < 500; k++) {
    const n = 1 + Math.floor(rand() * 6)
    const total = Math.floor(rand() * 60)
    const raw = Array.from({ length: n }, () => rand())
    const all = raw.reduce((s, x) => s + x, 0)
    const shares = raw.map((x) => (x * total) / all)
    const whole = wholeShares(shares, total)
    assert(whole.reduce((s, x) => s + x, 0) === total, `${shares.map((x) => x.toFixed(2)).join(' ')} → ${whole.join(' ')}`)
    assert(whole.every((x, i) => Math.abs(x - shares[i]) < 1), `a share moved a whole point: ${shares[0]} → ${whole[0]}`)
  }
})

check('the session, not the newest serve: a toss held up once still shows the toss’s points and the fix’s worth', () => {
  const sessions = season({ tossArmHold: 0.72 })
  const alone = pointsLost(sessions[0].fundamentals).slice(0, 2).map((a) => a.label)
  const p = of(sessions)!
  note(`newest serve alone: ${alone.join(', ')}; the session: ${p.areas.slice(0, 2).map((a) => a.label).join(', ')}`)
  note(p.fixes.map((f) => `${f.name}: about ${f.points}`).join('; '))
  assert(!alone.includes('Toss') && p.areas.slice(0, 2).some((a) => a.label === 'Toss'), 'the session didn’t keep the toss')
  const toss = p.fixes.find((f) => f.flaw === 'toss_arm_drops')
  assert(toss !== undefined && toss.points >= 2, `the toss fix over the session: ${toss?.points}`)
  assert(p.fixes.length <= 2, 'more than the plan’s two fixes')
})

check('nothing to split: a session of two, or no plan', () => {
  const sessions = season()
  const two = sessions.filter((_, i) => i === 3 || i === 4 || i >= 5)
  assert(of(two) === undefined, 'a session of two serves was split')
  const noPlan = sessionPoints(sessions, buildProgress(sessions)!, undefined)!
  assert(noPlan.fixes.length === 0 && sum(noPlan.areas) === noPlan.gap, 'no plan, yet fixes')
})

check('every line keeps the copy rules', () => {
  for (const odd of [{}, { tossArmHold: 0.72 }]) {
    for (const line of sessionPointsLines(of(season(odd))!)) {
      const issues = cueIssues(line)
      assert(issues.length === 0, `${line}: ${issues.join('; ')}`)
    }
  }
})

heading('On Progress')

check('under “More on your typical serve”, the split and the fixes’ worth, and every point accounted for', () => {
  const sessions = season({ tossArmHold: 0.72 })
  const p = of(sessions)!
  const markup = renderToStaticMarkup(createElement(Progress, { sessions, tags: [], onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }))
  const fold = markup.indexOf('More on your typical serve')
  const deeper = markup.indexOf('progress-deeper')
  const shown = words(markup.slice(fold, deeper))
  for (const line of sessionPointsLines(p)) assert(shown.includes(line.replace(/\*\*/g, '')), `the fold lost “${line}”`)
  for (const a of p.areas) {
    const said = `${a.label}: ${a.points} ${a.points === 1 ? 'point' : 'points'}`
    assert(markup.includes(`aria-label="${said}"`) && shown.includes(`${a.label} ${a.points}`), `the bars lost ${said}`)
  }
  assert(!shown.includes('Fixing the first thing on your latest report'), 'the one-serve worth said beside the session’s')
})

report()
