/**
 * The knee off the picture, where the camera looks along the court (Summit S3.1).
 *
 * Knee bend and the trophy have been read off MediaPipe's 3D landmarks, both
 * legs' mean. Those are a separate estimate the model makes from the same
 * pixels, and they straighten a loaded knee: on the pipeline bench the 3D knee
 * read 41 to 55 degrees straighter than the drawn one, where the picture's knee
 * was within 4; on real footage from beside the court one 3D knee agreed
 * within 3 degrees and the other read 13 to 19 straighter (Apex A1.1). RTMPose
 * sharpens only the picture's points, so the 3D knee never gets its help either.
 *
 * A picture flattens a leg onto the lens, so its angle is the true one only
 * where the leg bends across the lens: with the phone behind or in front of
 * the server, so the picture shows the player's side, and for the leg nearer
 * the phone, which nothing hides. From the guide's spot, beside the court, the
 * knee bends towards the lens and the picture cannot show it. Where the phone
 * stood is `kneeFromPicture`'s question; which leg is nearer is MediaPipe's
 * depth, whose sign it gets right there even where its size is poor.
 */
import { jointAngle, LM, type Side } from './geometry'
import { assessSpatial, viewFromCourtYaw, type SwingWindow } from './spatial'
import type { Frame, Landmark, Quality } from './types'

/**
 * Whether the knee is read off the picture: when the camera looks along the
 * court (`front-back`, under 28.5 degrees to it). On the Bath capture the
 * near leg's picture knee is within 1.2 degrees of the true leg (median, 3.7 at
 * the 90th) under 10 degrees, 2.6 (5.2) from 10 to 20 and 4.0 (11.9) from 20
 * to 30; from the guide's spot it is 60 out (`npm run bench:mocap -- --knee`).
 */
export const kneeFromPicture = (view: Quality['view'] | undefined): boolean => view === 'front-back'

/**
 * Whether a serve, found once on the 3D knees, is filmed along the court, so
 * its trophy is found again on the picture's: the camera as `assessQuality`
 * files it, from the same keyframes.
 */
export function kneesAlongTheCourt(
  frames: Frame[],
  skel: SwingWindow & { keys: { ready: number }; bodyHeight: number },
): boolean {
  return kneeFromPicture(viewFromCourtYaw(assessSpatial(frames, skel.keys.ready, skel.bodyHeight, skel).court_yaw_deg))
}

/** Both knees' mean angle off the picture at one sample, degrees: what the trophy is found on, from behind. */
export const pictureKnees = (frame: Frame): number => (pictureKnee(frame, 'left') + pictureKnee(frame, 'right')) / 2

const flat = (l: Landmark): Landmark => ({ x: l.x, y: l.y, z: 0, visibility: l.visibility })

const LEG: Record<Side, { hip: number; knee: number; ankle: number }> = {
  left: { hip: LM.leftHip, knee: LM.leftKnee, ankle: LM.leftAnkle },
  right: { hip: LM.rightHip, knee: LM.rightKnee, ankle: LM.rightAnkle },
}

/**
 * The leg nearer the lens around sample `i`: the one whose knee and ankle sit
 * nearer the camera in MediaPipe's depth (world z grows away from the lens),
 * over the samples `radius` either side.
 */
export function nearLeg(frames: Frame[], i: number, radius = 1): Side {
  let left = 0
  let right = 0
  for (let k = Math.max(0, i - radius); k <= Math.min(frames.length - 1, i + radius); k++) {
    const w = frames[k].world
    left += w[LM.leftKnee].z + w[LM.leftAnkle].z
    right += w[LM.rightKnee].z + w[LM.rightAnkle].z
  }
  return right < left ? 'right' : 'left'
}

/** One leg's knee angle off the picture at sample `k`, degrees (180 is straight). */
export function pictureKnee(frame: Frame, leg: Side): number {
  const l = LEG[leg]
  return jointAngle(flat(frame.image[l.hip]), flat(frame.image[l.knee]), flat(frame.image[l.ankle]))
}

/**
 * The near leg's knee angle off the picture at sample `i`, the mean of the
 * samples `radius` either side as every joint angle at a keyframe is read
 * (`steadyAngle` in metrics.ts), with the leg it was read from.
 */
export function nearLegKnee(frames: Frame[], i: number, radius = 1): { leg: Side; angle: number } {
  const leg = nearLeg(frames, i, radius)
  let sum = 0
  let n = 0
  for (let k = Math.max(0, i - radius); k <= Math.min(frames.length - 1, i + radius); k++) {
    sum += pictureKnee(frames[k], leg)
    n++
  }
  return { leg, angle: n ? sum / n : 180 }
}
