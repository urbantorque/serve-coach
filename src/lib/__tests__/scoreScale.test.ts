/**
 * What a good serve scores here (Voice V0.4), held to the engine.
 *
 * `LAB_SERVES` says the lab player's serves score 83 to 86. The words that
 * explain a player's score lean on it, so it must stay true: this films the
 * six committed serves of that set from the guide's placement at 30 fps, as
 * the bench does, and holds each inside the range.
 */
import fixture from '../analysis/__tests__/fixtures/bath-serves.json'
import { runEngine } from '../../dev/mocap/engine'
import { GUIDE_PHONE, filmMocap, swingCompleted, unpackMocap, type MocapServe, type PackedMocapServe } from '../analysis/mocapServe'
import { overallOf } from '../analysis/coaching'
import { LAB_SERVES } from '../scoreScale'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
const SERVES: MocapServe[] = (fixture.serves as PackedMocapServe[]).map((p) => unpackMocap(p, fromBase64))

heading('What a good serve scores here (V0.4)')

check('every committed lab serve, filmed as the guide says, scores inside the range the app tells players', () => {
  const cam = { ...GUIDE_PHONE, fps: 30 }
  const scores: number[] = []
  for (const serve of SERVES.filter(swingCompleted)) {
    const result = runEngine(filmMocap(serve, cam), cam.fps)
    assert(result.ok, `${serve.id} was refused`)
    if (result.ok) scores.push(overallOf(result.run.fundamentals))
  }
  note(`scores ${scores.join(', ')} against ${LAB_SERVES.low} to ${LAB_SERVES.high}`)
  assert(scores.length >= 4, `only ${scores.length} serves read`)
  for (const s of scores) assert(s >= LAB_SERVES.low && s <= LAB_SERVES.high, `a lab serve scored ${s}, outside ${LAB_SERVES.low} to ${LAB_SERVES.high}: measure the set again`)
  const median = [...scores].sort((a, b) => a - b)[Math.floor(scores.length / 2)]
  assert(Math.abs(median - LAB_SERVES.median) <= 1, `the lab serves’ median is ${median}, and players are told about ${LAB_SERVES.median}`)
})

report()
