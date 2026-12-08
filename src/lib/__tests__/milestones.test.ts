/**
 * The milestone track (Summit S4.3, built at S1.3): reached only by serves
 * filed over time, each by a test the app already has, and nothing on the
 * track the player can't move toward.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { milestoneTrack, momentumLine, trackCount, trackSummary, type MilestoneId } from '../milestones'
import { buildProgress } from '../progress'
import { cueIssues } from '../analysis/voice'
import { CHECK_SERVES } from '../analysis/progressions'
import type { ServeTag, Session } from '../storage/db'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const DAY = 24 * 60 * 60 * 1000

interface Shape {
  overall?: number
  /** Faults on this serve: true named, false clean. */
  flaws?: Record<string, boolean>
  /** A speed reading, metres a second, ±5%. */
  ms?: number
  /** A basket swept with this gap between best and worst. */
  gap?: number
}

/** A saved report on day `day`, the `k`th serve of that trip. */
function serve(day: number, k: number, s: Shape = {}): Session {
  const overall = s.overall ?? 72
  return {
    id: `d${day}-${k}`,
    createdAt: day * 4 * DAY + k * 600_000,
    overall,
    serveType: 'flat',
    fundamentals: [],
    triage: { status: 'ok' },
    diagnosis: { flaws: Object.entries(s.flaws ?? {}).map(([flaw, detected]) => ({ flaw, detected, confidence: 1 })) },
    ...(s.ms === undefined ? {} : { speed: { speed: { ms: s.ms, low: s.ms * 0.95, high: s.ms * 1.05, samples: 6, span: 0.08, depthAngle: 3 } } }),
    ...(s.gap === undefined ? {} : { consistency: { serves: 4, score: 70, overallScores: [overall, overall - s.gap, overall - 2, overall - 1] } }),
  } as unknown as Session
}

/** A trip of `n` serves on day `day`, all shaped alike. */
const trip = (day: number, n: number, s: Shape = {}) => Array.from({ length: n }, (_, k) => serve(day, k, s))

const item = (sessions: Session[], id: MilestoneId, tags: ServeTag[] = []) => milestoneTrack(sessions, tags)?.items.find((m) => m.id === id)

heading('Each milestone, by the test it already has')

check('the 70 line: crossed by a typical serve, said with its day; the 85 line still ahead, by how far', () => {
  const sessions = [...trip(0, 3, { overall: 62 }), ...trip(1, 3, { overall: 66 }), ...trip(2, 3, { overall: 72 })]
  const solid = item(sessions, 'solid')
  assert(solid?.reached === true && solid.at === sessions[6].createdAt, `the 70 line: ${JSON.stringify(solid)}`)
  const strong = item(sessions, 'strong')
  assert(strong?.reached === false && /13 points below 85/.test(strong.line), `the 85 line: ${strong?.line}`)
  note(`${solid!.line} / ${strong!.line}`)
})

check('a line the player started above is not on the track', () => {
  const sessions = [...trip(0, 3, { overall: 79 }), ...trip(1, 3, { overall: 80 })]
  assert(item(sessions, 'solid') === undefined, 'a 70 line for a player who started at 79')
  assert(item(sessions, 'strong')?.reached === false, 'the 85 line is missing')
})

check('a trip of fewer than three serves never crosses a line', () => {
  const sessions = [...trip(0, 3, { overall: 62 }), ...trip(1, 2, { overall: 75 })]
  assert(item(sessions, 'solid')?.reached === false, 'two serves crossed the 70 line')
})

check(`a fault fixed: clean on its pass mark over two sessions, held now; one that came back is not fixed`, () => {
  const named = { toss_height: true }
  const clean = { toss_height: false }
  const fixed = [...trip(0, 4, { flaws: named }), ...trip(1, 3, { flaws: clean }), ...trip(2, 3, { flaws: clean })]
  const m = item(fixed, 'fixed')
  assert(m?.reached === true && /^Toss height fixed/.test(m.line), `a fixed fault: ${m?.line}`)
  note(m!.line)
  const back = [...fixed, ...trip(3, CHECK_SERVES, { flaws: named })]
  const again = item(back, 'fixed')
  assert(again?.reached === false, 'a fault that came back is still called fixed')
  note(again!.line)
})

