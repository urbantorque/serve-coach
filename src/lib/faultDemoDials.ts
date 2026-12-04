/**
 * Which faults have a demonstration, and the rig dial that poses each one.
 *
 * Apart from `faultDemo.ts` because the report has to know whether to offer a
 * demonstration before it loads the rig to build one: this file imports types
 * only, so asking costs the report nothing, and the rig arrives with the tap.
 */
import type { ServeDials } from './analysis/syntheticServe'
import type { FlawId } from './analysis/flaws'
import type { PhaseId } from './analysis/types'
import type { MissKey } from './analysis/missCoaching'

/**
 * The dial that poses each fault, at a size the engine names at a club tier,
 * and the moment it is easiest to see.
 *
 * Taken from the dials the flaw and triage suites already detect, so the
 * picture and the detector are looking at the same serve:
 *
 *   · the tray lays the forearm over as well as turning the palm, because that
 *     is the shape the fault makes (`trophyForearmDrop`'s own comment);
 *   · a collapsed elbow is the back scratch: the hand let down behind the
 *     shoulder with the elbow fallen under it. The elbow dial alone is not
 *     enough since the drop was re-posed on real motion — with the hand left at
 *     the shoulder, as real serves leave it, an arm of fixed length cannot put
 *     the elbow further than 0.09 of standing height under the shoulder line,
 *     and the fault starts past 0.11. Nothing real comes near that either: the
 *     forty Bath serves hold the elbow between 0.00 and 0.04 *above* the line.
 *
 * ONLY FAULTS A STICK FIGURE CAN SHOW. Every entry must differ from its fix by
 * `DEMO_MIN_DIFFERENCE` (`faultDemo.test.ts`), measured on the part it names.
 * Two people side by side looking the same under "this fault" and "the fix"
 * teach nothing, so the faults in `NO_DEMO` stay out, each with the dials
 * that show it has no shape from any camera the rig has (the test measures
 * them again, so the list cannot become a way round the rule).
 *
 * FROM WHERE IT SHOWS (C1.2). A demonstration is drawn from the camera the
 * engine reads its fault from: side-on for most, and from behind the baseline
 * for `posture_collapse`, the spine bending sideways across the hips. By
 * contact the hips face the net, so from the side that bend runs along the
 * lens (0.035 body heights) and the engine does not name it there either; from
 * behind, the head and shoulders are 0.15 apart at contact, and that is where
 * `angleReach.ts` sends the player to film it. Both bodies stand under the
 * same camera, and the picture says which.
 *
 * Four came back once the figure carried a racket and a ball (L4.4, L4.5):
 *
 *   · `shallow_drop` is the racket failing to fall behind the player: the hand
 *     left high and the racket held up, head to the sky (a negative
 *     `racketLayBack`, drawing only). Measured where a clean racket has
 *     fallen; `faultDemo.test.ts` prints how far apart the two heads are.
 *   · `toss_height` is a choice of apex for the drawn ball, here a toss that
 *     goes too high: 2.45 statures against the model's 1.8.
 *   · `toss_drift` is the tossing hand wandering on its way up, dialled to
 *     0.2 m so the hand itself moves a tenth of a body height.
 *   · the legs: straight at the trophy and no rise to contact. No instant of
 *     it is a tenth apart once both bodies stand on the same hips, because the
 *     fault IS the hips' travel — so its measure is that travel, from the
 *     trophy to contact, on the same ground.
 *
 * `contact_behind` came back in C1.2: the ball met 0.35 m further back is named
 * on the demo serve since contact ahead's floor rose (H40), and the racket
 * head and the ball are 0.32 body heights from the fix's at contact. N4.2 had left it out
 * when the side-on demo serve could not settle which way the net was.
 *
 * `pancake_contact` is never named (`flaws.ts`).
 *
 * The moment is a keyframe of the CLEAN serve: where the picture parks, and
 * where the fault body shows it. A racket that never falls has its own drop
 * found at its trophy, and parking there showed two identical bodies.
 */

/**
 * What a demonstration asks the player to watch (L4.5), named under the
 * picture and painted in `--work` on the faulty body, with the fix's own
 * dashed beside it.
 */
export type DemoPart = 'racket' | 'elbow' | 'tossingHand' | 'ball' | 'hips' | 'trunk' | 'knees' | 'racketArm'

export const PART_NAME: Record<DemoPart, string> = {
  racket: 'the racket head',
  elbow: 'the hitting elbow',
  tossingHand: 'the tossing hand',
  ball: 'the ball',
  hips: 'the hips',
  trunk: 'the head and shoulders',
  knees: 'the knees',
  racketArm: 'the hitting arm',
}

/** Where the camera stands for a demonstration: the guide's side-on placement, or behind the baseline. */
export type DemoView = 'side' | 'behind'

/**
 * The rig's camera yaw for each view: the guide's own placement (`CLEAN_SERVE`),
 * and the one the flaw suite names a sideways lean from.
 */
