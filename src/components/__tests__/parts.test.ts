/**
 * The parts no test mounted (Summit S5.3).
 *
 * `FramingCheck`, `PosePlayer`, `TrackPlayer` and `StoragePanel` were imported
 * by no test: a throw in any of their render paths reached a player first.
 * Each is rendered here the way `render.test.ts` renders a screen, with
 * `renderToStaticMarkup` and the engine's own sample serve, so a throw fails a
 * check, and what each state shows is read back. Effects, refs and taps stay
 * out of reach, as that file says; the viewfinder's states that only a camera
 * reaches are read from the parts that draw them: the blocked screen, and the
 * record button's and foot line's words.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import FramingCheck, { BlockedFilm } from '../FramingCheck'
import PosePlayer from '../PosePlayer'
import TrackPlayer from '../TrackPlayer'
import StoragePanel from '../StoragePanel'
import { PREVIEW_BLOCK_CUE, type PreviewBlock } from '../../lib/framing/access'
import { filmFoot, recordLabel } from '../../lib/framing/filmLines'
import { MAX_PRACTICE_SECONDS } from '../../lib/framing/practice'
import { replayFrom } from '../../lib/storage/poseTrack'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const noop = () => {}
const html = (node: Parameters<typeof renderToStaticMarkup>[0]): string => renderToStaticMarkup(node)
/** What a reader sees: the markup without its tags, its entities read. */
const text = (markup: string) => markup.replace(/<[^>]+>/g, '').replace(/&#x27;/g, '’').replace(/&amp;/g, '&')
/** The cue's own words, without the bold marks the editor writes them with. */
const words = (cue: string) => cue.replace(/\*\*/g, '')

/** Render with a phone's or a desk's window and a recorder that can record, as a browser would have. */
function asBrowser<T>(opts: { coarse: boolean; recorder: boolean }, run: () => T): T {
  const g = globalThis as Record<string, unknown>
  const keys = ['localStorage', 'window', 'MediaRecorder'] as const
  const before = keys.map((k) => [k, k in g, g[k]] as const)
  g.localStorage = { getItem: () => null, setItem: noop, removeItem: noop }
  g.window = { matchMedia: (q: string) => ({ matches: opts.coarse && q === '(pointer: coarse)' }) }
  if (opts.recorder) g.MediaRecorder = { isTypeSupported: () => true }
  else delete g.MediaRecorder
  try {
    return run()
  } finally {
    for (const [k, had, v] of before) {
      if (had) g[k] = v
      else delete g[k]
    }
  }
}

heading('The viewfinder, in each state it can be in (S5.3)')

check('a camera that can’t open says why, and offers the camera app only where it helps', () => {
  const blocks = Object.keys(PREVIEW_BLOCK_CUE) as PreviewBlock[]
  assert(blocks.length === 6, `expected six blocks, have ${blocks.length}`)
  const helps = new Set<PreviewBlock>(['unsupported', 'denied', 'missing', 'unknown'])
  for (const block of blocks) {
    const out = html(createElement(BlockedFilm, { block, onCameraApp: noop, onPick: noop }))
    assert(text(out).includes(words(PREVIEW_BLOCK_CUE[block])), `${block}: the reason isn’t said`)
    assert(out.includes('role="status"'), `${block}: a screen reader isn’t told`)
    assert(out.includes('Film with your camera app') === helps.has(block), `${block}: the camera app is offered where it ${helps.has(block) ? 'helps' : 'can’t'}`)
    assert(text(out).includes('Pick a video from this') && text(out).includes('either way'), `${block}: no file picker, or no word on where the video stays`)
    // With neither way round passed, nothing offers one.
    const bare = html(createElement(BlockedFilm, { block }))
    assert(!bare.includes('<button'), `${block}: offered a way round it wasn’t given`)
  }
})

check('the first screen says nothing records yet, on a phone and on a desk', () => {
  for (const coarse of [true, false]) {
    const out = asBrowser({ coarse, recorder: true }, () => html(createElement(FramingCheck, { onRecorded: noop, onClose: noop, onPick: noop })))
    const said = text(out)
    assert(said.includes('Nothing records until you press record.'), 'the first screen no longer says nothing records')
    assert(said.includes('Swing') && said.includes('Speed'), 'no choice between filming the swing and the speed')
    // On court the record button starts hands-free; at a desk it records.
    const label = coarse ? 'Start hands-free' : 'Record the serve'
    assert(out.includes(`aria-label="${label}"`), `${coarse ? 'a phone' : 'a desk'}: the record button doesn’t say “${label}”`)
    assert(out.includes('aria-label="Close the camera"') && said.includes('Upload'), 'no way out, or no upload, beside the record button')
    assert(!out.includes('role="dialog"'), 'the rules showed to a player who has seen them')
  }
})

check('with no recorder, there is no record button; the rules show on a first visit', () => {
  const none = asBrowser({ coarse: true, recorder: false }, () => html(createElement(FramingCheck, { onRecorded: noop, onPick: noop })))
  assert(none.includes('film-record--none') && !none.includes('aria-label="Start hands-free"'), 'a browser that can’t record was given a record button')
  const first = asBrowser({ coarse: true, recorder: true }, () => html(createElement(FramingCheck, { onRecorded: noop, onPick: noop, firstTime: true, onSeenRules: noop })))
  assert(first.includes('role="dialog"') && text(first).includes('Before you film') && text(first).includes('Got it'), 'a first visit doesn’t show the rules')
  assert(text(first).includes('Upload a video instead'), 'the rules hide the upload')
  const target = asBrowser({ coarse: true, recorder: true }, () => html(createElement(FramingCheck, { onRecorded: noop, target: 'Toss and point' })))
  assert(text(target).includes('Checking Toss and point. Film six serves of this drill.'), 'a drill being checked isn’t said')
})

check('the record button and the line under it say each state', () => {
  const states = [
    { recording: false, counting: false, practice: false, handsFree: false, label: 'Record the serve', foot: 'Nothing records until you press record.' },
    { recording: false, counting: false, practice: false, handsFree: true, label: 'Start hands-free', foot: 'Nothing records until you press record.' },
    { recording: false, counting: true, practice: false, handsFree: true, label: 'Cancel the countdown', foot: 'Nothing records until you press record.' },
    { recording: true, counting: false, practice: false, handsFree: true, label: 'Stop and check this serve', foot: 'I stop by myself once the serve is over.' },
    { recording: true, counting: false, practice: false, handsFree: false, label: 'Stop and check this serve', foot: 'Recording. Serve, then stop.' },
    { recording: false, counting: false, practice: true, handsFree: true, label: 'Record a whole practice', foot: 'Nothing records until you press record.' },
    { recording: true, counting: false, practice: true, handsFree: true, label: 'Stop and check this practice', foot: `Serve as many as you like, then stop (up to ${MAX_PRACTICE_SECONDS / 60} minutes).` },
  ]
  for (const s of states) {
    assert(recordLabel(s) === s.label, `${JSON.stringify(s)}: “${recordLabel(s)}”`)
    const foot = filmFoot({ ...s, warming: false, serveCount: 1 })
    assert(foot.includes(s.foot), `${JSON.stringify(s)}: “${foot}”`)
  }
  assert(filmFoot({ warming: false, recording: true, practice: false, handsFree: true, serveCount: 6 }).includes('once 6 serves are over'), 'a basket of six isn’t counted in the line')
  assert(filmFoot({ warming: true, recording: false, practice: false, handsFree: true, serveCount: 1 }).includes('It only downloads once.'), 'the download doesn’t say it happens once')
})

heading('The players (S5.3)')

const serve = sampleAnalysis()

check('the clip player draws the clip, its controls and its moments, and the studio only when asked', () => {
  const out = html(createElement(PosePlayer, { videoUrl: 'blob:clip', analysis: serve }))
  assert(out.includes('<video') && out.includes('blob:clip'), 'the clip isn’t on the page')
  assert(out.includes('aria-label="Position in the serve"'), 'no scrubber')
  assert(/aria-label="(Play|Pause)"/.test(out), 'no play button')
  for (const phase of serve.phases) assert(out.includes(`data-phase="${phase.id}"`) || text(out).toLowerCase().includes(phase.id), `the ${phase.id} moment isn’t offered`)
  assert(!out.includes('aria-label="Zoom in"'), 'the studio’s tools drew without being asked for')
  const studio = html(createElement(PosePlayer, { videoUrl: 'blob:clip', analysis: serve, tools: true, marks: [], onMarks: noop }))
  assert(studio.includes('aria-label="Zoom in"') && text(studio).includes('Save still'), 'the studio’s tools are missing when asked for')
  note(`${serve.phases.length} moments, ${(out.match(/<button/g) ?? []).length} buttons`)
})

check('the tracked replay draws the body, its controls and its moments, and the studio only when asked', () => {
  const replay = replayFrom(serve.track)
  assert(replay !== undefined && serve.track !== undefined, 'the sample serve carries no track to replay')
  const props = { track: serve.track!, replay: replay!, phases: serve.phases, racket: serve.handedness, bodyHeight: serve.scale?.bodyHeight, fundamentals: serve.fundamentals }
  const out = html(createElement(TrackPlayer, props))
  assert(out.includes('<canvas'), 'the body has nowhere to be drawn')
  assert(out.includes('aria-label="Position in the serve"') && /aria-label="(Play|Pause)"/.test(out), 'no scrubber or play button')
  assert(out.includes('tracked body'), 'the replay doesn’t say what it is to a screen reader')
  assert(!out.includes('Plus and minus zoom'), 'the studio’s keys are said without the studio')
  const studio = html(createElement(TrackPlayer, { ...props, tools: true }))
  assert(studio.includes('Plus and minus zoom'), 'the studio’s keys aren’t said with the studio')
})

heading('Keeping your history (S5.3)')

check('the storage panel says what export and import will do, for none, one and many serves', () => {
  const none = html(createElement(StoragePanel, { count: 0, onImported: noop }))
  assert(text(none).includes('Nothing to export yet') && /disabled=""[^>]*>[^]*?Nothing to export yet/.test(none), 'an empty history offers an export')
  assert(text(html(createElement(StoragePanel, { count: 1, onImported: noop }))).includes('Export 1 serve'), 'one serve isn’t said as one')
  const many = html(createElement(StoragePanel, { count: 23, onImported: noop }))
  const said = text(many)
  assert(said.includes('Export 23 serves') && said.includes('Import from a file'), 'the two ways to keep a history aren’t offered')
  assert(said.includes('The export is one file with your scores and photos of you serving.'), 'what the file holds isn’t said before the tap')
  assert(many.indexOf('photos of you serving') < many.indexOf('Export 23 serves'), 'what the file holds is said after the button')
  assert(many.includes('accept="application/json,.json"'), 'the import takes files it can’t read')
  assert(!many.includes('storage-outcome'), 'an outcome showed before anything was tried')
})

report()
