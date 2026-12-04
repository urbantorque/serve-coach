/**
 * The court screen, read from a fence (E4.4): a guided set's big line is the
 * set's own fault, and a strain warning leads, above the numbers.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Glance from '../../screens/Glance'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { FAULT_NAME } from '../../lib/graduation'
import { normalise } from '../../lib/storage/db'
import { causalPlan } from '../../lib/analysis/verdict'
import { courtMove, NOTHING_TO_FIX } from '../../lib/courtMove'
import { GOAL_TITLE } from '../../lib/programme'
import { METRICS } from '../../lib/analysis/coaching'
import { cueIssues } from '../../lib/analysis/voice'
import type { FlawId } from '../../lib/analysis/flaws'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}

/** Court mode is hands-free on: the readout layout a player walking back sees. */
function onCourt<T>(run: () => T): T {
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: true }), setItem: noop, removeItem: noop }
  g.window = { matchMedia: () => ({ matches: false }) }
  try {
    return run()
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
}

heading('The court screen, read from a fence (E4.4)')

check('a guided set’s big line names the set’s fault and this serve’s verdict on it', () => {
  const live = sampleAnalysis()
  const first = live.triage?.status === 'ok' ? live.triage.primary_flaw?.flaw : undefined
  const target = 'shallow_drop'
  assert(first !== undefined && first !== target, 'the sample serve’s first fix is the set’s fault, so this proves nothing')
  const out = onCourt(() =>
    renderToStaticMarkup(createElement(Glance, { analysis: live, onOpenReport: noop, onBack: noop, onRecordAnother: noop, trip: { ladder: { [target]: 1 }, target } })),
  )
  const line = out.slice(out.indexOf('court-readout-line'), out.indexOf('</p>', out.indexOf('court-readout-line')))
  note(line.replace(/<[^>]+>/g, '').replace(/^[^>]*>/, ''))
  assert(line.includes(FAULT_NAME[target]), 'the big line doesn’t name the set’s fault')
  assert(!line.includes(live.focus.title), 'the big line still names another fault')
})

check('on court, a strain warning leads, above the numbers', () => {
  // The line the app works out from the player's sessions (`glanceStrainLine`), handed in as it is there.
  const strain = 'I’ve warned you about your lower back in each of your last 3 sessions.'
  const sore = sampleAnalysis({ spineLean: DEMO_DIALS.injury.spineLean, cameraYaw: DEMO_DIALS.injury.cameraYaw })
  const out = onCourt(() => renderToStaticMarkup(createElement(Glance, { analysis: sore, onOpenReport: noop, onBack: noop, onRecordAnother: noop, strain })))
  assert(out.includes('glance-strain') && out.includes('court-readout'), 'the court layout or the warning went missing')
  assert(out.indexOf('glance-strain') < out.indexOf('court-readout'), 'the strain warning sits under the numbers')
  assert((out.match(/glance-strain/g) ?? []).length === 1, 'the warning is drawn twice')
})

heading('The court screen names what the report names (Mirror M1.4)')

// The landing's real serve: scored, no graded fault, and a card row to work on.
const fs = fsUntyped as { readFileSync: (p: string, e: string) => string }
const real = normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!

check('a serve with no graded fault is named by its card’s focus, on court and off, as its report is', () => {
  assert(causalPlan(real.triage, real.diagnosis).length === 0, 'the real serve now has a graded fault, so this proves nothing')
  const props = { analysis: real, onOpenReport: noop, onBack: noop, onRecordAnother: noop }
  const court = onCourt(() => renderToStaticMarkup(createElement(Glance, props)))
  const line = court.slice(court.indexOf('court-readout-line'), court.indexOf('</p>', court.indexOf('court-readout-line'))).replace(/<[^>]+>/g, '')
  note(`on court: ${line.replace(/^[^>]*>/, '')}`)
  assert(line.includes(real.focus.title), 'the court line doesn’t name the report’s fix')
  assert(!court.includes('Nothing stood out'), 'it still says nothing stood out')
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: false }), setItem: noop, removeItem: noop }
  g.window = { matchMedia: () => ({ matches: false }) }
  try {
    const off = renderToStaticMarkup(createElement(Glance, props))
    assert(off.includes(real.focus.title) && !off.includes('Nothing stood out'), 'off court it still says nothing stood out')
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
})

heading('The court screen says why once (Mirror M5.1)')

check('the why shows the first time, not after the last serve was told it, nor in a guided set', () => {
  const live = sampleAnalysis()
  const flaw = live.triage?.status === 'ok' ? live.triage.primary_flaw?.flaw : undefined
  assert(flaw !== undefined, 'the sample serve names no fault, so this proves nothing')
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: false }), setItem: noop, removeItem: noop }
  g.window = { matchMedia: () => ({ matches: false }) }
  const props = { analysis: live, onOpenReport: noop, onBack: noop }
  try {
    const first = renderToStaticMarkup(createElement(Glance, props))
    assert(first.includes('class="glance-why"'), 'the first time, the why isn’t said')
    const move = { flaw: flaw!, signal: 'x', before: 0.1, after: 0.06, floor: 0.012, verdict: 'closer' } as never
    const again = renderToStaticMarkup(createElement(Glance, { ...props, move }))
    assert(!again.includes('class="glance-why"'), 'the why is said again after the last serve was told it')
    const set = renderToStaticMarkup(createElement(Glance, { ...props, trip: { ladder: { [flaw!]: 1 }, target: flaw } }))
    assert(!set.includes('class="glance-why"'), 'a guided set says the why of a drill the player chose')
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
})

