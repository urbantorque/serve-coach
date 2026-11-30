/**
 * The model serve seen from where the player's phone stood (Teach T2.3).
 *
 * The good serve beside the player's was filmed side-on by the app's own
 * virtual phone, whatever the player's phone saw. Filmed from behind, a player
 * looked at their own back beside a model's profile, and the difference the
 * comparison was for was the camera's.
 *
 * The model is a motion capture, so it can be filmed from anywhere
 * (`filmMocap`). Where the player's phone stood is in their own picture: how
 * far apart the shoulders and the hips sit across it, which side of the
 * picture each is on, and which way the face points, all over the body's own
 * height so the distance from the lens doesn't count. The model is filmed from
 * every bearing round the server, and the one whose picture of the body
 * standing ready matches the player's is the one shown.
 *
 * Read at the ready moment: the stance is the one moment both bodies hold the
 * same shape, so what differs is the camera. A stored report keeps only the
 * picture (no depth), which is all this reads.
 */
import { LM } from '../analysis/geometry'

/** What a picture of a standing body says about where the camera was. */
export interface ViewSign {
  /** Right shoulder's x less the left's, over the body's height. */
  shoulders: number
  /** The same for the hips. */
  hips: number
  /** The nose's x less the ears' middle: which way the face points. */
  facing: number
}

const LEFT_EAR = 7
const RIGHT_EAR = 8

/** The view sign of one picture of a body, or nothing where it can't be read. */
export function viewSign(points: readonly { x: number; y: number }[] | undefined): ViewSign | undefined {
  if (!points || points.length <= LM.rightHip) return undefined
  const ys = points.map((p) => p.y).filter(Number.isFinite)
  const stature = Math.max(...ys) - Math.min(...ys)
  if (!(stature > 0)) return undefined
  const at = (i: number) => points[i]
  const ls = at(LM.leftShoulder)
  const rs = at(LM.rightShoulder)
  const lh = at(LM.leftHip)
  const rh = at(LM.rightHip)
  if (![ls, rs, lh, rh].every((p) => p && Number.isFinite(p.x))) return undefined
  const nose = at(LM.nose)
  const le = at(LEFT_EAR)
  const re = at(RIGHT_EAR)
  const facing = nose && le && re ? (nose.x - (le.x + re.x) / 2) / stature : 0
  return { shoulders: (rs.x - ls.x) / stature, hips: (rh.x - lh.x) / stature, facing }
}

/** How unlike two views are, in the body's height. */
export const viewMiss = (a: ViewSign, b: ViewSign): number => Math.hypot(a.shoulders - b.shoulders, a.hips - b.hips, a.facing - b.facing)

/** Round the server every 15°: bearing 0 is towards the net, 90 the server's left (`filmMocap`). */
export const BEARINGS: readonly number[] = Array.from({ length: 24 }, (_, i) => i * 15)

/** The bearing whose picture of the model matches the player's best, and by how much it misses. */
export function matchBearing(player: ViewSign, modelAt: (bearing: number) => ViewSign | undefined): { bearing: number; miss: number } {
  let best = { bearing: 90, miss: Infinity }
  for (const bearing of BEARINGS) {
    const sign = modelAt(bearing)
    if (!sign) continue
    const miss = viewMiss(player, sign)
    if (miss < best.miss) best = { bearing, miss }
  }
  return best
}

/**
 * Where the phone stood, in the player's words, for the caption: only what
 * the picture settles.
 *
 * Named by the court, not the body: a server stands sideways, so a phone at
 * an end of the court sees their profile and one at the side sees their
 * chest, and "from the front" would say the opposite of what the picture
 * shows. And not which end: a pose read of someone facing away often swaps
 * their left and right, so the net end and behind can't be told apart from
 * the picture alone. The match still holds, since the model is laid out as
 * the player's picture was read; only the name would be wrong.
 */
export function viewName(bearing: number): string {
  const b = ((bearing % 360) + 360) % 360
  const off = (to: number) => Math.min(Math.abs(b - to), 360 - Math.abs(b - to))
  if (off(90) <= 22.5 || off(270) <= 22.5) return 'seen from the side'
  if (off(0) <= 22.5 || off(180) <= 22.5) return 'seen from an end of the court'
  return 'seen at an angle'
}
