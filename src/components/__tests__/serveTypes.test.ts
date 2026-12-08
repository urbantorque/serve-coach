/**
 * Each serve's type, told once and changed in one tap (Summit S4.2), on a mixed
 * basket: a flat server who has taken up the kick.
 *
 * The type is the player's telling, never read from the video. What this holds
 * is that everything built on it keeps the types apart: the speed chart draws
 * each type, nothing calls taking up the kick a slump, the table on Progress
 * sets each type's score, in-rate and speed side by side on its own rules, and
 * the court screen changes a fresh serve's type in one tap where the report
 * does, with the report's own words.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Progress from '../../screens/Progress'
import Glance from '../../screens/Glance'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { normalise, type ServeTag, type Session } from '../../lib/storage/db'
import { buildProgress } from '../../lib/progress'
import { typeSplit } from '../../lib/typeSplit'
import { milestoneTrack } from '../../lib/milestones'
import type { ServeType } from '../../lib/storage/prefs'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const DAY = 86_400_000
const T0 = new Date(2026, 9, 10, 10).getTime()

/** A stored serve of this type, with this speed in metres a second, ±6%. */
function served(id: string, at: number, type: ServeType, ms: number): Session {
  const { frames: _f, ...rest } = sampleAnalysis(DEMO_DIALS.injury)
  void _f
  const s = { ...normalise({ ...rest, id })!, createdAt: at, serveType: type }
  return { ...s, speed: { speed: { ms, low: ms * 0.94, high: ms * 1.06, samples: 6, span: 0.08, depthAngle: 4 } } } as Session
}

/** Sessions a fortnight apart, each a list of serves an hour apart. */
const basket = (trips: [ServeType, number][][]) => trips.flatMap((list, t) => list.map(([type, ms], k) => served(`t${t}-${k}`, T0 + t * 14 * DAY + k * 3_600_000, type, ms)))

// About 85 mph flat and 69 kick, each steady on its own.
const mixed = basket([
  [['flat', 38], ['flat', 38.2], ['flat', 37.9]],
  [['flat', 38.4], ['flat', 38.1], ['flat', 38.3]],
  [['kick', 31], ['kick', 31.3], ['kick', 30.8]],
  [['flat', 38.5], ['kick', 31.2], ['flat', 38.2], ['kick', 31]],
  [['kick', 31.1], ['kick', 31.4], ['kick', 30.9]],
])
// Where they landed, tapped: a third of the flats in the net, the kicks in.
const tags: ServeTag[] = mixed.map((s, i) => ({ id: s.id, outcome: s.serveType === 'flat' ? (i % 3 === 0 ? 'net' : 'in') : i === 9 ? 'long' : 'in', taggedAt: s.createdAt }) as ServeTag)

const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
const page = renderToStaticMarkup(createElement(Progress, { sessions: mixed, tags, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
const said = words(page)

heading('A mixed basket on Progress (S4.2)')

check('the speed chart draws each type, named, and neither moved', () => {
  assert(said.includes('Flat serves') && said.includes('Kick serves'), 'the charts are not named by type')
  const charts = [...page.matchAll(/aria-label="Typical first (\w+) serve speed each time you played/g)].map((m) => m[1])
  assert(charts.sort().join() === 'flat,kick', `charts: ${charts.join() || 'none'}`)
  assert(!/than when you started|since you started: about|than your last time on court/.test(said), 'taking up the kick was called a change of speed')
  assert(said.includes('by type, in'), 'the chart’s caption doesn’t say it is by type')
})

check('the table sets each type’s score, in-rate and speed side by side, on its own rules', () => {
  const rows = typeSplit(mixed, tags)
  assert(rows.length === 2 && rows.every((r) => r.serves === 8), `rows ${JSON.stringify(rows.map((r) => [r.type, r.serves]))}`)
  for (const r of rows) {
    const own = buildProgress(mixed.filter((s) => s.serveType === r.type), r.type)
    assert(r.score === own?.latestTrip.overall, `${r.type}'s score ${r.score} is not its own type's ${own?.latestTrip.overall}`)
    assert(r.inRate !== undefined && r.speed !== undefined, `${r.type} lost its in-rate or speed`)
  }
  assert(said.includes('By serve type') && said.includes('In, from your taps'), 'the table isn’t on Progress')
  const flat = rows.find((r) => r.type === 'flat')!
  const kick = rows.find((r) => r.type === 'kick')!
  assert(said.includes(`${flat.inRate!.inServes} of ${flat.inRate!.outcomes}`) && said.includes(`${kick.inRate!.inServes} of ${kick.inRate!.outcomes}`), 'the in-rates aren’t in the table')
  note(`flat: in ${flat.inRate!.inServes} of ${flat.inRate!.outcomes}; kick: in ${kick.inRate!.inServes} of ${kick.inRate!.outcomes}`)
  const table = page.slice(page.indexOf('By serve type'))
  assert((table.match(/about \d+\u00a0(mph|km\/h)/g) ?? []).length >= 2, 'a speed in the table without “about”')
})

check('one type is no table: the rest of Progress is already it', () => {
  const flats = mixed.filter((s) => s.serveType === 'flat')
  assert(typeSplit(flats, tags).length === 0, 'a table of one type')
  const one = renderToStaticMarkup(createElement(Progress, { sessions: flats, tags, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))
  assert(!one.includes('By serve type') && !/<h3[^>]*>Flat serves/.test(one), 'one type was split')
})

check('going back to the flat serve after kicks is no milestone', () => {
  const back = basket([
    [['kick', 31], ['kick', 31.2]],
    [['flat', 38], ['flat', 38.3]],
  ])
  const faster = milestoneTrack(back, [])?.items.find((m) => m.id === 'faster')
  assert(faster?.reached === false, 'a change of serve was called clearly faster')
})

heading('The court screen changes it in one tap (S4.2)')

const live = sampleAnalysis()
const glance = (pick?: (t: ServeType) => void) =>
  renderToStaticMarkup(createElement(Glance, { analysis: live, onOpenReport: noop, onBack: noop, onTagServe: noop, onTagOutcome: noop, onPickServeType: pick }))

check('a fresh serve shows its type, pressed, beside the other two, in the report’s words', () => {
  const out = glance(noop)
  assert(out.includes('Judged as'), 'no type row')
  const pressed = [...out.matchAll(/aria-pressed="true"[^>]*>(Flat|Kick|Slice)</g)].map((m) => m[1])
  assert(pressed.length === 1 && pressed[0].toLowerCase() === live.serveType, `pressed: ${pressed.join() || 'none'}, judged as ${live.serveType}`)
  for (const t of ['Flat', 'Kick', 'Slice']) assert(new RegExp(`>${t}</button>`).test(out), `${t} is not a chip`)
})

check('a reopened report, with no frames to re-score, has no row', () => {
  assert(!glance(undefined).includes('Judged as'), 'a type was offered that can’t be applied')
})

report()
