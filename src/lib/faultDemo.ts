/**
 * A fault, shown moving: the same serve with the fault and without it.
 *
 * WHAT THIS IS FOR. A drill is a sentence, and a player told "your racket stops
 * short behind you" has to picture both their own swing and the one they are
 * meant to make. A coach would show them. The app has no footage to show — no
 * video is stored, and none was ever licensed — but it has the synthetic rig,
 * which can pose any fault it can detect. So each named fault has a dial, and
 * the demonstration is two rig serves that differ in that dial alone, drawn
 * side by side on one clock that lines them up at contact.
 *
 * SIDE BY SIDE, NOT ONE OVER THE OTHER. The report already draws a second serve
 * as a dashed body under the first, and that was tried here first. Two bodies a
 * fault apart overlap almost everywhere, the dashed ink is dim on purpose, and
 * that ghost is drawn from the hips up — so the one difference the picture
 * exists to show was the hardest thing on it to see.
 *
 * ONE DIFFERENCE, ON PURPOSE. Both bodies start from `CLEAN_SERVE` rather than
 * from the player's serve or the club-level serve the example report uses. Any
 * second difference between them is a second thing for the eye to chase, and the
 * point of the picture is the one change the drill asks for.
 *
 * EARNED, NOT DRAWN. Every dial here is checked in `faultDemo.test.ts`: the
 * engine must name the fault on the one serve and not on the other. A
 * demonstration of something the app would not itself detect would be teaching
 * a picture rather than a fault, and a dial that drifts out of detection fails
 * the build rather than quietly showing a clean serve under a fault's name.
 *
 * WHAT IS LEFT OUT is decided in `faultDemoDials.ts`, with the measurements: a
 * fault is shown only where the two bodies visibly differ.
 *
 * Built on the device, on demand: `buildServe` is a few milliseconds and the
 * module is loaded only when somebody asks to see a fault.
 */
import { CLEAN_SERVE, MODEL_TOSS_APEX, buildServe, rigStrikeFlight, type ServeDials } from './analysis/syntheticServe'
import { buildPhases, detectServe } from './analysis/phases'
import { mirrorFrames } from './analysis/mirror'
import type { FlawId } from './analysis/flaws'
import type { Frame, Phase, PhaseId } from './analysis/types'
import type { BallFlight } from './vision/ballTrack'
import { DEMOS, MISS_DEMOS, VIEW_YAW, yawOf, type DemoPart, type DemoSpec, type DemoView } from './faultDemoDials'
import type { Segment } from './stepMotion'
import type { MissKey } from './analysis/missCoaching'

/**
 * The rate the demonstration serves are built at. Faster than any clip the app
 * reads, because this is a drawing rather than a measurement and a smoother
 * replay costs nothing but a few more rows that are never stored.
 */
const DEMO_FPS = 60

/** The rig builds in a square image space — see `SAMPLE_VIDEO` in `sampleAnalysis`. */
export const DEMO_ASPECT = 1

/** One of the two serves: ready to finish, and where its keyframes fall. */
export interface DemoServe {
  frames: Frame[]
  phases: Phase[]
  /** Seconds into its own clip that contact happens — the shared zero. */
  contactT: number
  /** The ball this serve hits, from the release to the strings (L4.4). */
  ball?: BallFlight
}

export interface FaultDemo {
  /** The clean serve's keyframe where the fault shows, and where the picture parks. */
  moment: PhaseId
  /** The serve with the fault in it. */
  fault: DemoServe
  /** The same serve without it. */
  fix: DemoServe
  racket: 'left' | 'right'
  /** What to watch, named under the picture and painted on the faulty body (L4.5). */
  part: DemoPart
  /** Where the camera stands for both bodies (C1.2). */
  view: DemoView
  /**
   * Whether the picture must widen to hold the ball's whole flight: a toss
   * dialled away from the model's apex. A ball met behind the head is at the
   * strings, and widening for it only shrank both bodies (C1.2).
   */
  fitBall: boolean
}

/** A flight reflected with the body, for a left-hander. */
const mirrorFlight = (f: BallFlight): BallFlight => ({
  ...f,
  apex: { ...f.apex, x: DEMO_ASPECT - f.apex.x },
  samples: f.samples.map((s) => ({ ...s, x: DEMO_ASPECT - s.x })),
})

/**
 * A rig serve and the ball it hits, on the player's own side: what a
 * demonstration draws, and what its test diagnoses, ball and all.
 *
 * The rig builds right-handed serves. A left-hander is shown their own side,
 * because a mirror image of somebody else's arm is one more translation to do
 * while trying to picture a fault. The ball is built on the rig's own frames
 * and mirrored with the body.
 */
export function demoRig(
  dials: Partial<ServeDials>,
  racket: 'left' | 'right',
  apex = MODEL_TOSS_APEX,
): { frames: Frame[]; ball?: BallFlight } | undefined {
  const rig = buildServe({ ...dials, noise: 0, dropout: 0 }, DEMO_FPS)
  const frames = racket === 'left' ? mirrorFrames(rig, DEMO_ASPECT) : rig
  try {
    const skel = detectServe(frames, DEMO_FPS, racket)
    const flight = rigStrikeFlight(rig, skel.keys.contact, apex)
    const ball = flight && racket === 'left' ? mirrorFlight(flight) : flight
    return ball ? { frames, ball } : { frames }
  } catch {
    return undefined
  }
}

