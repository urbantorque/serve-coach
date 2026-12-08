/**
 * First serves against second, out of the fold (Summit S4.4).
 *
 * Each one's score, in-rate and speed side by side, and the speed gap said
 * beside a pro's as a fact, only when the two ranges are apart. On stored rig
 * serves, so the scores run through the same `buildProgress` the screen uses.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Progress from '../../screens/Progress'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { PRO_SECOND_SLOWER, firstSecond, numberGapLine } from '../firstSecond'
import { shareInWords } from '../analysis/breakdown'
import { cueIssues } from '../analysis/voice'
import { normalise, type ServeTag, type Session } from '../storage/db'
import type { ServeType } from '../storage/prefs'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const DAY = 86_400_000
const T0 = Date.now() - 40 * DAY
const { frames: _f, ...rig } = sampleAnalysis(DEMO_DIALS.injury)
void _f
let made = 0
/** A stored rig serve: its type, score and speed in metres a second, ±6%. */
function served(day: number, type: ServeType, overall: number, ms?: number): Session {
  const id = `fs${made++}`
  const s = { ...normalise({ ...rig, id })!, createdAt: T0 + day * 7 * DAY + made * 60_000, serveType: type, overall } as Session
  return { ...s, speed: ms ? { speed: { ms, low: ms * 0.94, high: ms * 1.06, samples: 6, span: 0.08, depthAngle: 4 } } : undefined } as Session
}
const tag = (s: Session, serveNumber: 1 | 2, outcome?: ServeTag['outcome']): ServeTag => ({ id: s.id, serveNumber, ...(outcome ? { outcome } : {}), taggedAt: s.createdAt })

/** Six sessions, a flat first serve and a second serve each, the second's speed and type given. */
function basket(secondMs: number | undefined, secondType: ServeType = 'kick', landed = true) {
  const firsts = [0, 1, 2, 3, 4, 5].map((d) => served(d, 'flat', 70 + d, 38 + (d % 3) * 0.3))
  const seconds = [0, 1, 2, 3, 4, 5].map((d) => served(d, secondType, 62 + d, secondMs && secondMs + (d % 2) * 0.3))
  const firstOut = ['in', 'net', 'in', 'long', 'in', 'wide'] as const
  const tags = [
    ...firsts.map((s, i) => tag(s, 1, landed ? firstOut[i] : undefined)),
    ...seconds.map((s, i) => tag(s, 2, landed ? (i === 1 ? 'net' : 'in') : undefined)),
  ]
  return { sessions: [...firsts, ...seconds], tags }
}
const plain = (line = '') => line.replace(/\*\*/g, '')
const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

heading('First serves against second (S4.4)')

check('a kick second serve a fifth slower: each side’s own score, in-rate and speed, and the gap said beside a pro’s', () => {
  const { sessions, tags } = basket(30.4)
  const p = firstSecond(sessions, tags)!
  assert(p !== undefined, 'no pair')
  note(`${p.first.type} ${p.first.score} ${p.first.inRate?.inServes}/${p.first.inRate?.outcomes}; ${p.second.type} ${p.second.score} ${p.second.inRate?.inServes}/${p.second.inRate?.outcomes}; slower by ${p.slower?.toFixed(3)}`)
  assert(p.first.type === 'flat' && p.second.type === 'kick', 'each side’s type')
  assert(p.first.serves === 6 && p.second.serves === 6, 'each side’s count')
  // The latest session's typical score, each on its own type's bands, as the type table keeps it.
  assert(p.first.score === 75 && p.second.score === 67, `scores ${p.first.score} and ${p.second.score}`)
  assert(p.first.inRate?.inServes === 3 && p.first.inRate.outcomes === 6, 'the first serve’s in-rate')
  assert(p.second.inRate?.inServes === 5 && p.second.inRate.outcomes === 6, 'the second serve’s in-rate')
  assert(p.slower !== undefined && Math.abs(p.slower - 0.2) < 0.01 && !p.quicker, `slower by ${p.slower}`)
  const line = numberGapLine(p)!
  note(line)
  assert(line === 'Your second serve runs about a fifth slower than your first. A pro’s second serve runs about a sixth slower than their first.', line)
  assert(!/fault|too slow|should|better|worse/i.test(line), 'the gap reads as a grade')
})

