/**
 * The body to place on the player's own footage (Mirror M6.2).
 *
 * The report's top picture and the laptop court screen hold the player's clip
 * at the fix's moment and paint the part the fix is about on it. That needs
 * the body's points in the picture: a fresh read has its frames; a reopened
 * report has kept no frames, so it drew the figure even with its clip kept on
 * the device. But a stored report keeps its swing as a track (`poseTrack.ts`):
 * the same points the engine read, for every frame from ready to finish, in
 * the same levelled picture units, rounded to a thousandth of the frame. That
 * is every frame the picture reads (the span it crops to, the toss it replays
 * from, the moment it holds), so a reopened report holds its clip too.
 *
 * What a track lacks is the 3D points, which the paint asks only which side is
 * nearer the camera; without them it answers from which way the player faces,
 * as it already does wherever the 3D read is flat. Nothing is drawn that
 * wasn't read: a row the tracker lost is skipped, and a moment whose own row
 * was lost is held unpainted.
 */
import { unlevelFrames } from '../analysis/spatial'
import type { Analysis, Frame, Phase, PhaseId } from '../analysis/types'
import type { Session } from '../storage/db'
import { trackFrameAt } from '../storage/poseTrack'

export interface PictureBody {
  /** The body over the serve, ready to finish, on the raw picture: what the picture crops to. */
  span: Frame[]
  /** The body at the held moment, on the raw picture, when that frame was tracked. */
  held?: Frame
  /** The moment held. */
  at: Phase
  /** Where a replay starts: the toss. */
  start: Phase
}

/** `undefined` where neither frames nor a track cover the serve: the figure is drawn instead. */
export function pictureBody(analysis: Analysis | Session, moment: PhaseId): PictureBody | undefined {
  const { phases } = analysis
  if (!phases.length) return undefined
  const frames = (analysis as Analysis).frames
  const track = analysis.track
  const frameAt: ((i: number) => Frame | undefined) | undefined = Array.isArray(frames)
    ? (i) => frames[i]
    : track
      ? (i) => trackFrameAt(track, i - track.from)
      : undefined
  if (!frameAt) return undefined

  const at = phases.find((p) => p.id === moment) ?? phases[phases.length - 1]
  const start = phases.find((p) => p.id === 'toss') ?? phases[0]
  const span: Frame[] = []
  for (let i = phases[0].frame; i <= phases[phases.length - 1].frame; i++) {
    const f = frameAt(i)
    if (f?.image.length) span.push(f)
  }
  if (!span.length) return undefined
  const held = frameAt(at.frame)
  // The picture is the raw recording, so the body goes back to its raw place.
  const raw = (fs: Frame[]) => (analysis.tilt ? unlevelFrames(fs, analysis.tilt) : fs)
  return { span: raw(span), held: held?.image.length ? raw([held])[0] : undefined, at, start }
}
