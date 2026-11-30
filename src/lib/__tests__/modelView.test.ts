/**
 * The good serve, filmed from where the player's phone stood (Teach T2.3).
 *
 * The comparison drew the model side-on whatever the player's phone saw. The
 * model is a motion capture and can be filmed from any bearing; this holds
 * that the bearing chosen from the player's own picture standing ready gives
 * a model whose shoulders and hips sit in the picture as the player's do, at
 * three camera angles on the rig, and that the caption names the view.
 */
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { modelBearingFor, modelMotion, modelReadyAt } from '../figure/modelMotion'
import { BEARINGS, viewMiss, viewName, viewSign } from '../figure/modelView'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

/** How close the matched model's view must come to the player's, in the body's height. */
const CLOSE = 0.05

heading('Filmed from where the player’s phone stood')

check('at three camera angles the model’s shoulders and hips sit in the picture as the player’s do', () => {
  const side = modelMotion('right')!
  const readyT = side.frames[side.phases.find((p) => p.id === 'ready')!.frame].t
  for (const yaw of [90, 45, 0]) {
    const a = sampleAnalysis({ cameraYaw: yaw })
    const ready = a.frames[a.phases.find((p) => p.id === 'ready')!.frame].image
    const player = viewSign(ready)!
    const chosen = modelBearingFor(a.handedness, ready)
    const sideOn = viewMiss(player, viewSign(modelReadyAt(a.handedness, 90, readyT))!)
    note(`camera ${yaw}°: model filmed at ${chosen.bearing}°, ${viewName(chosen.bearing)}, off by ${chosen.miss.toFixed(3)} (side-on: ${sideOn.toFixed(3)})`)
    assert(chosen.miss <= CLOSE, `camera ${yaw}°: the model’s view is off by ${chosen.miss.toFixed(3)}`)
    assert(chosen.miss <= sideOn + 1e-9, `camera ${yaw}°: the match is worse than side-on`)
  }
})

check('a phone at an end of the court and one at the side are told apart, named only as far as the picture settles', () => {
  const end = sampleAnalysis({ cameraYaw: 0 })
  const side = sampleAnalysis({ cameraYaw: 90 })
  const at = (a: typeof end) => modelBearingFor(a.handedness, a.frames[a.phases.find((p) => p.id === 'ready')!.frame].image).bearing
  assert(viewName(at(end)) === 'seen from an end of the court', `a phone at the net end read as ${viewName(at(end))}`)
  assert(viewName(at(side)) === 'seen from the side', `a phone at the side read as ${viewName(at(side))}`)
  // Every bearing has a name. None says "front" of a server who stands sideways,
  // nor which end: a pose read from behind can swap left and right.
  for (const b of BEARINGS) assert(/^seen (from|at) /.test(viewName(b)) && !/front|behind|net/.test(viewName(b)), `${b}°: ${viewName(b)}`)
})

check('a picture with nothing to read keeps the side-on view the app had', () => {
  assert(modelBearingFor('right', undefined).bearing === 90, 'no picture, and not side-on')
  assert(modelBearingFor('right', [{ x: 0.5, y: 0.5 }]).bearing === 90, 'a body too small to read, and not side-on')
})

report()
