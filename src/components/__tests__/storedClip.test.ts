/**
 * A reopened report holds its kept clip at the top, as a fresh one does
 * (Mirror M6.2).
 *
 * The report's top picture and the laptop court screen paint the part the fix
 * is about on the player's own footage, placing the body from the read's
 * frames. A stored report keeps no frames, so with its clip kept on the device
 * it still drew the figure. It does keep its swing as a track: the same
 * points, ready to finish, rounded to a thousandth of the frame. This holds
 * that the track places the body where the frames did (on the rig, tilted or
 * not, and on the landing's real footage), that a lost row is never filled in,
 * and that the screens hold a reopened report's clip.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { pictureBody } from '../../lib/figure/pictureBody'
import { cropOn } from '../../lib/figure/stage'
import { normalise, type Session } from '../../lib/storage/db'
import type { Analysis, Frame, PhaseId } from '../../lib/analysis/types'
import { DEMO_DIALS, sampleAnalysis } from '../../dev/sampleAnalysis'
import RevealStage from '../../screens/report/RevealStage'
import Report from '../../screens/Report'
import GlanceFigure from '../GlanceFigure'
import type { LandingReplay } from '../FirstRunStage'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const noop = () => {}

function stored(a: Analysis): Session {
  const { frames: _f, ...rest } = a
  void _f
  return normalise({ ...rest, id: 'serve-stored-0' })!
}

/** The furthest any point moved between two bodies, in frame heights. */
function apart(a: readonly Frame[], b: readonly Frame[]): number {
  let worst = 0
  a.forEach((f, i) =>
    f.image.forEach((p, j) => {
      const q = b[i].image[j]
      worst = Math.max(worst, Math.abs(p.x - q.x), Math.abs(p.y - q.y))
    }),
  )
  return worst
}

const fresh = sampleAnalysis(DEMO_DIALS.example)
const moments = fresh.phases.map((p) => p.id as PhaseId)

heading('A stored track places the body where the fresh read did')

check('on the rig, at every moment: the same frames, points within the rounding', () => {
  const kept = stored(fresh)
  assert(Boolean(kept.track) && !('frames' in kept), 'the stored report has no track, or kept its frames')
  let worst = 0
  for (const m of moments) {
    const a = pictureBody(fresh, m)!
    const b = pictureBody(kept, m)!
    assert(Boolean(a && b), `no body at ${m}`)
    assert(a.span.length === b.span.length && a.at.id === b.at.id && a.start.id === b.start.id, `${m}: a different span or moment`)
    worst = Math.max(worst, apart(a.span, b.span), apart([a.held!], [b.held!]))
    const ca = cropOn(a.span, 0.8, 16 / 9)
    const cb = cropOn(b.span, 0.8, 16 / 9)
    assert(Math.abs(ca.x - cb.x) < 0.002 && Math.abs(ca.y - cb.y) < 0.002 && Math.abs(ca.w - cb.w) < 0.002, `${m}: the crop moved`)
  }
  note(`${moments.length} moments, ${pictureBody(fresh, 'contact')!.span.length} frames each; the furthest point ${worst.toFixed(5)} of a frame height`)
  assert(worst <= 0.0005 + 1e-9, `a point moved ${worst}`)
})

check('on a tilted clip, both are put back on the raw picture the same way', () => {
  const tilt = { roll_deg: 7, cx: 0.5, cy: 0.62 }
  const a = pictureBody({ ...fresh, tilt }, 'drop')!
  const b = pictureBody({ ...stored(fresh), tilt }, 'drop')!
  const level = pictureBody(fresh, 'drop')!
  assert(apart(a.span, level.span) > 0.01, 'the tilt moved nothing, so this proves nothing')
  assert(apart(a.span, b.span) <= 0.0006 && apart([a.held!], [b.held!]) <= 0.0006, 'the stored body was left level')
})

check('on the landing’s real footage: the track is the body the landing draws on its clip', () => {
  const kept = normalise(JSON.parse(fs.readFileSync('public/landing/report.json', 'utf8')))!
  const replay = JSON.parse(fs.readFileSync('public/landing/serve.json', 'utf8')) as LandingReplay
  const body = pictureBody(kept, replay.moment as PhaseId)!
  // The replay counts frames from its own first; the report from the clip's.
  const shift = kept.phases.find((p) => p.id === 'ready')!.frame - replay.phases.find((p) => p.id === 'ready')!.frame
  let worst = 0
  let compared = 0
  for (const f of body.span) {
    const r = replay.frames[f.index - shift]
    if (!r) continue
    compared++
    f.image.forEach((p, j) => (worst = Math.max(worst, Math.abs(p.x - r.image[2 * j]), Math.abs(p.y - r.image[2 * j + 1]))))
  }
  note(`${compared} of ${body.span.length} frames beside the landing’s; the furthest point ${worst.toFixed(5)} of a frame height`)
  assert(compared >= body.span.length - 2 && worst <= 0.0006, `the stored track isn’t the landing’s body: ${compared} frames, ${worst}`)
})

heading('Nothing drawn that wasn’t read')

check('a lost row is skipped, a lost moment is held unpainted, no track at all draws the figure', () => {
  const kept = stored(fresh)
  const drop = kept.phases.find((p) => p.id === 'drop')!
  const rows = kept.track!.rows.slice()
  rows[drop.frame - kept.track!.from] = null
  const holed = pictureBody({ ...kept, track: { ...kept.track!, rows } }, 'drop')!
  assert(holed.held === undefined && holed.span.length === pictureBody(kept, 'drop')!.span.length - 1, 'a lost row was filled in')
  assert(pictureBody({ ...kept, track: undefined }, 'drop') === undefined, 'a report with no track was placed')
  const blank = { ...kept.track!, rows: kept.track!.rows.map(() => null) }
  assert(pictureBody({ ...kept, track: blank }, 'drop') === undefined, 'a track with nothing tracked was placed')
})

heading('The screens hold a reopened report’s clip')

check('the report’s top picture: the kept clip, or the figure where nothing places the body', () => {
  const kept = stored(fresh)
  const props = { swing: undefined, moment: 'drop' as PhaseId, work: [], reveal: false, onSettled: noop, label: 'Your serve' }
  const clip = renderToStaticMarkup(createElement(RevealStage, { ...props, analysis: kept, videoUrl: 'blob:kept' }))
  assert(clip.includes('class="stage-video"') && clip.includes('src="blob:kept"'), 'a reopened report with its clip kept didn’t hold it')
  const bare = renderToStaticMarkup(createElement(RevealStage, { ...props, analysis: { ...kept, track: undefined }, videoUrl: 'blob:kept' }))
  assert(!bare.includes('stage-video'), 'a report with nothing to place the body drew the clip')
  const page = renderToStaticMarkup(createElement(Report, { analysis: kept, kept: { url: 'blob:kept' }, onBack: noop, onAnalyzeAnother: noop }))
  const hero = page.slice(page.indexOf('hero-stage'), page.indexOf('hero-fix'))
  assert(hero.includes('class="stage-video"') && hero.includes('src="blob:kept"'), 'the phone’s report top drew the figure over a kept clip')
})

check('the laptop court screen holds it too', () => {
  const kept = stored(fresh)
  const out = renderToStaticMarkup(createElement(GlanceFigure, { analysis: kept, clip: 'blob:kept', paint: true }))
  assert(out.includes('class="stage-video"') && out.includes('src="blob:kept"'), 'the court screen drew the figure over a kept clip')
})

report()
