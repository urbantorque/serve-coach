/**
 * The knee off the picture (Summit S3.1): the trophy and the knee bend are
 * read off the picture's knees only where the camera looks along the court,
 * and there the nearer leg is within a few degrees of the same leg in the
 * capture. From the guide's spot, beside the court, nothing changes.
 *
 * The real motion is the six Bath serves in `fixtures/bath-serves.json`,
 * filmed clean by the virtual phone: the geometry's cost alone. The model's
 * cost is the pipeline bench's (`node scripts/pipeline.mjs --place back`).
 */
import fixture from './fixtures/bath-serves.json'
import { filmMocap, kneeAnglesAt, swingCompleted, unpackMocap, type MocapServe, type PackedMocapServe } from '../mocapServe'
import { kneeFromPicture, kneesAlongTheCourt, nearLegKnee } from '../kneeView'
import { detectOnView, detectServe } from '../phases'
import { assert, check, heading, note, report } from './harness'

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
const SERVES: MocapServe[] = (fixture.serves as PackedMocapServe[])
  .map((p) => unpackMocap(p, fromBase64))
  .filter(swingCompleted)
const LEAD = 0.5
const BACK = { bearing: 180, distance: 6 }
const GUIDE = { bearing: 90 }

heading('The knee off the picture (S3.1)')

check('only a camera looking along the court reads the knee off the picture', () => {
  assert(kneeFromPicture('front-back'), 'front-back reads the picture')
  for (const view of ['side', 'angled', undefined] as const) assert(!kneeFromPicture(view), `${view} keeps the 3D knees`)
})

check('from the back fence the trophy is found on the picture’s knees, from the guide’s spot on the 3D ones', () => {
  for (const serve of SERVES)
    for (const [name, phone, along] of [['back fence', BACK, true], ['guide', GUIDE, false]] as const) {
      const frames = filmMocap(serve, { ...phone, fps: 30, lead: LEAD })
      const first = detectServe(frames, 30)
      assert(kneesAlongTheCourt(frames, first) === along, `${serve.id}, ${name}: along the court is ${!along}`)
      const skel = detectServe(frames, 30, undefined, { kneesFromPicture: kneesAlongTheCourt(frames, first) })
      assert((skel.derivation.trophyFromPicture === true) === along, `${serve.id}, ${name}: trophyFromPicture`)
    }
})

check('a saved report is found again on the knees its view reads', () => {
  for (const serve of SERVES) {
    const frames = filmMocap(serve, { ...BACK, fps: 30, lead: LEAD })
    assert(detectOnView(frames, 30, undefined, 'front-back').derivation.trophyFromPicture === true, `${serve.id}: front-back on the picture`)
    for (const view of ['side', 'angled', undefined] as const)
      assert(!detectOnView(frames, 30, undefined, view).derivation.trophyFromPicture, `${serve.id}: ${view} on the 3D knees`)
  }
})

check('from the back fence the nearer leg off the picture is within 6 degrees of the same leg in the capture', () => {
  const errors: number[] = []
  for (const serve of SERVES)
    for (const fps of [30, 60]) {
      const frames = filmMocap(serve, { ...BACK, fps, lead: LEAD })
      const skel = detectServe(frames, fps, undefined, { kneesFromPicture: true })
      const i = skel.keys.trophy
      const read = nearLegKnee(frames, i)
      const truth = kneeAnglesAt(serve, frames[i].t - LEAD)[read.leg]
      errors.push(read.angle - truth)
      assert(Math.abs(read.angle - truth) < 6, `${serve.id} at ${fps} fps: ${read.angle.toFixed(1)} against ${truth.toFixed(1)}`)
    }
  note(`worst ${Math.max(...errors.map(Math.abs)).toFixed(1)} degrees over ${errors.length} reads`)
})

report()