heading('The fix’s first move, under the fault (after Teach)')

/** The court readout's move line, as words, or undefined when it draws none. */
const moveOf = (html: string) => {
  const at = html.indexOf('court-readout-move')
  return at < 0 ? undefined : html.slice(html.indexOf('>', at) + 1, html.indexOf('</p>', at)).replace(/<[^>]+>/g, '').replace(/&#x27;/g, '’')
}
const court = (analysis: Parameters<typeof Glance>[0]['analysis'], trip?: Parameters<typeof Glance>[0]['trip']) =>
  onCourt(() => renderToStaticMarkup(createElement(Glance, { analysis, onOpenReport: noop, onBack: noop, onRecordAnother: noop, trip })))

check('every fault’s move is its goal, and every measurement’s is its fix’s first sentence, within the copy rules', () => {
  for (const flaw of Object.keys(GOAL_TITLE) as FlawId[]) {
    assert(courtMove({ title: 'x', why: 'y', flaw }) === GOAL_TITLE[flaw], `${flaw} isn’t its goal`)
  }
  let fixes = 0
  for (const [id, copy] of Object.entries(METRICS)) {
    for (const fix of [copy.fix?.low, copy.fix?.high]) {
      if (!fix) continue
      fixes++
      const move = courtMove({ title: id, why: fix })!
      assert(fix.startsWith(move) && /[.!?](\*\*)?$/.test(move), `${id}: “${move}” isn’t a whole first sentence of “${fix}”`)
      assert(move.split(/\s+/).length <= 25 && cueIssues(move).length === 0, `${id}: “${move}”: ${cueIssues(move).join(', ')}`)
    }
  }
  note(`${Object.keys(GOAL_TITLE).length} goals, ${fixes} fixes`)
  assert(courtMove({ title: NOTHING_TO_FIX, why: 'Nothing here holds you back. Film again in a few sessions and check it held.' }) === undefined, 'a clean serve was given a move')
  assert(courtMove({ title: 'Toss path', why: '**Toss straight up.** Stand a racket length behind the baseline.' }) === '**Toss straight up.**', 'a full stop inside the bold ran on')
})

check('on court the real serve’s fault has its first move under it; the rig’s fault has its goal', () => {
  const realMove = moveOf(court(real))
  note(`${real.focus.title}: ${realMove}`)
  assert(realMove?.startsWith('Bend the elbow and lead up with it') === true, `the real serve’s court screen says “${realMove}”`)
  assert(court(real).includes('<strong class="cue-key">Bend the elbow</strong>'), 'the move’s cue isn’t bold')

  const rig = sampleAnalysis(DEMO_DIALS.example)
  const flaw = causalPlan(rig.triage, rig.diagnosis)[0].flaw!
  assert(moveOf(court(rig)) === GOAL_TITLE[flaw], `the rig’s court screen says “${moveOf(court(rig))}”, not “${GOAL_TITLE[flaw]}”`)
})

check('no move in a guided set, on a clean serve, or off court', () => {
  const live = sampleAnalysis()
  assert(moveOf(court(live, { ladder: { shallow_drop: 1 }, target: 'shallow_drop' })) === undefined, 'a guided set drew the first fix’s move over its verdict')
  const clean = { ...real, focus: { ...real.focus, title: NOTHING_TO_FIX, why: 'Nothing here holds you back. Film again in a few sessions and check it held.', miss: undefined } }
  assert(moveOf(court(clean)) === undefined, 'a clean serve drew a move')
  // Hands-free off: the glance shows the title and its why, which already says the move.
  const g = globalThis as { localStorage?: unknown }
  const before = g.localStorage
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: false }), setItem: noop, removeItem: noop }
  try {
    const off = renderToStaticMarkup(createElement(Glance, { analysis: real, onOpenReport: noop, onBack: noop }))
    assert(moveOf(off) === undefined && off.includes('Bend the elbow'), 'off court the move is drawn twice, or the why is gone')
  } finally {
    g.localStorage = before
  }
})

heading('Every line on court at 27 px (Summit S1.9)')

/** The least a font size can come to, in px at 16 px to the rem: a clamp's floor, a max's largest term. */
const leastPx = (v: string): number => {
  const term = (t: string) => (/^[\d.]+rem$/.test(t) ? Number(t.slice(0, -3)) * 16 : /^[\d.]+px$/.test(t) ? Number(t.slice(0, -2)) : NaN)
  const args = (inner: string) => inner.split(/,(?![^(]*\))/).map((a) => a.trim())
  if (v.startsWith('clamp(')) return leastPx(args(v.slice(6, -1))[0])
  if (v.startsWith('max(')) return Math.max(...args(v.slice(4, -1)).map(term).filter((n) => !Number.isNaN(n)))
  return term(v)
}