function built(dials: Partial<ServeDials>, racket: 'left' | 'right', apex?: number): DemoServe | undefined {
  const rig = demoRig(dials, racket, apex)
  if (!rig) return undefined
  try {
    const skel = detectServe(rig.frames, DEMO_FPS, racket)
    const phases = buildPhases(rig.frames, skel.keys)
    // Ready to finish only: the rig's lead-in and follow-through are a body
    // standing still, and a loop that spends half its time there is a loop the
    // eye stops watching. Times are the clip's own, so the ball still finds them.
    const span = rig.frames.slice(phases[0].frame, phases[phases.length - 1].frame + 1)
    const shift = phases[0].frame
    return {
      frames: span,
      phases: phases.map((p) => ({ ...p, frame: p.frame - shift })),
      contactT: rig.frames[skel.keys.contact].t,
      ...(rig.ball ? { ball: rig.ball } : {}),
    }
  } catch {
    return undefined
  }
}

/**
 * Build the demonstration for one fault, or nothing when there is none.
 *
 * `undefined` rather than a throw for every failure: this is an extra picture
 * beside a drill that is complete without it, and the button that asked for it
 * simply goes away.
 */
export function faultDemo(flaw: FlawId, racket: 'left' | 'right'): FaultDemo | undefined {
  const demo = DEMOS[flaw]
  return demo ? demoOf(demo, racket) : undefined
}

/** A miss's demonstration (Summit S2.4), built as a fault's is: see `MISS_DEMOS`. */
export function missDemo(miss: MissKey, racket: 'left' | 'right'): FaultDemo | undefined {
  const demo = MISS_DEMOS[miss]
  return demo ? demoOf(demo, racket) : undefined
}

function demoOf(demo: DemoSpec, racket: 'left' | 'right'): FaultDemo | undefined {
  // Both under one camera: the view the fault shows from (C1.2).
  const cameraYaw = yawOf(demo)
  const fault = built({ ...demo.dials, cameraYaw }, racket, demo.apex)
  // `CLEAN_SERVE` spelled out rather than `{}`, so a reader sees which serve
  // the fault is being measured against.
  const fix = built({ ...CLEAN_SERVE, cameraYaw }, racket)
  if (!fault || !fix) return undefined
  return { moment: demo.moment, fault, fix, racket, part: demo.part, view: demo.view ?? 'side', fitBall: demo.apex !== undefined }
}

/** Exposed for the test, which has to diagnose the same frames the picture is drawn from. */
/**
 * The lesson's "The fix" alone (Mirror M2.4): the clean model serve, from the
 * camera the fault is shown from, and the moment the fault is read at. For a
 * drill's key position drawn small, where the fault beside it isn't needed.
 * Every fix is the same clean serve, so one is built per camera and hand. A
 * miss with a demonstration of its own (S2.4) has its pose too (Summit S2.7).
 */
const fixes = new Map<string, DemoServe | undefined>()
export function fixPose(flaw: FlawId | MissKey, racket: 'left' | 'right'): { serve: DemoServe; moment: PhaseId } | undefined {
  const demo = flaw.includes('/') ? MISS_DEMOS[flaw as MissKey] : DEMOS[flaw as FlawId]
  if (!demo) return undefined
  const cameraYaw = yawOf(demo)
  const key = `${cameraYaw}|${racket}`
  if (!fixes.has(key)) fixes.set(key, built({ ...CLEAN_SERVE, cameraYaw }, racket))
  const serve = fixes.get(key)
  return serve ? { serve, moment: demo.moment } : undefined
}

/** The clean model serve from the side, for its six moments (Summit S2.6): one per hand, built once. */
export function modelServe(racket: 'left' | 'right'): DemoServe | undefined {
  const key = `${VIEW_YAW.side}|${racket}`
  if (!fixes.has(key)) fixes.set(key, built({ ...CLEAN_SERVE, cameraYaw: VIEW_YAW.side }, racket))
  return fixes.get(key)
}

/**
 * The part of the clean serve a drill step works on (Summit S2.3): see
 * `lib/stepMotion.ts`. Half pace is the same serve built at twice its time,
 * the same shape slower, and not the full serve played slowly: the player's
 * own speed control does that. The toss runs on to the ball's peak where that
 * comes after the trophy, so the toss is seen to its height.
 */
export function modelSegment(segment: Segment, racket: 'left' | 'right'): DemoServe | undefined {
  const serve = built(segment === 'half' ? { ...CLEAN_SERVE, motionSeconds: CLEAN_SERVE.motionSeconds * 2 } : CLEAN_SERVE, racket)
  if (!serve) return undefined
  const trophy = serve.phases.find((p) => p.id === 'trophy')?.frame
  if (trophy === undefined) return undefined
  const last = serve.frames.length - 1
  const peak = serve.ball ? serve.frames.findIndex((f) => f.t >= serve.ball!.apex.t) : -1
  const [from, to] = segment === 'toss' ? [0, Math.max(trophy, peak)] : segment === 'drop' ? [trophy, last] : [0, last]
  return {
    ...serve,
    frames: serve.frames.slice(from, to + 1),
    phases: serve.phases.filter((p) => p.frame >= from && p.frame <= to).map((p) => ({ ...p, frame: p.frame - from })),
  }
}

export const demoFrames = (dials: Partial<ServeDials>, racket: 'left' | 'right'): Frame[] | undefined =>
  demoRig(dials, racket)?.frames

/** The rate the frames from `demoFrames` are built at, for whoever detects on them. */
export { DEMO_FPS }
