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
import { rowParts, swingOf } from '../../lib/figure/swing'
import { momentChecks } from '../../lib/lookFor'
import { measuredSpan } from '../../lib/analysis/fixPlan'
import { frameAfter, spanOf } from '../../lib/figure/realTime'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { keyframesFromTrack } from '../../lib/storage/poseTrack'
import Report from '../../screens/Report'
import { SAMPLE_SOURCE } from '../../lib/sampleServe'
import SideBySide from '../../screens/report/SideBySide'
import { secondsSaid } from '../../lib/spokenTime'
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
  assert(text.includes('Look at your elbow in the racket drop. Yours: arm swings straight. A good serve: arm folded in an L.'), 'no line of what to look at')
  // A plain caption, with where it comes from a tap away (Voice V1.1), and no colour key or lab note glued on.
  assert(/A good serve<\/(button|span)>/.test(html) && html.includes('aria-controls'), 'the good serve’s caption has no meaning to open')
  assert(!/from a lab|Coral is|captured in a lab/.test(text), 'the comparison still glues its source or colour key into its lines')
  note(text.slice(0, 220))
})

check('no line to look at when the fix’s row is in its band, or the serve beside it isn’t a good one', () => {
  const serve = landing()
  const swing = swingOf(serve)!
  const props = { swing, moment: 'drop' as const, label: 'Racket drop', work: [], racket: 'right' as const, checks: momentChecks(serve.fundamentals, 'drop') }
  const none = words(renderToStaticMarkup(createElement(SideBySide, props)))
  assert(!none.includes('Look at'), 'a line to look at with no row given')
  const look = { label: 'Your elbow in the racket drop', readout: 'Arm swings straight', target: 'Arm folded in an L' }
  const withBest = words(renderToStaticMarkup(createElement(SideBySide, { ...props, look, best: { ...serve, id: 'serve-best', createdAt: serve.createdAt - 86_400_000 } })))
  assert(withBest.includes('Compare it with:') && withBest.includes('A good serve') && withBest.includes('Your best'), 'the choices don’t say what they are')
})

heading('A timing fault gets a timing picture (T2.5)')

check('on the rig’s slow-after-trophy dial, two bars give each serve’s own time, said as a player would', () => {
  const slow = sampleAnalysis({ trophyHitchSeconds: 0.3 }, undefined, 60)
  const quick = sampleAnalysis({}, undefined, 60)
  const timing = measuredSpan('loadRatio/high', slow)!
  const at = (a: typeof slow, id: string) => a.phases.find((p) => p.id === id)!.t
  // The bar is the engine's own timing, to within a frame.
  assert(Math.abs(timing.seconds - (at(slow, 'contact') - at(slow, 'trophy'))) < 1 / 60, `the bar says ${timing.seconds}`)
  const done = { ...normalise({ ...quick, frames: undefined, id: 'serve-quick' })!, createdAt: Date.now() - 86_400_000 }
  const html = renderToStaticMarkup(
    createElement(SideBySide, { swing: swingOf(slow)!, moment: 'trophy', label: 'Trophy', work: [], racket: 'right', checks: [], good: done, timing }),
  )
  const text = words(html)
  note(text.slice(text.indexOf('From the trophy'), text.indexOf('From the trophy') + 160))
  assert(text.includes('From the trophy to the hit'), 'no span named over the bars')
  // Said as a player would (Voice V1.1): the exact time and its error are in "Everything I measured".
  assert(text.includes(`You: ${secondsSaid(timing.seconds)}`), 'the player’s bar isn’t their own time, about')
  assert(/Done right: (about|just) /.test(text) && !/\d\.\d\d s|give or take/.test(text), 'the other serve’s bar isn’t its own time, or a bar is said to the hundredth')
  assert(html.includes('Play both serves in real time'), 'the play isn’t real time')
})