check('every size the glance sets is 27 px or more, a heading and the fault a size over, its readout included', () => {
  const sheets = ['states.css', 'wide.css'].map((f) => fs.readFileSync(`src/styles/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
  const sizes: string[] = []
  for (const sheet of sheets) {
    for (const [, selector, body] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      // A label drawn in a picture is read up close, beside what it names, as the court's own are (S1.9).
      if (!/\.glance|\.court-(readout|next|numbers)/.test(selector) || /fill:/.test(body) || /\.glance-drill-tag/.test(selector)) continue
      const size = body.match(/font-size:\s*([^;]+);/)?.[1].trim()
      if (!size) continue
      const px = leastPx(size)
      sizes.push(`${selector.trim().split('\n').pop()} ${px}`)
      assert(px >= 27, `${selector.trim()} can come to ${px} px on court`)
    }
  }
  note(`${sizes.length} sizes, the least ${Math.min(...sizes.map((s) => Number(s.split(' ').pop())))} px`)
  assert(sizes.length >= 10, `only ${sizes.length} sizes found, so this proves little`)
  const states = sheets[0]
  assert(leastPx(states.match(/\.glance \.t-headline \{[^}]*font-size:\s*([^;]+);/)![1]) > 27, 'a heading on the glance isn’t a size over its lines')
  assert(leastPx(states.match(/\.court-readout-line \{[^}]*font-size:\s*([^;]+);/)![1]) > 27, 'the fault isn’t a size over the lines under it')
  // The readout's rules moved out of the camera's sheet: none left there to undo them.
  assert(!/court-readout|court-next/.test(fs.readFileSync('src/styles/court.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), 'court.css still sizes the readout')
})

check('a guided set draws its step’s setup and its drill’s shape on the model, over its tally while it counts and under it once it has its answer', () => {
  const target = 'shallow_drop' as FlawId
  const set = court(sampleAnalysis(), { ladder: { [target]: 1 }, target })
  const at = set.indexOf('glance-drill')
  const figure = set.slice(set.lastIndexOf('<figure', at), set.indexOf('</figure>', at))
  // Step 2 of the racket drop's ladder, thrown high and far (S2.1).
  assert(figure.includes('aria-label="Seen from above: behind the baseline'), 'the set’s step isn’t drawn from above')
  assert(figure.includes('The ball flies high and far from that start.'), 'the set’s picture doesn’t say what a good one looks like')
  assert(!figure.includes('setup-where'), 'the court screen spells out what its picture already shows')
  assert(figure.includes('class="drill-pose"'), 'the model’s box isn’t drawn before the model loads, so the screen moves under it')
  assert(/class="glance-drill-tag" data-picture-label="[^"]*">the model</.test(figure), 'the set’s figure isn’t said to be the model')
  assert(!court(sampleAnalysis()).includes('glance-drill'), 'a serve outside a set drew a drill’s picture')
  // Another fault's set, on its first step: its own setup, close up.
  const grip = court(sampleAnalysis(), { ladder: { waiters_tray: 0 }, target: 'waiters_tray' as FlawId })
  assert(grip.includes('glance-drill') && grip.includes('without losing the ball'), 'a set on the grip drew another step’s setup')
  const glance = fs.readFileSync('src/screens/Glance.tsx', 'utf8')
  const shapeAt = glance.indexOf('const drillShape')
  assert(shapeAt > 0 && /guided && trip\?\.target && setStep && !laptop\(\)/.test(glance.slice(shapeAt, shapeAt + 200)), 'the picture isn’t kept to a set, on a phone')
  // A fault's or a miss's (Summit S2.7): only one the rig can pose.
  assert(/\(isMiss\(trip\.target\) \? MISS_DEMOS\[trip\.target\] : DEMOS\[trip\.target\]\) \?/.test(glance.slice(shapeAt, shapeAt + 600)), 'the model isn’t kept to a fix it can show')
  const running = glance.indexOf('{!setOver && drillShape}')
  const tally = glance.indexOf('{tripCheck && (')
  const over = glance.indexOf('{setOver && drillShape}')
  assert(running > 0 && running < tally && tally < over, 'the picture isn’t over the tally while the set counts and under it once it’s over')
})

check('a refusal read from the walk back puts the next serve before its countdown', () => {
  const live = sampleAnalysis()
  const analysis = { ...live, triage: { ...live.triage, status: 'rejected', reason: 'too_few_frames' } } as typeof live
  const out = onCourt(() => renderToStaticMarkup(createElement(Glance, { analysis, onOpenReport: noop, onBack: noop, onRecordAnother: noop })))
  assert(out.includes('glance--refused') && out.includes('Back to the camera in'), 'the refusal on court didn’t count down')
  assert(out.indexOf('Film another serve') < out.indexOf('Back to the camera in'), 'the countdown sits over the button it presses')
})

report()