export const VIEW_YAW: Record<DemoView, number> = { side: 82, behind: 8 }

/** Said under a picture not drawn from the side, so nobody compares it with their own side-on clip. */
export const VIEW_LINE: Partial<Record<DemoView, string>> = {
  behind: 'Seen from behind the baseline, where this fault shows.',
}

export interface DemoSpec {
  dials: Partial<ServeDials>
  moment: PhaseId
  part: DemoPart
  /** Where the drawn toss peaks, in statures; the model's own when absent. */
  apex?: number
  /** Where the camera stands; side-on when absent. */
  view?: DemoView
  /**
   * The fault is a stop in time, not a shape (Summit S2.4): no instant of it
   * is a tenth apart, so it is measured as the seconds it adds from the top
   * of the swing to the hit, and the picture shows it moving.
   */
  pause?: true
}

export const DEMOS: Partial<Record<FlawId, DemoSpec>> = {
  // The arm laid over too since L5.2: a palm alone on a high arm is not named.
  waiters_tray: { dials: { palmToSky: 80, trophyForearmDrop: 0.22, trophyArmLayOver: 1 }, moment: 'trophy', part: 'racket' },
  collapsed_elbow: { dials: { dropBelowShoulder: 0.1, dropElbowLift: -1.5 }, moment: 'drop', part: 'elbow' },
  low_contact: { dials: { contactReach: 1.0 }, moment: 'contact', part: 'racket' },
  shallow_drop: { dials: { dropBelowShoulder: -0.25, racketLayBack: -60 }, moment: 'drop', part: 'racket' },
  toss_height: { dials: {}, apex: 2.45, moment: 'trophy', part: 'ball' },
  toss_drift: { dials: { tossWobble: 0.2 }, moment: 'toss', part: 'tossingHand' },
  no_leg_drive: { dials: { trophyKneeAngle: 175, contactHipHeight: 0.95 }, moment: 'contact', part: 'hips' },
  // N4.2: the tossing arm down a third of the way to contact, not held up to it.
  toss_arm_drops: { dials: { tossArmHold: 0.3 }, moment: 'drop', part: 'tossingHand' },
  // Where the ball is met: the racket head is as far out, but the ball is what the cue moves.
  contact_behind: { dials: { contactBehind: 0.35 }, moment: 'contact', part: 'ball' },
  posture_collapse: { dials: { spineLean: 34 }, moment: 'contact', part: 'trunk', view: 'behind' },
}

/**
 * The faults with no demonstration, the dials that pose each, and why. The
 * test builds each from every view and holds it under `DEMO_MIN_DIFFERENCE`:
 * a fault that grows a shape has to move to `DEMOS`.
 */
export const NO_DEMO: Partial<Record<FlawId, { dials: Partial<ServeDials>; why: string }>> = {
  arming_the_ball: {
    dials: { hipLead: -0.09 },
    why: 'the order the hips and shoulders fire in: a timing fault has no shape',
  },
  early_shoulder_rotation: {
    dials: { shoulderYaw: 82, hipYaw: 116 },
    why: 'a turn of the trunk about its own axis: under 0.05 body heights from the side, a corner or behind',
  },
}

/**
 * The misses with a demonstration (Summit S2.4): a card row read outside its
 * band, with a ladder of its own or a fault's, posed by the rig's dials. Held
 * to the fault demos' rules in `faultDemo.test.ts`: the app's own row reads
 * outside its band on the miss's side on the fault serve and inside it on the
 * fix, and the two bodies differ by a tenth on the part named, or by a pause.
 *
 *   · the stop at the top is `trophyHitchSeconds`: from 0.5 s the row reads
 *     high, and past 0.6 s the serve is no longer found, so 0.55;
 *   · bending too deep is `trophyKneeAngle` at 85°, where the ankles and knees
 *     are a tenth apart once both bodies stand on the same hips;
 *   · meeting the ball far below its peak is a toss that goes too high, the
 *     same drawn apex as `toss_height`'s;
 *   · the hand not under the elbow in the drop is `dropElbowLift`, and it is
 *     the racket head that moves most, so the racket head is what to watch;
 *   · the arm straight in the drop, and the hand sunk far below the shoulder,
 *     are `dropBelowShoulder`: the arm hangs down the back, at 0.45 m enough
 *     to straighten the elbow past its band and at 0.7 m enough to sink the
 *     hand past its own. The hand moves most, so the whole arm is what to watch;
 *   · knees that barely bend, and an arm still bent at the hit, borrow the
 *     fault their ladder comes from (`MISS_ALIASES`), whose demo reads them.
 */
