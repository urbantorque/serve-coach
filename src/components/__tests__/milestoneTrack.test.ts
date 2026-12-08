/**
 * The milestone track on Today and Progress (Summit S4.3).
 *
 * Progress draws every stop by name with the next one's own line under it.
 * The phone's Today has no room for a row of named stops, so it says the
 * track in one line beside the stops as dots: "2 of 4 reached; next: …". A
 * laptop's Today draws the full track in its right pane, which this renderer
 * can't reach (it has no screen width), so that stays with the tour.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import Home from '../../screens/Home'
import Progress from '../../screens/Progress'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import { normalise, type ServeTag, type Session } from '../../lib/storage/db'
import { DEFAULTS } from '../../lib/storage/prefs'
import { milestoneTrack, trackSummary } from '../../lib/milestones'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const DAY = 86_400_000
const T0 = Date.now() - 60 * DAY
/** A stored rig serve, its speed in metres a second, ±6%. */
function served(id: string, at: number, ms: number): Session {
  const { frames: _f, ...rest } = sampleAnalysis(DEMO_DIALS.injury)
  void _f
  return { ...normalise({ ...rest, id })!, createdAt: at, speed: { speed: { ms, low: ms * 0.94, high: ms * 1.06, samples: 6, span: 0.08, depthAngle: 4 } } } as Session
}
// Five sessions a fortnight apart, three serves each, the speed climbing clear of the first.
const sessions = [0, 1, 2, 3, 4].flatMap((t) => [0, 1, 2].map((k) => served(`t${t}-${k}`, T0 + t * 12 * DAY + k * 3_600_000, 33 + t * 1.6)))
const season: { sessions: Session[]; tags: ServeTag[] } = { sessions, tags: [] }
const track = milestoneTrack(season.sessions, season.tags)!
const words = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

heading('The milestone track on Today and Progress (S4.3)')

check('the season has a track to draw, with one next', () => {
  note(trackSummary(track))
  assert(track.items.length > 1 && track.closest !== undefined, `track: ${trackSummary(track)}`)
})

check('the phone’s Today says the track in one line, beside its stops', () => {
  const today = renderToStaticMarkup(
    createElement(Home, {
      offlineReady: true,
      sessionsLoaded: true,
      prefs: DEFAULTS,
      onPrefs: noop,
      onFilm: noop,
      onOpen: noop,
      onShowHistory: noop,
      onShowSettings: noop,
      onShowProgress: noop,
      onShowExample: noop,
      onCheckDrill: noop,
      sessions: season.sessions,
      tags: season.tags,
    }),
  )
  assert(words(today).includes(`Milestones: ${trackSummary(track)}`), 'Today doesn’t say the track in one line')
  const dots = today.match(/<li class="milestone-dot[^"]*"/g) ?? []
  assert(dots.length === track.items.length, `${dots.length} dots for ${track.items.length} stops`)
  assert(dots.filter((d) => d.includes('is-reached')).length === track.reached, 'the filled dots aren’t the reached stops')
  assert(dots.filter((d) => d.includes('is-next')).length === 1, 'not one next dot')
})

check('Progress keeps every stop by name, and calls the closest one next', () => {
  const page = words(renderToStaticMarkup(createElement(Progress, { sessions: season.sessions, tags: season.tags, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop })))
  for (const m of track.items) assert(page.includes(m.name), `Progress lost the stop “${m.name}”`)
  assert(page.includes(`Next: ${track.closest!.line}`), 'Progress doesn’t call the closest one next')
})

report()