check('no fault ever named: no fault on the track', () => {
  assert(item(trip(0, 3), 'fixed') === undefined, 'a fault to fix with none named')
})

check('clearly faster only when the ranges are apart', () => {
  const apart = [...trip(0, 3, { ms: 33 }), ...trip(1, 3, { ms: 40 })]
  const m = item(apart, 'faster')
  assert(m?.reached === true && m.at === apart[3].createdAt, `ranges apart: ${JSON.stringify(m)}`)
  const overlap = [...trip(0, 3, { ms: 36 }), ...trip(1, 3, { ms: 37.5 })]
  const o = item(overlap, 'faster')
  assert(o?.reached === false && o.near > 0, `ranges overlapping: ${JSON.stringify(o)}`)
  assert(item(trip(0, 3), 'faster') === undefined, 'a speed item with no readings')
  // A latest session clear below the first is not "inside its range" (S4.1).
  const slower = item([...trip(0, 3, { ms: 40 }), ...trip(1, 3, { ms: 33 })], 'faster')
  assert(slower?.reached === false && !slower.line.includes('inside the range'), `ranges apart, slower: ${slower?.line}`)
  assert(o?.line.includes('inside the range') === true, `an overlap lost its line: ${o?.line}`)
})

check('second serves: on the track only once they’re tagged, reached only when clearly more go in', () => {
  const sessions = [...trip(0, 10), ...trip(1, 10)]
  assert(item(sessions, 'secondIn') === undefined, 'a second-serve item with nothing tagged')
  const tag = (s: Session, inn: boolean): ServeTag => ({ id: s.id, serveNumber: 2, outcome: inn ? 'in' : 'out' }) as ServeTag
  const tags = [...sessions.slice(0, 10).map((s, i) => tag(s, i < 3)), ...sessions.slice(10).map((s, i) => tag(s, i < 10))]
  const m = item(sessions, 'secondIn', tags)
  assert(m?.reached === true, `3 of 10 then 10 of 10: ${JSON.stringify(m)}`)
  note(m!.line)
  const close = [...sessions.slice(0, 10).map((s, i) => tag(s, i < 6)), ...sessions.slice(10).map((s, i) => tag(s, i < 7))]
  assert(item(sessions, 'secondIn', close)?.reached === false, '6 of 10 then 7 of 10 was called clearly more')
})

check('the steadiest session: a later basket tighter than the first', () => {
  const tighter = [serve(0, 0, { gap: 20 }), serve(1, 0, { gap: 12 })]
  const m = item(tighter, 'steadier')
  assert(m?.reached === true && m.at === tighter[1].createdAt && /12 points/.test(m.line), `tighter: ${m?.line}`)
  const wider = [serve(0, 0, { gap: 12 }), serve(1, 0, { gap: 20 })]
  assert(item(wider, 'steadier')?.reached === false, 'a wider basket was the steadiest')
})

heading('The track')

check('the count, the newest reached and the closest not reached', () => {
  const sessions = [
    ...trip(0, 3, { overall: 62, ms: 33, flaws: { toss_height: true } }),
    ...trip(1, 3, { overall: 72, ms: 40, flaws: { toss_height: true } }),
    ...trip(2, 3, { overall: 74, ms: 40, flaws: { toss_height: false } }),
  ]
  const track = milestoneTrack(sessions)!
  note(`${trackCount(track)}: ${track.items.map((m) => `${m.name}${m.reached ? ' ✓' : ''}`).join(', ')}`)
  assert(trackCount(track) === `2 of ${track.items.length} reached`, trackCount(track))
  assert(track.items.length === 4, `${track.items.length} items: ${track.items.map((m) => m.id).join(', ')}`)
  assert(track.latest !== undefined && track.latest.reached, 'no newest reached')
  assert(track.closest !== undefined && !track.closest.reached, 'no closest')
  assert(track.closest!.id === 'fixed', `the closest is ${track.closest!.id}: 3 of 5 clean is nearer than 74 of 85`)
})

