/**
 * The filming guide and the framing check agree (Summit S3.6).
 *
 * The guide puts the phone four to five metres from the player (`PLACEMENT`),
 * and the framing check tells a player standing smaller than
 * `MIN_FRAME_HEIGHT_SHARE` of the picture to move closer. At 0.30 it told
 * everyone who did as the guide said: the six Bath serves filmed by the virtual
 * phone from the guide's spot stand 0.29 of the frame at four metres, 0.26 at
 * four and a half and 0.23 at five.
 *
 * Moving the guide closer would not do: the guide's distance is what keeps the
 * whole serve in the picture, the racket hand at contact included. Every body
 * point is inside it on 98.5% of the frames at four and a half metres, 97.2% at
 * four and 93.9% at three and a half. So the check moved, to just under the
 * guide's far end.
 */
import fixture from './fixtures/bath-serves.json'
import { MIN_FRAME_HEIGHT_SHARE, framingIssues } from '../framingIssues'
import { filmMocap, unpackMocap, type MocapServe, type PackedMocapServe } from '../mocapServe'
import { assert, check, heading, note, report } from './harness'

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
const SERVES: MocapServe[] = (fixture.serves as PackedMocapServe[]).map((p) => unpackMocap(p, fromBase64))

/** Serves told to move closer, of the six, filmed from `bearing` at `distance`. */
function toldCloser(bearing: number, distance: number): number {
  let told = 0
  for (const serve of SERVES) if (framingIssues(filmMocap(serve, { bearing, distance, fps: 30, lead: 0.5 })).includes('too-far-away')) told++
  return told
}

heading('The filming guide and the framing check (S3.6)')

check('a player standing where the guide says is never told to move closer', () => {
  for (const distance of [4, 4.5, 5]) {
    const side = toldCloser(90, distance)
    const behind = toldCloser(180, distance)
    assert(side === 0, `from the guide's side at ${distance} m, ${side} of 6 told to move closer`)
    assert(behind === 0, `from behind at ${distance} m, ${behind} of 6 told to move closer`)
  }
  note(`the floor is ${MIN_FRAME_HEIGHT_SHARE} of the picture`)
})

check('a player well past the guide’s distance still is', () => {
  for (const distance of [6, 7]) {
    const side = toldCloser(90, distance)
    assert(side === 6, `from the side at ${distance} m only ${side} of 6 told to move closer`)
  }
})

report()
