/**
 * The picture a refused clip shows, by why it was refused (Mirror M2.2).
 *
 * Where the reason is the camera, where it stood or what it had in the
 * picture, the fix is drawn: the placement or the framing. A clip too short
 * or too blurred is fixed by slow motion and light (Summit S1.7). No honest
 * picture shows the player's own clip sharper, but one does show why: the
 * racket's path as a camera catches it, a few heads or smeared ones against
 * many sharp ones. Every reason is decided here, and the type will not let a
 * new one go undecided.
 */
import type { RejectReason } from './analysis/triage'

export type RefusalPicture = 'placement' | 'framing' | 'frames' | 'blur'

export const REFUSAL_PICTURE: Record<RejectReason, RefusalPicture | null> = {
  // "Keep your whole body in frame... from your feet to the racket at the top."
  body_not_visible: 'framing',
  // "Rest the phone on something steady... to your side."
  camera_unusable: 'placement',
  // "A normal clip only catches it two or three times... Film in slow motion."
  too_few_frames: 'frames',
  // "Film in brighter light... Slow motion fixes it too."
  too_blurry: 'blur',
  // "At 25 frames a second or fewer, I miss too much of it": the swing caught a few times (S3.5).
  frame_rate: 'frames',
}

/**
 * A reason this build has no words for is refused with the placement's hint
 * (`refusalFor`'s fallback), so it shows the placement's picture.
 */
export function refusalPicture(reason: string): RefusalPicture | null {
  return reason in REFUSAL_PICTURE ? REFUSAL_PICTURE[reason as RejectReason] : 'placement'
}