check('the track in one line: the count, then the next one by name (S4.3)', () => {
  const sessions = [
    ...trip(0, 3, { overall: 62, ms: 33, flaws: { toss_height: true } }),
    ...trip(1, 3, { overall: 72, ms: 40, flaws: { toss_height: true } }),
    ...trip(2, 3, { overall: 74, ms: 40, flaws: { toss_height: false } }),
  ]
  const track = milestoneTrack(sessions)!
  const line = trackSummary(track)
  note(line)
  assert(line === `2 of 4 reached; next: ${track.closest!.name}`, line)
  // A season on the way: nothing reached yet, and the next named.
  const early = milestoneTrack([...trip(0, 3, { overall: 60, ms: 33 }), ...trip(1, 3, { overall: 64, ms: 34 })])!
  assert(trackSummary(early).startsWith(`0 of ${early.items.length} reached; next: `), trackSummary(early))
  // Every one reached: the count alone, no next.
  const done = { ...track, reached: track.items.length, closest: undefined }
  assert(trackSummary(done) === `${track.items.length} of ${track.items.length} reached`, trackSummary(done))
})

check('one serve, or none: a track with nothing reached, or no track', () => {
  assert(milestoneTrack([]) === undefined, 'a track with no serves')
  const one = milestoneTrack([serve(0, 0, { overall: 60 })])
  assert(!one || one.reached === 0, 'one serve reached something')
})

check('every line keeps the copy rules', () => {
  const histories = [
    [...trip(0, 3, { overall: 62, ms: 33, gap: 20, flaws: { toss_height: true } }), ...trip(1, 3, { overall: 72, ms: 40, gap: 12, flaws: { toss_height: false } })],
    [...trip(0, 4, { overall: 80, ms: 36, gap: 12, flaws: { no_leg_drive: true } }), ...trip(1, 3, { overall: 81, ms: 37, gap: 14, flaws: { no_leg_drive: true } })],
  ]
  for (const h of histories) {
    for (const m of milestoneTrack(h)!.items) {
      assert(cueIssues(m.line).length === 0, `“${m.line}”: ${cueIssues(m.line).join(', ')}`)
      assert(!/[A-Za-z]'[A-Za-z]/.test(m.line + m.name), `a straight apostrophe: ${m.line}`)
    }
  }
})

heading('What moved, on Today (S1.4)')

check('never only “about where you started” when the speed or a fault clearly moved', () => {
  // Three trips a week apart at the same score: the score sat still, the speed did not.
  const still = [...trip(0, 3, { overall: 74, ms: 33 }), ...trip(2, 3, { overall: 74, ms: 36 }), ...trip(4, 3, { overall: 75, ms: 40 })]
  const form = buildProgress(still)!
  const line = momentumLine(form, milestoneTrack(still), 0)!
  note(line)
  assert(/^Clearly faster/.test(line) && line.includes('about where you started'), `the speed moved and the line says: ${line}`)
  assert(cueIssues(line).length === 0, `“${line}”: ${cueIssues(line).join(', ')}`)
  // With nothing else moved, the score's own line stands.
  const flat = [...trip(0, 3, { overall: 74 }), ...trip(2, 3, { overall: 74 }), ...trip(4, 3, { overall: 75 })]
  const plain = momentumLine(buildProgress(flat)!, milestoneTrack(flat), 0)!
  assert(plain.endsWith('about where you started.') && !/faster|fixed/.test(plain), plain)
})

check('a score that moved is said as the score; with no stretch yet, the closest milestone once something moved toward it', () => {
  const up = [...trip(0, 3, { overall: 62 }), ...trip(2, 3, { overall: 72 })]
  const said = momentumLine(buildProgress(up)!, milestoneTrack(up), 0)!
  assert(/62/.test(said) && /72/.test(said), `the score moved and the line says: ${said}`)
  const early = [...trip(0, 2, { flaws: { toss_height: true } }), ...trip(1, 2, { flaws: { toss_height: false } })]
  const closest = momentumLine(buildProgress(early)!, milestoneTrack(early), 0)
  note(String(closest))
  assert(closest === undefined || /Toss height/.test(closest), `the closest isn’t the fault moving: ${closest}`)
  const first = [serve(0, 0, { flaws: { toss_height: true } })]
  assert(momentumLine(buildProgress(first)!, milestoneTrack(first), 0) === undefined, 'a first serve got a milestone line over the streak')
})

check('Today says the momentum line, not the six-week line alone', () => {
  const home = fs.readFileSync('src/screens/Home.tsx', 'utf8')
  assert(home.includes('momentumLine(form, track, 0)') && !home.includes('sixWeekMilestone('), 'Today still says the six-week line on its own')
})

report()
