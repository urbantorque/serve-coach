/**
 * How the ball leaves the racket (Summit S4.8).
 *
 * The launch angle comes off the speed fit with its range (`serveSpeed.test.ts`
 * holds its accuracy). Here: the words never grade and never show a figure,
 * two types are compared only when their ranges sit apart, a damaged angle is
 * dropped at the door while the speed stays, and the report and Progress say
 * it where they should.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Progress from '../../screens/Progress'
import Report from '../../screens/Report'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { LAUNCH_FOOT, launchByType, launchLines, launchTypeLine, launchWords, type Launch } from '../launch'
import { normalise, type Session } from '../storage/db'
import type { ServeType } from '../storage/prefs'
import { cueIssues } from '../analysis/voice'
import { assert, check, heading, report } from '../analysis/__tests__/harness'

const NOW = Date.now()
const { frames: _f, ...rig } = sampleAnalysis()
void _f
let made = 0
const reading = (launch?: Launch) => ({ ms: 36, low: 34, high: 38, samples: 6, span: 0.08, depthAngle: 4, ...(launch ? { launch } : {}) })
function served(type: ServeType, launch?: Launch, refused = false): Session {
  const id = `la${made++}`
  return {
    ...normalise({ ...rig, id })!,
    createdAt: NOW - (100 - made) * 3_600_000,
    serveType: type,
    speed: { speed: reading(launch) },
    ...(refused ? { triage: { status: 'rejected' } } : {}),
  } as Session
}
const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')
const KICK: Launch = { deg: 3.5, low: -0.7, high: 7.7 }
const FLAT: Launch = { deg: -5.5, low: -9.7, high: -1.3 }

heading('How the ball leaves the racket, in words (S4.8)')

check('four bands, said without a figure, and every line the report can build passes the editor', () => {
  assert(launchWords(5) === 'rising' && launchWords(0) === 'about level' && launchWords(-4) === 'below level' && launchWords(-9) === 'well below level', 'a band out of place')
  const lines = new Set<string>([LAUNCH_FOOT])
  for (let deg = -12; deg <= 8; deg += 0.5) {
    for (const half of [0.5, 2, 4.5, 8]) for (const l of launchLines({ deg, low: deg - half, high: deg + half })) lines.add(l)
  }
  for (const line of lines) {
    const issues = cueIssues(line)
    assert(issues.length === 0, `"${line}": ${issues.join('; ')}`)
    assert(!/\d/.test(line), `a figure on screen: "${line}"`)
    assert(!/\b(good|bad|better|worse|too|should)\b/i.test(line), `a grade in "${line}"`)
  }
  const [said, range] = launchLines(FLAT)
  assert(said === 'It left the racket below level.' && range === 'Likely between well below level and about level.', `${said} ${range}`)
  assert(launchLines({ deg: -4, low: -5, high: -3 })[1] === 'Likely below level either way.', 'one band either way said as two')
})

check('two types compared only when their ranges sit apart, and a refused report counts nowhere', () => {
  const kicks = [served('kick', KICK), served('kick', KICK), served('kick', KICK)]
  const flats = [served('flat', FLAT), served('flat', FLAT)]
  const p = launchByType([...kicks, ...flats])
  assert(p?.higher.type === 'kick' && p.lower.type === 'flat' && p.higher.serves === 3, JSON.stringify(p))
  const line = launchTypeLine(p!)
  assert(line === 'Your kicks leave the racket higher than your flats.' && cueIssues(line).length === 0, line)
  for (const [a, b] of [['kick', 'flat'], ['slice', 'flat'], ['kick', 'slice']] as const) {
    assert(cueIssues(launchTypeLine({ higher: { type: a }, lower: { type: b } })).length === 0, `${a} over ${b}`)
  }
  // Overlapping ranges say nothing, whichever is higher.
  const near: Launch = { deg: 1, low: -2.5, high: 4.5 }
  assert(launchByType([...kicks, served('flat', near), served('flat', near)]) === undefined, 'overlapping ranges compared')
  // One flat with an angle is not a type's figure.
  assert(launchByType([...kicks, served('flat', FLAT), served('flat')]) === undefined, 'one reading stood for a type')
  // A refused report's angle counts nowhere.
  assert(launchByType([...kicks, served('flat', FLAT), served('flat', FLAT, true)]) === undefined, 'a refused report counted')
})

check('the door drops a damaged angle and keeps the speed and its path', () => {
  const path = [
    { t: 0, x: 0.5, y: 0.4 },
    { t: 0.01, x: 0.52, y: 0.41 },
    { t: 0.02, x: 0.54, y: 0.42 },
  ]
  const at = (launch: unknown) => normalise({ ...rig, id: `door${made++}`, speed: { speed: { ...reading(), path, ...(launch === undefined ? {} : { launch }) } } })?.speed
  const good = at(KICK)
  assert(Boolean(good && 'speed' in good && good.speed.launch?.deg === 3.5 && good.speed.path?.length === 3), JSON.stringify(good))
  for (const bad of [{ deg: 3, low: 4, high: 6 }, { deg: Number.NaN, low: 0, high: 1 }, { deg: '3', low: 0, high: 5 }, { deg: 0, low: -60, high: 60 }, 'up', null]) {
    const kept = at(bad)
    const r = kept && 'speed' in kept ? kept.speed : undefined
    assert(r !== undefined, `a bad angle took the speed with it: ${JSON.stringify(bad)}`)
    assert(r?.launch === undefined && !(r && 'launch' in r), `a bad angle kept: ${JSON.stringify(bad)}`)
    assert(r?.ms === 36 && r.path?.length === 3, 'the speed or its path went with the angle')
  }
  const none = at(undefined)
  assert(Boolean(none && 'speed' in none && !('launch' in none.speed)), 'a missing angle written in')
})

heading('Where it is said (S4.8)')

check('the report draws it under everything measured, with the reason it stays out of the score', () => {
  const a = sampleAnalysis()
  const html = renderToStaticMarkup(createElement(Report, { analysis: a, example: true, onBack: () => {}, onAnalyzeAnother: () => {} }))
  const text = words(html)
  assert(text.includes('Off the racket'), 'no launch block')
  assert(text.includes('It left the racket below level.') && text.includes(LAUNCH_FOOT), 'the lines or the reason missing')
  assert(/<svg[^>]*role="img"[^>]*aria-label="It left the racket below level\. Likely/.test(html), 'the picture has no words for a screen reader')
  assert(!/var\(--(lime|accent|good|bad|warn)/.test(html.slice(html.indexOf('Off the racket'), html.indexOf(LAUNCH_FOOT))), 'a status or action colour on a reading')
  const bare = { ...a, speed: { speed: reading() } }
  const without = words(renderToStaticMarkup(createElement(Report, { analysis: bare, example: true, onBack: () => {}, onAnalyzeAnother: () => {} })))
  assert(!without.includes('Off the racket'), 'a launch block with no angle')
})

check('Progress says the types apart under the table, and nothing when the ranges overlap', () => {
  const sessions = [served('kick', KICK), served('kick', KICK), served('flat', FLAT), served('flat', FLAT), served('flat', FLAT)]
  const props = { tags: [], onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }
  const text = words(renderToStaticMarkup(createElement(Progress, { sessions, ...props })))
  assert(text.includes('By serve type') && text.includes('Your kicks leave the racket higher than your flats.'), 'no type line on Progress')
  const near: Launch = { deg: -1, low: -4.5, high: 2.5 }
  const close = [served('kick', near), served('kick', near), served('flat', FLAT), served('flat', FLAT)]
  const quiet = words(renderToStaticMarkup(createElement(Progress, { sessions: close, ...props })))
  assert(quiet.includes('By serve type') && !quiet.includes('leave the racket'), 'overlapping ranges said apart on Progress')
})

report()
