/**
 * The graduation card (L3.12): a retired fault's then and now, as one image a
 * player can choose to send.
 *
 * Drawn from the keyframe poses every report keeps (`filmstripPoses`) rather
 * than the photographs, which survive on the newest reports only: the "then"
 * is usually weeks old. The figures are the tracked body at the moment the
 * fault is judged, a serve that was named for it beside the newest serve
 * that was clean on it. Nothing here leaves the phone; the share button is
 * the only door, and the player opens it.
 */
import { isMiss, judgeServe, type FixKey } from './analysis/progressions'
import { STILL_EVIDENCE } from './analysis/stillEvidence'
import { FAULT_NAME, graduationLine, type Graduation } from './graduation'
import { filmstripPoses, poseFrameAt } from './storage/poseTrack'
import type { FlawId } from './analysis/flaws'
import type { Side } from './analysis/geometry'
import type { Frame, PhaseId } from './analysis/types'
import type { Session } from './storage/db'

/** The keyframe a fault with no still of its own is shown at. */
const MOMENT: Record<FlawId, PhaseId> = {
  waiters_tray: 'trophy',
  toss_height: 'toss',
  toss_drift: 'toss',
  no_leg_drive: 'contact',
  posture_collapse: 'contact',
  shallow_drop: 'drop',
  collapsed_elbow: 'drop',
  early_shoulder_rotation: 'trophy',
  arming_the_ball: 'contact',
  pancake_contact: 'contact',
  low_contact: 'contact',
  contact_behind: 'contact',
  toss_arm_drops: 'trophy',
}

/** The moment a fault is judged at: its still's, where it has one. */
export const momentOf = (flaw: FlawId): PhaseId => {
  const still = STILL_EVIDENCE[flaw]
  return 'phase' in still ? still.phase : MOMENT[flaw]
}

export interface CardPose {
  at: number
  frame: Frame
  aspect: number
  racket: Side
}

export interface GraduationCard {
  flaw: FlawId
  name: string
  line: string
  moment: PhaseId
  then: CardPose
  now: CardPose
}

/** A report's pose at a keyframe, or nothing when it kept none. */
function poseAt(s: Session, moment: PhaseId): CardPose | undefined {
  const poses = filmstripPoses(s)
  const i = s.phases.findIndex((p) => p.id === moment)
  const frame = i >= 0 ? poseFrameAt(poses, i) : undefined
  return frame && poses ? { at: s.createdAt, frame, aspect: poses.aspect, racket: s.handedness ?? 'right' } : undefined
}

/**
 * The fault's moment before and after a change (N3.3): the newest serve before
 * `since` that named it, beside the newest one since that came back clean, each
 * where its stored body can be drawn. What a graduation card shows, and what
 * the glance shows when a trip passes a step.
 */
export function beforeAfter(
  sessions: readonly Session[],
  flaw: FlawId,
  since: number,
): { moment: PhaseId; then: CardPose; now: CardPose } | undefined {
  const moment = momentOf(flaw)
  const newestFirst = [...sessions].sort((a, b) => b.createdAt - a.createdAt)
  const pick = (when: (s: Session) => boolean, verdict: 'named' | 'clean') => {
    for (const s of newestFirst) {
      if (!when(s) || judgeServe(s, flaw) !== verdict) continue
      const pose = poseAt(s, moment)
      if (pose) return pose
    }
    return undefined
  }
  const then = pick((s) => s.createdAt < since, 'named')
  const now = pick((s) => s.createdAt >= since, 'clean')
  return then && now ? { moment, then, now } : undefined
}

/**
 * A step passed, drawn (Q10): the newest serve clean on the fault before the
 * move up, beside the newest that still named it before that. Only serves up to
 * the move count, so a serve filmed on the new step never stands in for the
 * evidence that passed the old one.
 */
export function stepPassPair(
  sessions: readonly Session[],
  flaw: FlawId,
  passedAt: number,
): { moment: PhaseId; then: CardPose; now: CardPose } | undefined {
  const upTo = sessions.filter((s) => s.createdAt <= passedAt)
  const clean = upTo
    .filter((s) => judgeServe(s, flaw) === 'clean')
    .reduce<Session | undefined>((a, s) => (a && a.createdAt >= s.createdAt ? a : s), undefined)
  return clean ? beforeAfter(upTo, flaw, clean.createdAt) : undefined
}

/**
 * The card for one graduation, or nothing when the history cannot draw both
 * halves: a serve named for the fault before it graduated, and a clean one
 * since, each with its keyframe pose.
 */
export function graduationCard(
  sessions: readonly Session[],
  g: Graduation,
  next?: FixKey,
): GraduationCard | undefined {
  // A miss has no keyframe of its own to draw it at (Summit S2.7): its line says it.
  if (isMiss(g.flaw)) return undefined
  const pair = beforeAfter(sessions, g.flaw, g.since)
  if (!pair) return undefined
  return { flaw: g.flaw, name: FAULT_NAME[g.flaw], line: graduationLine(g, next), ...pair }
}

/** How long a passed step stays on Home (Q10): the trip it happened on, and the next visit or two. */
export const STEP_PASSED_DAYS = 3

/**
 * The newest step passed in the last `STEP_PASSED_DAYS` (Q10), on a ladder the
 * player is still above the first rung of: what Home shows as a moment.
 */
export function recentStepPass(
  passedAt: Partial<Record<string, number>> | undefined,
  ladder: Partial<Record<string, number>> | undefined,
  now: number,
): { flaw: FlawId; rung: number; at: number } | undefined {
  let best: { flaw: FlawId; rung: number; at: number } | undefined
  for (const [flaw, at] of Object.entries(passedAt ?? {})) {
    const rung = ladder?.[flaw]
    if (at === undefined || rung === undefined || rung < 1) continue
    if (now - at >= STEP_PASSED_DAYS * 86_400_000 || at > now) continue
    if (!best || at > best.at) best = { flaw: flaw as FlawId, rung, at }
  }
  return best
}
