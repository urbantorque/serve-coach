/**
 * Where in the box, from the player's taps (Summit S4.6).
 *
 * A serve tapped in can say wide, body or down the T. The tap is kept only
 * beside "in", survives a backup's door, and Progress draws the taps in a
 * service box by serve number and type, saying once that they are taps.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Progress from '../../screens/Progress'
import Glance from '../../screens/Glance'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { landingLabel, landingSplit } from '../landing'
import { normalise, normaliseServeTag, withServeTag, type ServePlacement, type ServeTag, type Session } from '../storage/db'
import type { ServeType } from '../storage/prefs'
import { cueIssues } from '../analysis/voice'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const NOW = Date.now()
const { frames: _f, ...rig } = sampleAnalysis(DEMO_DIALS.injury)
void _f
let made = 0
function served(type: ServeType = 'flat'): Session {
  const id = `ld${made++}`
  return { ...normalise({ ...rig, id })!, createdAt: NOW - (100 - made) * 3_600_000, serveType: type } as Session
}
const tapped = (s: Session, serveNumber: 1 | 2 | undefined, placement?: ServePlacement, outcome: ServeTag['outcome'] = 'in'): ServeTag => ({
  id: s.id,
  ...(serveNumber ? { serveNumber } : {}),
  outcome,
  ...(placement ? { placement } : {}),
  taggedAt: s.createdAt,
})
const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

/** Eight flat first serves, six kick second serves, each tapped in with where. */
function basket() {
  const firsts = Array.from({ length: 8 }, () => served('flat'))
  const seconds = Array.from({ length: 6 }, () => served('kick'))
  const one: ServePlacement[] = ['t', 't', 'wide', 'body', 't', 'wide', 't', 'body']
  const two: ServePlacement[] = ['body', 'body', 'wide', 'body', 't', 'body']
  const tags = [...firsts.map((s, i) => tapped(s, 1, one[i])), ...seconds.map((s, i) => tapped(s, 2, two[i]))]
  return { sessions: [...firsts, ...seconds], tags }
}

heading('Where in the box, the tap (S4.6)')

check('kept only beside “in”: a tap of long clears it, and taking “in” back takes it too', () => {
  const s = served()
  const a = withServeTag(undefined, s.id, { outcome: 'in' }, 1)
  const b = withServeTag(a, s.id, { placement: 't' }, 2)
  assert(b?.placement === 't' && b.outcome === 'in', JSON.stringify(b))
  assert(withServeTag(b, s.id, { serveNumber: 2 }, 3)?.placement === 't', 'a serve-number tap cleared where in the box')
  assert(withServeTag(b, s.id, { placement: undefined }, 3)?.placement === undefined, 'a second tap didn’t take it back')
  assert(withServeTag(b, s.id, { outcome: 'long' }, 3)?.placement === undefined, 'a long serve kept a place in the box')
  assert(withServeTag(b, s.id, { outcome: undefined }, 3) === undefined, 'taking “in” back left a row')
  assert(withServeTag(undefined, s.id, { placement: 'wide' }, 1) === undefined, 'a place in the box with no “in” was stored')
})

check('a backup’s door keeps a good tap and drops a bad one, without losing the rest of the row', () => {
  const ok = normaliseServeTag({ id: 'a', outcome: 'in', placement: 'body', serveNumber: 1, taggedAt: 5 })
  assert(ok?.placement === 'body' && ok.serveNumber === 1, JSON.stringify(ok))
  const odd = normaliseServeTag({ id: 'b', outcome: 'in', placement: 'centre', taggedAt: 5 })
  assert(odd !== undefined && odd.placement === undefined && odd.outcome === 'in', JSON.stringify(odd))
  const out = normaliseServeTag({ id: 'c', outcome: 'net', placement: 't', taggedAt: 5 })
  assert(out?.outcome === 'net' && out.placement === undefined, JSON.stringify(out))
  const plain = normaliseServeTag({ id: 'd', outcome: 'in', taggedAt: 5 })
  assert(plain !== undefined && !('placement' in plain), 'an old tag grew a field')
})

