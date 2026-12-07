/**
 * The wrist guard (Summit S3.2): a wrist that leaves its path for a sample or
 * two and comes straight back is a model losing a hand, and is filled from the
 * path either side; a real swing, however fast, is never touched.
 *
 * The real motion is the six Bath serves in `fixtures/bath-serves.json`, filmed
 * by the virtual phone at every rate and placement the app meets, clean and
 * under the tracker noise fitted to MediaPipe and to RTMPose.
 */
import fixture from './fixtures/bath-serves.json'
import { LM } from '../geometry'
import { BRIDGED_VISIBILITY } from '../kalman'
import { filmMocap, mocapTruth, trackedTake, unpackMocap, type MocapServe, type PackedMocapServe } from '../mocapServe'
import { MEDIAPIPE_FIT, RTMPOSE_FIT } from '../trackerNoise'
import type { Frame } from '../types'
import { guardWrists, pictureStature, wristExcursions } from '../wristGuard'
import { assert, check, heading, note, report } from './harness'

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
const SERVES: MocapServe[] = (fixture.serves as PackedMocapServe[]).map((p) => unpackMocap(p, fromBase64))
const LEAD = 0.5
const PLACES = [
  { name: 'the guide', phone: { bearing: 90 } },
  { name: 'the other side', phone: { bearing: 270 } },
  { name: 'the back fence', phone: { bearing: 180, distance: 6 } },
]

/** The racket wrist, and the sample nearest the capture's own contact. */
function contactOf(serve: MocapServe, frames: Frame[]): { wrist: number; at: number } {
  const t = mocapTruth(serve).wristTop + LEAD
  let at = 0
  for (let i = 1; i < frames.length; i++) if (Math.abs(frames[i].t - t) < Math.abs(frames[at].t - t)) at = i
  return { wrist: serve.hand === 'left' ? LM.leftWrist : LM.rightWrist, at }
}

/** The frames with the racket wrist (and its hand points) put down by the hip on samples `from`..`to`. */
function lost(frames: Frame[], wrist: number, from: number, to: number): Frame[] {
  const hip = wrist === LM.leftWrist ? LM.leftHip : LM.rightHip
  const hand = wrist === LM.leftWrist ? [17, 19, 21] : [18, 20, 22]
  return frames.map((f, k) => {
    if (k < from || k > to) return f
    const image = f.image.slice()
    const dx = f.image[hip].x - f.image[wrist].x
    const dy = f.image[hip].y + 0.03 - f.image[wrist].y
    for (const lm of [wrist, ...hand]) image[lm] = { ...image[lm], x: image[lm].x + dx, y: image[lm].y + dy }
    return { ...f, image }
  })
}

heading('The wrist guard (S3.2)')

check('a real swing is never cut, at any rate or placement, clean or under either model’s noise', () => {
  let read = 0
  for (const serve of SERVES)
    for (const place of PLACES)
      for (const fps of [24, 30, 60, 120]) {
        const clean = filmMocap(serve, { ...place.phone, fps, lead: LEAD })
        const takes: [string, Frame[]][] = [['clean', clean]]
        for (let seed = 1; seed <= 3; seed++) {
          takes.push([`MediaPipe ${seed}`, trackedTake(serve, { fps, seed, fit: MEDIAPIPE_FIT, phone: place.phone })])
          takes.push([`RTMPose ${seed}`, trackedTake(serve, { fps, seed, fit: RTMPOSE_FIT, phone: place.phone })])
        }
        for (const [name, frames] of takes) {
          read++
          const found = wristExcursions(frames)
          assert(!found.length, `${serve.id}, ${place.name}, ${fps} fps, ${name}: cut ${found.length} stretch(es) of a real swing`)
        }
      }
  note(`${read} takes of real swings, none cut`)
})

check('a hand lost for one or two samples at contact is found and put back on its path', () => {
  const misses: number[] = []
  for (const serve of SERVES)
    for (const fps of [30, 60]) {
      const frames = filmMocap(serve, { fps, lead: LEAD })
      const { wrist, at } = contactOf(serve, frames)
      const stature = pictureStature(frames)
      for (const span of [1, 2]) {
        const from = at - span
        const broken = lost(frames, wrist, from, at - 1)
        const { frames: fixed, filled } = guardWrists(broken)
        assert(filled === span, `${serve.id} at ${fps} fps, ${span} lost: filled ${filled}`)
        for (let k = from; k < at; k++) {
          assert(fixed[k].image[wrist].visibility === BRIDGED_VISIBILITY, `${serve.id}: a filled wrist claims to be seen`)
          misses.push(Math.hypot(fixed[k].image[wrist].x - frames[k].image[wrist].x, fixed[k].image[wrist].y - frames[k].image[wrist].y) / stature)
        }
        assert(broken[from].image[wrist].y !== frames[from].image[wrist].y, 'the frames handed in were changed')
      }
    }
  misses.sort((a, b) => a - b)
  const worst = misses[misses.length - 1]
  note(`filled wrists sit a median ${misses[misses.length >> 1].toFixed(3)} and at worst ${worst.toFixed(3)} of a body height from where the hand was`)
  assert(worst < 0.12, `a filled wrist landed ${worst.toFixed(3)} of a body height away`)
})

check('a hand lost at contact and never found again is left alone', () => {
  // Nothing says where it went, so filling it would be invention: that hand is
  // RTMPose's to find, in a box that holds where it was a moment before.
  for (const serve of SERVES) {
    const frames = filmMocap(serve, { fps: 30, lead: LEAD })
    const { wrist, at } = contactOf(serve, frames)
    const { filled } = guardWrists(lost(frames, wrist, at, frames.length - 1))
    assert(filled === 0, `${serve.id}: filled ${filled} samples of a hand that never came back`)
  }
})

report()