export const MISS_DEMOS: Partial<Record<MissKey, DemoSpec>> = {
  'loadRatio/high': { dials: { trophyHitchSeconds: 0.55 }, moment: 'trophy', part: 'racket', pause: true },
  'kneeBend/high': { dials: { trophyKneeAngle: 85 }, moment: 'trophy', part: 'knees' },
  'contactBelowPeak/high': { dials: {}, apex: 2.45, moment: 'trophy', part: 'ball' },
  'handUnderElbow/low': { dials: { dropElbowLift: -1 }, moment: 'drop', part: 'racket' },
  'elbowAtDrop/high': { dials: { dropBelowShoulder: 0.45 }, moment: 'drop', part: 'racketArm' },
  'dropDepth/high': { dials: { dropBelowShoulder: 0.7 }, moment: 'drop', part: 'racketArm' },
  'kneeBend/low': DEMOS.no_leg_drive,
  'armExtension/low': DEMOS.low_contact,
}

/**
 * The misses with no demonstration, and why. Found by sweeping every body and
 * timing dial of the rig across its range, and each held in the test to the
 * reason it gives, on the dials that came nearest:
 *
 *   · `band`: the band runs to the top of what can be measured, so no serve
 *     reads past it, and there is no fault body to draw;
 *   · `still`: no dial reads it, and the nearest leave the row inside;
 *   · `another`: the only dials that read it pose another thing, which the
 *     picture would teach under this miss's name: they are held to reading it;
 *   · `unseen`: the row reads it, and the two bodies are under a tenth apart
 *     from every camera the rig has, measured on each;
 *   · `unread`: the row is never on a model serve's card at all.
 */
export const NO_MISS_DEMO: Partial<Record<MissKey, { kind: 'band' | 'still' | 'another' | 'unseen' | 'unread'; dials: Partial<ServeDials>[]; why: string }>> = {
  'tossArmHold/high': { kind: 'band', dials: [{ tossArmHold: 1 }], why: 'the arm held up through the swing: the band runs to 100%, so no serve reads past it' },
  'armExtension/high': { kind: 'band', dials: [{ contactReach: 1.5 }], why: 'an arm with no give at the hit: the band runs to 180°, so no serve reads past it' },
  'loadRatio/low': { kind: 'another', dials: [{ lateLegDrive: 1 }], why: 'a rushed swing after the trophy: only a late leg push reads it, and that is a fault of its own' },
  'dropToContact/high': { kind: 'another', dials: [{ motionSeconds: 2.4 }], why: 'a slow swing up from the drop: only a slower whole serve reads it' },
  'dropToContact/low': {
    kind: 'another',
    dials: [{ motionSeconds: 0.8 }, { trophyHitchSeconds: 0.55 }],
    why: 'a short swing up from the drop: only a faster whole serve or a stop at the top reads it',
  },
  'contactHeight/high': {
    kind: 'another',
    dials: [{ contactReach: 1.55 }],
    why: 'a hit past the top of the reach: only a taller reach reads it, and its ladder fixes a lean back to a ball behind the head',
  },
  'elbowAtDrop/low': {
    kind: 'still',
    dials: [{ dropElbowLift: -1.5 }, { dropBelowShoulder: -0.15 }],
    why: 'the elbow folded too far in the drop: no dial folds it past its band',
  },
  'releaseHeight/low': { kind: 'still', dials: [{ tossElbow: 110 }, { tossArmHold: 0 }], why: 'the ball let go too low: the rig lets the ball go at one height' },
  'releaseHeight/high': { kind: 'still', dials: [{ tossElbow: 180 }, { trophyKneeAngle: 178 }], why: 'the ball let go too high: the rig lets the ball go at one height' },
  'shoulderTilt/low': { kind: 'unseen', dials: [{ shoulderTilt: 8 }], why: 'a flat shoulder line at the trophy: a tilt moves the shoulders under a tenth from every camera' },
  'shoulderTilt/high': { kind: 'unseen', dials: [{ shoulderTilt: 50 }], why: 'a shoulder line tilted too far: under a tenth from every camera' },
  'ballContactHeight/low': { kind: 'unread', dials: [{}, DEMOS.low_contact!.dials], why: 'the ball’s own height at the hit: read only from a ball filmed to the strings' },
  'ballContactHeight/high': { kind: 'unread', dials: [{}, DEMOS.contact_behind!.dials], why: 'the ball’s own height at the hit: read only from a ball filmed to the strings' },
}

/** Whether a miss has a demonstration — for deciding to offer one. */
export const hasMissDemo = (miss: MissKey | undefined): miss is MissKey => miss !== undefined && miss in MISS_DEMOS

/**
 * How far apart the two bodies must be at the demonstration's moment, in body
 * heights, measured on the landmark that moved most once both are lined up at
 * the hips. A tenth is about 18 cm on an adult — a difference somebody can see
 * on a phone without being told where to look.
 */
export const DEMO_MIN_DIFFERENCE = 0.1

/** The camera yaw a demonstration is drawn from. */
export const yawOf = (spec: DemoSpec): number => VIEW_YAW[spec.view ?? 'side']

/** Whether a fault has a demonstration at all — for deciding to offer one. */
export const hasDemo = (flaw: FlawId | undefined): flaw is FlawId =>
  flaw !== undefined && flaw in DEMOS