heading('Where in the box, the picture')

check('split by serve number and type, each from its own taps, and only past five', () => {
  const { sessions, tags } = basket()
  const groups = landingSplit(sessions, tags)
  note(groups.map((g) => `${landingLabel(g)}: ${g.counts.wide} wide, ${g.counts.body} body, ${g.counts.t} T`).join(' | '))
  assert(groups.length === 2, `${groups.length} boxes`)
  const [first, second] = groups
  assert(first.serveNumber === 1 && first.type === 'flat' && first.total === 8, 'the first serves’ box')
  assert(first.counts.t === 4 && first.counts.wide === 2 && first.counts.body === 2, JSON.stringify(first.counts))
  assert(second.serveNumber === 2 && second.type === 'kick' && second.counts.body === 4, JSON.stringify(second))
  assert(landingLabel(first) === 'First serves, flat · 8 taps', landingLabel(first))
  // Four taps is an anecdote, a refused serve counts nowhere, and a stray place beside a miss is no tap.
  assert(landingSplit(sessions, tags.slice(0, 4)).length === 0, 'a box from four taps')
  const refused = sessions.map((s, i) => (i < 4 ? ({ ...s, triage: { status: 'rejected' } } as Session) : s))
  assert(landingSplit(refused, tags).find((g) => g.serveNumber === 1) === undefined, 'refused serves made a box')
  const stray = tags.map((t, i) => (i < 6 ? { ...t, outcome: 'long' as const } : t))
  assert(landingSplit(sessions, stray).find((g) => g.serveNumber === 1) === undefined, 'a place beside a miss was counted')
})

check('Progress draws a box for each, with a text version, and says once that they are taps', () => {
  const { sessions, tags } = basket()
  const markup = renderToStaticMarkup(createElement(Progress, { sessions, tags, onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }))
  const text = words(markup)
  assert(text.includes('Where in the box, from your taps'), 'no block')
  assert(markup.includes('aria-label="First serves, flat · 8 taps: 2 wide, 2 at the body, 4 down the T, from your taps"'), 'the first serves’ box has no text version')
  assert((markup.match(/class="landing-box"/g) ?? []).length === 2, 'not two boxes')
  assert((text.match(/can’t see the bounce/g) ?? []).length === 1, 'the bounce said other than once')
  const bare = renderToStaticMarkup(createElement(Progress, { sessions, tags: tags.map(({ placement: _p, ...t }) => t), onLogDrill: () => {}, onUndoDrill: () => {}, seeded: false, onBack: () => {} }))
  assert(!bare.includes('landing-title'), 'a box with no taps behind it')
})

check('the court screen asks where in the box only once the serve is tapped in', () => {
  const s = served()
  const glance = (outcome?: ServeTag['outcome'], placement?: ServePlacement) =>
    renderToStaticMarkup(
      createElement(Glance, {
        analysis: { ...rig, id: s.id },
        onRecordAnother: () => {},
        onOpenReport: () => {},
        onTagOutcome: () => {},
        outcome,
        placement,
        onTagPlacement: () => {},
        onBack: () => {},
      } as never),
    )
  assert(!glance().includes('Where in the box?') && !glance('net').includes('Where in the box?'), 'asked before the serve went in')
  const asked = glance('in', 't')
  assert(asked.includes('Where in the box?'), 'not asked on a serve tapped in')
  assert(/aria-pressed="true"[^>]*>Down the T</.test(asked), 'the tapped place isn’t pressed')
})

check('every line keeps the copy rules', () => {
  for (const line of ['The camera can’t see the bounce, so these are the spots you tapped.', landingLabel(landingSplit(...Object.values(basket()) as [Session[], ServeTag[]])[0])]) {
    const issues = cueIssues(line)
    assert(issues.length === 0, `${line}: ${issues.join('; ')}`)
  }
})

report()