check('in real time each serve runs on its own clock: the quicker one reaches the hit first and waits', () => {
  const slow = swingOf(sampleAnalysis({ trophyHitchSeconds: 0.3 }, undefined, 60))!
  const quick = swingOf(sampleAnalysis({}, undefined, 60))!
  const quickSpan = spanOf(quick, 'trophy', 'contact')!
  // At the quick serve's own time to the hit, it is at the hit; the slow one isn't.
  assert(frameAfter(quick, 'trophy', 'contact', quickSpan) === quick.moments.contact, 'the quick serve isn’t at the hit on its own time')
  assert(frameAfter(slow, 'trophy', 'contact', quickSpan) < slow.moments.contact!, 'the slow serve reached the hit as soon as the quick one')
  // And each frame is its own clock's: the time since the trophy, to within a frame.
  for (const e of [0.1, 0.2, 0.4]) {
    const i = frameAfter(slow, 'trophy', 'contact', e)
    const t = slow.frames[i].t - slow.frames[slow.moments.trophy!].t
    assert(t <= e + 1e-9 && e - t < 1 / 60 + 1e-9, `at ${e} s the slow serve shows ${t.toFixed(3)} s`)
  }
  // Slow motion is taken out: a clip stretched four times shows the same frame at four times the file's seconds.
  const stretched = { ...slow, frames: slow.frames.map((f) => ({ ...f, t: f.t * 4 })) }
  assert(frameAfter(stretched, 'trophy', 'contact', 0.2, 4) === frameAfter(slow, 'trophy', 'contact', 0.2), 'a stretched clip ran on the file’s clock')
})

heading('One row of moments on a laptop (T2.6)')

/** A screen of a given width, as `laptopCourt.test.ts` sets one. */
function sized<T>(wide: boolean, run: () => T): T {
  const g = globalThis as { window?: unknown }
  const before = g.window
  g.window = { matchMedia: () => ({ matches: wide }) }
  try {
    return run()
  } finally {
    g.window = before
  }
}

check('on a laptop the comparison keeps no moment chips of its own, the clip’s row does; on a phone it keeps its own', () => {
  const page = (wide: boolean) => sized(wide, () => renderToStaticMarkup(createElement(Report, { analysis: landing(), kept: { url: 'blob:kept' }, onBack: noop, onAnalyzeAnother: noop })))
  const laptop = page(true)
  const phone = page(false)
  const side = (html: string) => html.slice(html.indexOf('class="side"'), html.indexOf('</section>', html.indexOf('class="side"')))
  assert(!side(laptop).includes('aria-label="Moment to compare"'), 'the laptop comparison still has its own row of moments')
  assert((laptop.match(/>Racket drop</g) ?? []).length >= 1, 'the laptop has no row of moments at all')
  assert(side(phone).includes('aria-label="Moment to compare"'), 'the phone comparison lost its row of moments')
})

heading('A check row shows its part (T2.7)')

check('every check under the comparison is a button with a part to light, on real footage and the rig', () => {
  let rows = 0
  for (const [serve, at] of [
    [landing(), 'drop'],
    [sampleAnalysis() as unknown as Session, 'trophy'],
    [sampleAnalysis() as unknown as Session, 'contact'],
  ] as const) {
    const checks = momentChecks(serve.fundamentals, at)
    const html = renderToStaticMarkup(
      createElement(SideBySide, { swing: swingOf(serve)!, moment: at, label: at, work: [], racket: serve.handedness, checks }),
    )
    for (const c of checks) {
      rows++
      assert(rowParts(c.id, serve.handedness).length > 0, `${c.id} has no part to light`)
      assert(html.includes(`aria-pressed="false"`) && html.includes(c.label), `${c.label} isn’t a button`)
    }
  }
  note(`${rows} check rows, every one a button that lights a part`)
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
  assert(caption.trim() === 'You', `the caption: ${caption}`)
})

check('the sample report’s footage is someone else’s, and its caption never says it is the player’s', () => {
  const html = renderToStaticMarkup(
    createElement(Report, { analysis: landing(), example: true, sample: SAMPLE_SOURCE, videoUrl: 'blob:sample', onBack: noop, onAnalyzeAnother: noop }),
  )
  const side = html.slice(html.indexOf('class="side"'))
  const caption = words(side.slice(side.indexOf('<figcaption>'), side.indexOf('</figcaption>')))
  assert(side.includes('src="blob:sample"'), 'the sample’s footage isn’t on the left')
  assert(caption.includes('The sample serve') && !caption.includes('You'), `the sample’s caption: ${caption}`)
})

check('with no clip, or nothing to place the body on it, the tracked body, and the caption says which', () => {
  const none = leftCell(landing())
  assert(!none.stage.includes('stage-video') && none.stage.includes('as the tracked body'), 'no clip, and not the tracked body')
  // A report pruned to its six poses: a body to draw, nothing to place it on the clip with.
  const kept = landing()
  const bare = leftCell({ ...kept, track: undefined, poses: keyframesFromTrack(kept.track, kept.phases) }, { url: 'blob:kept' })
  assert(!bare.stage.includes('stage-video'), 'a clip with no body placed on it was drawn')
  assert(bare.caption.includes('You, traced from your video'), `a kept clip not used isn’t said: ${bare.caption}`)
})

report()