check('speeds whose ranges overlap give no gap, and the pro’s still stands as a fact', () => {
  const p = firstSecond(...Object.values(basket(37.6, 'flat')) as [Session[], ServeTag[]])!
  assert(p.slower === undefined && !p.quicker, `overlap said slower ${p.slower}, quicker ${p.quicker}`)
  assert(numberGapLine(p) === 'Your two speeds overlap, so the gap between them is still unclear. A pro’s second serve runs about a sixth slower than their first.', numberGapLine(p)!)
})

check('a second serve clearly the faster is said plainly', () => {
  const p = firstSecond(...Object.values(basket(46, 'flat')) as [Session[], ServeTag[]])!
  assert(p.quicker === true && p.slower === undefined, 'a clearly faster second serve')
  assert(numberGapLine(p)!.startsWith('Your second serve is the quicker one. '), numberGapLine(p)!)
})

check('no second serves, no taps, a refused serve, or no speeds: nothing invented', () => {
  const { sessions, tags } = basket(30.4)
  assert(firstSecond(sessions, tags.filter((t) => t.serveNumber === 1)) === undefined, 'a pair with no second serves')
  assert(firstSecond(sessions, []) === undefined, 'a pair with no tags')
  // Under five taps a side, no in-rate: below that it is anecdote.
  const few = firstSecond(sessions, tags.map((t, i) => (t.serveNumber === 2 && i > 8 ? { ...t, outcome: undefined } : t)))!
  assert(few.second.inRate === undefined && few.first.inRate !== undefined, 'an in-rate from three taps')
  // A refused serve counts nowhere.
  const refused = sessions.map((s) => (tags.find((t) => t.id === s.id)?.serveNumber === 2 ? ({ ...s, triage: { status: 'rejected' } } as Session) : s))
  assert(firstSecond(refused, tags) === undefined, 'refused second serves made a pair')
  const unread = firstSecond(...Object.values(basket(undefined)) as [Session[], ServeTag[]])!
  assert(unread.second.speed === undefined && unread.slower === undefined && numberGapLine(unread) === undefined, 'a gap from no readings')
})

check('a pro’s gap, about 17% from the tour averages, reads as a sixth', () => {
  assert(PRO_SECOND_SLOWER > 0.15 && PRO_SECOND_SLOWER < 0.19 && shareInWords(PRO_SECOND_SLOWER) === 'a sixth', shareInWords(PRO_SECOND_SLOWER))
})

check('every line keeps the copy rules', () => {
  for (const ms of [30.4, 37.6, 46]) {
    const line = numberGapLine(firstSecond(...Object.values(basket(ms, ms === 30.4 ? 'kick' : 'flat')) as [Session[], ServeTag[]])!)!
    const issues = cueIssues(line)
    assert(issues.length === 0, `${line}: ${issues.join('; ')}`)
  }
})

heading('On Progress, out of the fold')

check('Progress sets the two side by side above “More detail”, every speed with “about”, said once', () => {
  const { sessions, tags } = basket(30.4)
  const markup = renderToStaticMarkup(createElement(Progress, { sessions, tags, onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }))
  const block = markup.indexOf('id="numbers-title"')
  const fold = markup.indexOf('progress-deeper')
  assert(block > 0 && fold > 0 && block < fold, 'the block isn’t above the fold')
  const shown = words(markup.slice(block, fold))
  note(shown.slice(0, 260))
  for (const said of ['First and second serves', 'First serve', '6 serves, flat', 'Second serve', '6 serves, kick', 'Speed, all sessions', plain(numberGapLine(firstSecond(sessions, tags)!))]) {
    assert(shown.includes(said), `the block lost “${said}”`)
  }
  const bare = [...shown.matchAll(/(\d{2,3})\s*(mph|km\/h)/g)].filter((m) => !/about|likely/i.test(shown.slice(Math.max(0, m.index! - 24), m.index)))
  assert(bare.length === 0, `bare speeds: ${bare.map((m) => m[0]).join(', ')}`)
  // The speed block no longer says the two speeds a second time.
  assert(!/second serves about/i.test(words(markup)), 'the two speeds said twice')
})

report()
