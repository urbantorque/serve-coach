/**
 * The comparison under the report's fix (Teach Wave 2).
 *
 * The owner couldn't tell what "Your trophy, side by side" was showing, or why
 * "You" wasn't their own body. This holds what the comparison says and draws:
 * what it is next to and what to look at (T2.1).
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { normalise, type Session } from '../../lib/storage/db'
import { swingOf } from '../../lib/figure/swing'
import { momentChecks } from '../../lib/lookFor'
import { keyframesFromTrack } from '../../lib/storage/poseTrack'
import Report from '../../screens/Report'
import SideBySide from '../../screens/report/SideBySide'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

const landing = (): Session => normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, '’').replace(/\s+/g, ' ')

heading('What it is, and what to look at (T2.1)')

check('the heading says what the serve is next to, and a line says what to look at, from this serve', () => {
  const serve = landing()
  const html = renderToStaticMarkup(createElement(Report, { analysis: serve, onBack: noop, onAnalyzeAnother: noop }))
  const text = words(html.slice(html.indexOf('class="side"'), html.indexOf('</section>', html.indexOf('class="side"'))))
  assert(text.includes('Your racket drop next to a good serve'), `the heading: ${text.slice(0, 80)}`)
  assert(text.includes('Look at hitting elbow at drop. Yours: arm swings straight. A good serve: arm folded in an L.'), 'no line of what to look at')
  assert(text.includes('A good serve, from a lab'), 'the good serve isn’t named as a lab’s beside it')
  note(text.slice(0, 220))
})

check('no line to look at when the fix’s row is in its band, or the serve beside it isn’t a good one', () => {
  const serve = landing()
  const swing = swingOf(serve)!
  const props = { swing, moment: 'drop' as const, label: 'Racket drop', work: [], racket: 'right' as const, checks: momentChecks(serve.fundamentals, 'drop') }
  const none = words(renderToStaticMarkup(createElement(SideBySide, props)))
  assert(!none.includes('Look at'), 'a line to look at with no row given')
  const look = { label: 'Hitting elbow at drop', readout: 'Arm swings straight', target: 'Arm folded in an L' }
  const withBest = words(renderToStaticMarkup(createElement(SideBySide, { ...props, look, best: { ...serve, id: 'serve-best', createdAt: serve.createdAt - 86_400_000 } })))
  assert(withBest.includes('Compare it with:') && withBest.includes('A good serve') && withBest.includes('Your best'), 'the choices don’t say what they are')
})

heading('Your own video on the left (T2.2)')

/** The comparison's left picture and its caption, as the report draws them. */
function leftCell(analysis: Session, kept?: { url: string }): { stage: string; caption: string } {
  const html = renderToStaticMarkup(createElement(Report, { analysis, kept, onBack: noop, onAnalyzeAnother: noop }))
  const side = html.slice(html.indexOf('class="side"'))
  const cell = side.slice(side.indexOf('class="side-cell"'), side.indexOf('</figure>'))
  return { stage: cell, caption: words(cell.slice(cell.indexOf('<figcaption>'))) }
}

check('with the clip kept, the left picture is the player’s own frame, said as theirs', () => {
  const { stage, caption } = leftCell(landing(), { url: 'blob:kept' })
  assert(stage.includes('class="stage-video"') && stage.includes('src="blob:kept"'), 'the left picture isn’t the player’s clip')
  assert(caption.includes('You, from your video'), `the caption: ${caption}`)
})

check('with no clip, or nothing to place the body on it, the tracked body, and the caption says which', () => {
  const none = leftCell(landing())
  assert(!none.stage.includes('stage-video') && none.stage.includes('as the tracked body'), 'no clip, and not the tracked body')
  // A report pruned to its six poses: a body to draw, nothing to place it on the clip with.
  const kept = landing()
  const bare = leftCell({ ...kept, track: undefined, poses: keyframesFromTrack(kept.track, kept.phases) }, { url: 'blob:kept' })
  assert(!bare.stage.includes('stage-video'), 'a clip with no body placed on it was drawn')
  assert(bare.caption.includes('You, as tracked'), `a kept clip not used isn’t said: ${bare.caption}`)
})

report()
