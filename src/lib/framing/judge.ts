/**
 * What to tell somebody about their framing while they can still move the phone.
 *
 * The app already checks framing — `framingIssues` runs over six preview frames
 * inside `analyze`, and `blockingFramingIssue` refuses the worst of it. The
 * trouble is *when*: that check happens after the player has filmed, stopped,
 * uploaded and waited, so the earliest they can learn the phone was in a
 * position the engine cannot read from is about half a minute after the moment
 * the advice would have been worth anything.
 *
 * This module is that same judgement, taken over a live preview instead. It
 * deliberately owns no thresholds of its own. Every line it draws is drawn
 * somewhere else already:
 *
 *   · `framingIssues` decides cropped, unclear, too far and hands unseen.
 *   · `blockingFramingIssue` decides which of those the analyser would refuse.
 *   · `DEPTH_YAW_RANGE` decides which camera angles collapse a body axis.
 *   · `LEVEL_FROM` decides when a tilt is worth correcting for.
 *   · `placement.ts` decides how near, and how central, a player filming for a
 *     speed may stand (Summit S4.7), measured where the speed is read.
 *
 * That is not tidiness. A viewfinder with its own idea of "good enough" is worse
 * than no viewfinder: it would wave a clip through that the upload path then
 * refuses, and the player would have filmed on a green light. Asking the real
 * gate the real question is the only way that cannot happen.
 *
 * What this module does own is the ORDER. Several things can be wrong at once
 * and a player at a court can act on exactly one of them, so the table below is
 * a ranking and the ranking is the deliverable.
 */
import { imageXSplit } from '../analysis/axes'
import { blockingFramingIssue, frameHeightShare } from '../analysis/framingIssues'
import { LM, median } from '../analysis/geometry'
import { framingIssues } from '../analysis/framingIssues'
import { ANKLES_SEEN_FLOOR, MIN_STANDING_HEIGHT, NOSE_SHARE_OF_HEIGHT } from '../analysis/phases'
import { LEVEL_FROM, assessSpatial, type Spatial } from '../analysis/spatial'
import type { Frame, Landmark } from '../analysis/types'
import { cue } from '../analysis/voice'
import { PLACEMENT, SPEED_MAX_HEIGHT_SHARE, SPEED_MIN_SIDE_SHARE, SPEED_PLACEMENT, SPEED_SIDE_SPAN_FLOOR } from '../placement'
import type { Handedness } from '../storage/prefs'

/**
 * How many preview frames a verdict is taken over.
 *
 * Not chosen here. `assessSpatial` reads the seven frames ending at the index it
 * is handed — `readyIndex - 6` through `readyIndex` — and takes a median across
 * them, because a player rocking on their feet puts a few frames several degrees
 * off vertical and one of those drags a mean further than the tilt being
 * measured. Judging on a shorter ring than the function's own window would hand
 * that median fewer samples than it was written for; judging on a longer one
 * would show a verdict built partly from frames `assessSpatial` never saw.
 */
export const PREVIEW_WINDOW = 7

/**
 * What the preview showed, in the terms the ranking below argues about.
 *
 * Deliberately not "a yaw, a roll, a height and some visibilities" as four bare
 * numbers. Two of those four are only meaningful against thresholds that already
 * exist in `framingIssues`, and copying those thresholds in here to re-apply
 * them is precisely how a second opinion about framing gets born. So visibility
 * and apparent size arrive already judged, by the judge the upload path uses,
 * and the angles arrive as the `Spatial` the analysis pass would have built.
 */
export interface FramingReading {
  /**
   * `framingIssues`' own verdict on the preview frames. The same strings, from
   * the same function, that `blockingFramingIssue` gates a real upload on.
   */
  issues: readonly string[]
  /** Roll and yaw of the preview, or null when there was no pose to read them from. */
  spatial: Spatial | null
  /**
   * False when `spatial.yaw_deg` is `estimateYaw`'s fallback rather than a
   * reading — no standing height to divide the shoulder span by, so it returned
   * 45. That fallback happens to produce no advice, because 45 sits inside
   * `DEPTH_YAW_RANGE`; getting the right answer by luck is not a reason to let a
   * number nobody measured decide what a player is told.
   */
  yaw_measured: boolean
  /** How many preview frames went into the above. */
  samples: number
  /**
   * What the player is filming for (C4). Absent is `form`, the placement the
   * filming guide draws. `speed` is `SPEED_PLACEMENT`: six to seven metres back
   * with the phone on its side, so the ball stays in the picture after the hit.
   */
  placement?: Placement
  /** The preview's width over its height, when known: below 1 the phone is upright. */
  aspect?: number
  /** How tall the player stands, nose to ankle, as a share of the picture's height (`frameHeightShare`). */
  heightShare?: number
  /**
   * Where the player's middle stands across the picture, in picture widths
   * from its centre, positive towards the net (Summit S4.7). Only when the
   * racket hand is known and the shoulders and hips lie across the picture
   * enough to say which way the net is: a side-on server's front shoulder,
   * the one away from the racket, points at it.
   */
  across?: number
}

/** The two places the phone can stand, and what each one is for. */
export type Placement = 'form' | 'speed'

/**
 * Everything this can say.
 *
 * Listed worst first to match `RANKING` below, but the union is NOT the
 * ranking and nothing can make it one: a type has no runtime order, so no test
 * can pin this list against that table and the two drifted apart the first time
 * a call was added to both. `framingRanking()` is the only answer to "which of
 * these two wins", here and in the tests. This order is a courtesy to a reader
 * and it is allowed to be wrong; that one is checked.
 */
export type FramingCall =
  | 'looking'
  | 'no-player'
  | 'body-cut'
  | 'hands-unseen'
  | 'body-unclear'
  | 'head-cropped'
  | 'feet-cropped'
  | 'speed-upright'
  | 'speed-near'
  | 'speed-side'
  | 'too-far'
  | 'turn-off-square'
  | 'off-vertical'
  | 'ready'

/**
 * How much this costs, in the three tiers `blockingFramingIssue` already names.
 *
 * `refused` means the upload path throws this clip out — the player would film,
 * wait, and get a terminal screen. `hedged` means it survives with measurements
 * discounted or dropped. `clear` means nothing here would cost anything, which
 * is a claim about framing alone and about nothing else in the clip.
 */
export type FramingGrade = 'looking' | 'refused' | 'hedged' | 'clear'

export interface FramingVerdict {
  call: FramingCall
  grade: FramingGrade
  /** One instruction, through `voice.ts`, for the player to act on now. */
  cue: string
  /** Everything else that fired, still in ranked order. Nothing here is shown as advice. */
  also: FramingCall[]
}

/**
 * The ranking, worst first, with what each one costs and why it sits here.
 *
 * The three at the top are the three `blockingFramingIssue` refuses, in its
 * order, so that whenever the analyser would refuse this framing the call the
 * player sees is the reason it would refuse. `assertsRefusalsAreTopThree` in the
 * tests holds that together if either side moves.
 */
const RANKING: {
  call: FramingCall
  grade: Exclude<FramingGrade, 'looking'>
  /** The instruction, before `voice.ts` sees it. */
  say: string
  fires: (r: FramingReading) => boolean
}[] = [
  {
    // No pose at all. On an upload this is the flat refusal "I found no player
    // in that clip"; in a viewfinder it is the ordinary state of a phone that
    // has just been propped against a bag, so the wording is an invitation
    // rather than a verdict.
    call: 'no-player',
    grade: 'refused',
    say: '**Step into the shot** where the camera can see all of you.',
    fires: (r) => r.issues.includes('nobody-visible'),
  },
  {
    // Both ends outside the frame. Standing height falls back to the torso, but
    // the ground line is derived from the head, so with neither end visible the
    // ruler every height is measured against has no fixed point.
    call: 'body-cut',
    grade: 'refused',
    say: '**Turn the phone upright** and step back until your head and feet both fit.',
    fires: (r) => r.issues.includes('feet-cropped') && r.issues.includes('head-cropped'),
  },
  {
    // Neither wrist ever found. The swing, the drop, the toss and contact are
    // all read off a wrist, so there is no serve here to measure however good
    // the rest looks — and the model does not fail loudly, it infers a hand.
    // Said as distance when the framing agrees, because "move closer" is
    // something a player can act on.
    call: 'hands-unseen',
    grade: 'refused',
    say: '**Move the phone closer** until you fill the picture. I need to see your racket hand to check the swing.',
    fires: (r) => r.issues.includes('hands-unseen'),
  },
  {
    // Shoulders and hips unseen. Ranked straight after the refusals because
    // those four landmarks are what roll and yaw are read from and what the
    // fallback ruler is measured on — so with them gone, everything below this
    // line in the table is being decided on landmarks the tracker is guessing.
    call: 'body-unclear',
    grade: 'hedged',
    say: '**Move into better light** where the camera can see your shoulders and hips.',
    fires: (r) => r.issues.includes('body-unclear'),
  },
  {
    // Head out of shot. Above feet, because the fallback for a missing ground
    // line is a torso measurement and there is no fallback at all for a missing
    // head — standing height is taken from the nose, and a nose pinned to the
    // top edge of the picture shrinks every height in the report at once.
    call: 'head-cropped',
    grade: 'hedged',
    say: '**Tilt the phone up** until your head fits, with room above your racket.',
    fires: (r) => r.issues.includes('head-cropped'),
  },
  {
    call: 'feet-cropped',
    grade: 'hedged',
    say: '**Tilt the phone down or step back** until your feet fit. I measure everything against your height.',
    fires: (r) => r.issues.includes('feet-cropped'),
  },
  {
    // Filming for a speed with the phone upright (C4). Portrait reads a speed on
    // about none of the clips the bench has tried: the struck ball is out of the
    // side of the picture in two or three frames. The clip still analyses, so
    // hedged, and above `too-far`, because it is the one thing standing between
    // this placement and the reading it was chosen for.
    call: 'speed-upright',
    grade: 'hedged',
    say: '**Turn the phone on its side** for a speed. Upright, the ball leaves the picture before I can time it.',
    fires: (r) => r.placement === 'speed' && r.aspect !== undefined && r.aspect < 1,
  },
  {
    // Filming for a speed from the guide's distance or nearer (Summit S4.7).
    // On the simulated serves a 60 fps clip from four to five metres times
    // the ball about one serve in five, and from six to seven metres three in
    // four. Above the side row: stepping back moves where the player stands
    // in the picture.
    call: 'speed-near',
    grade: 'hedged',
    say: `**Move the phone further back**, ${SPEED_PLACEMENT.distance} from you. From nearer, the ball is out of the picture too soon to time.`,
    fires: (r) => r.placement === 'speed' && r.heightShare !== undefined && r.heightShare > SPEED_MAX_HEIGHT_SHARE,
  },
  {
    // Filming for a speed with the player in the middle of the picture, or on
    // the net's side of it (Summit S4.7). The ball flies towards the net, so
    // the half of the picture on that side is its room; with the player in
    // the middle a 60 fps clip reads about two serves in five, and on the
    // net's side almost none.
    call: 'speed-side',
    grade: 'hedged',
    say: '**Turn the phone towards the net**, so you stand in the half of the picture away from it. The ball flies through the other half.',
    fires: (r) => r.placement === 'speed' && r.across !== undefined && r.across > -SPEED_MIN_SIDE_SHARE,
  },
  {
    // Standing small in frame. Below the crops on purpose: every measurement in
    // the report is a ratio of the player's own body, so distance costs
    // sharpness rather than moving the ruler. It refuses only when it takes the
    // hands with it, which is `hands-unseen`, four rows above.
    call: 'too-far',
    grade: 'hedged',
    say: '**Move the phone closer** until you fill the picture from head to feet.',
    // Not in the speed placement, which is far on purpose (C4). The cost does
    // not go away — the report still hedges what distance blurs — so the speed
    // placement's own ready line says it instead of this one asking the player
    // to undo the placement they chose. It never refuses either way: a body too
    // small to find the hands is `hands-unseen`, which stays.
    fires: (r) => r.issues.includes('too-far-away') && r.placement !== 'speed',
  },
  /*
   * No row for dead side-on (L1.10). There was one — "Move the phone a step
   * round" — and it fired at exactly the placement the filming guide draws,
   * so a player who followed the guide to the letter was told to move. Side-on
   * is the view the engine needs most: contact in front, the toss front to
   * back, the chest's turn. What it cannot see — a toss or a body drifting
   * sideways — every report from that angle says, with where to film to check
   * (`angleReach.ts`). The live check now accepts the guide's own placement.
   */
  {
    // Front or back on, below the bottom of DEPTH_YAW_RANGE. The clip still
    // works — the filming guide says so — but how far in front of the body
    // contact happens is inferred rather than seen, and four measurements are
    // hedged for it.
    call: 'turn-off-square',
    grade: 'hedged',
    say: `**Move the phone round to your side**, ${PLACEMENT.where}. From the front, I can’t see how far in front you hit.`,
    fires: (r) => collapsed(r) === 'depth',
  },
  {
    /*
     * Last, and the only one here that the pipeline repairs rather than
     * suffers: the frame is rotated back onto the player's own standing axis
     * before anything is measured. What it costs is confidence in that
     * correction, and it is the cheapest thing on this list to fix.
     *
     * NAMED FOR WHAT WAS SEEN, NOT FOR A CAUSE. This fires on `roll_deg`, which
     * `estimateRoll` reads as the angle of the player's own shoulder-mid-over-
     * ankle-mid axis off image vertical — a single number that a tilted phone
     * and a leaning player produce identically. spatial.ts says so three lines
     * above the constant this row imports ("a body leaning on its own two
     * degrees looks the same as a phone held two degrees off"), and a probe
     * over the rig confirms it: rotating the upper body about the ankle
     * midpoint by 5/8/12 degrees with the phone level returns byte-identical
     * `roll_deg` and the same call as `unlevelFrames` tilting the phone by the
     * same angles with the player upright. That is harmless in the analysis
     * path, which corrects the frame and discounts confidence without telling
     * anybody to move. In a viewfinder it is not: an earlier version of this
     * row said "Straighten the phone so it sits level", which sends a player
     * with a natural stance lean on a correctly-aimed tripod to tilt the one
     * object in the picture that was already right. So the cue reports the
     * picture, names both cheap fixes, and admits it cannot separate them.
     */
    call: 'off-vertical',
    grade: 'hedged',
    say: '**Straighten up, and check the phone is level.** One of the two is leaning and I can’t tell which.',
    // Where levelling starts (H37). At the old 4° a level phone's own stance,
    // 3.3° to 5.1° on the Bath serves, was told to check the phone.
    fires: (r) => r.spatial !== null && Math.abs(r.spatial.roll_deg) >= LEVEL_FROM,
  },
]

/** What the good state says. Kept beside the table so the editor sees them together. */
const READY_CUE = '**Film from here.** I can see all of you, from a good angle.'

/** The good state in the speed placement (C4), saying what the distance costs. */
const SPEED_READY_CUE = '**Film from here.** Keep the net side clear for the ball, and expect a rougher swing check from this far.'

/** And what it says before there is anything to judge. */
const LOOKING_CUE = '**Stand where you will serve** and hold still while I look.'

/**
 * Which body axis, if either, has collapsed into the lens at this yaw.
 *
 * Asked through `imageXSplit` rather than by comparing the yaw to
 * `DEPTH_YAW_RANGE` here, because that file is the sole owner of what image x
 * means at an angle and it already splits the window per axis — the two ends
 * fail opposite axes and a single `depth_unreliable` flag cannot say which.
 */
function collapsed(r: FramingReading): 'depth' | 'lateral' | null {
  if (!r.spatial || !r.yaw_measured) return null
  const split = imageXSplit(r.spatial.court_yaw_deg, r.spatial.roll_confidence)
  if (!split.depth.readable) return 'depth'
  if (!split.lateral.readable) return 'lateral'
  return null
}

/**
 * The whole ranking, applied.
 *
 * Grade comes from `blockingFramingIssue` at the top of the list rather than
 * from the table, so this can never call something survivable that the upload
 * path is about to throw out. The table's own grade is used for everything the
 * refusal gate does not claim.
 */
export function judgeFraming(r: FramingReading): FramingVerdict {
  if (r.samples < PREVIEW_WINDOW && !r.issues.includes('nobody-visible')) {
    return { call: 'looking', grade: 'looking', cue: cue(LOOKING_CUE), also: [] }
  }

  const fired = RANKING.filter((row) => row.fires(r))
  if (!fired.length) {
    return { call: 'ready', grade: 'clear', cue: cue(r.placement === 'speed' ? SPEED_READY_CUE : READY_CUE), also: [] }
  }

  const [worst, ...rest] = fired
  const refusing = blockingFramingIssue([...r.issues]) !== undefined

  return {
    call: worst.call,
    grade: refusing ? 'refused' : worst.grade,
    cue: cue(worst.say),
    also: rest.map((row) => row.call),
  }
}

/** Every cue this can put on screen, for the editor to run over. */
export const everyFramingCue = (): string[] => [
  LOOKING_CUE,
  READY_CUE,
  SPEED_READY_CUE,
  ...RANKING.map((row) => row.say),
]

/** The ranking's call ids, in order, so a test can pin the order down. */
export const framingRanking = (): FramingCall[] => RANKING.map((row) => row.call)

/* ------------------------------------------------------ reading the preview */

/**
 * Standing height in image units, from the preview window.
 *
 * Medians rather than a single frame, and the constants are `detectServe`'s
 * own, imported: the feet stay put so their median is the ground, and the nose
 * sits at `NOSE_SHARE_OF_HEIGHT` of standing height above it.
 *
 * The recipe is NOT identical, and the difference is the window. `detectServe`
 * takes its head reading across only the opening ~30% of the stance, because
 * the player it is looking at is about to sink into the load and a median over
 * the whole window would measure them mid-crouch. There is no motion to slice
 * here — the preview is `PREVIEW_WINDOW` frames of somebody standing in front
 * of a propped phone — so this takes the median across all of it. For a player
 * standing still the two agree; for a player walking into shot they do not, and
 * nothing here gates on stillness, so this is a known limit rather than an
 * equivalence.
 *
 * Returns null rather than a number whenever the ankles are not actually in
 * shot. `detectServe`'s fallback at that point is torso length over
 * `TORSO_SHARE_OF_HEIGHT`, which is a second ruler with its own error; the
 * player is already being told their feet are cropped by the row above this one
 * in the ranking, so a hedged height buys nothing they are not already fixing.
 */
export function standingHeight(frames: readonly Frame[]): number | null {
  if (!frames.length) return null

  const ankles: Landmark[] = []
  for (const f of frames) {
    const l = f.image[LM.leftAnkle]
    const r = f.image[LM.rightAnkle]
    if (l) ankles.push(l)
    if (r) ankles.push(r)
  }
  if (!ankles.length) return null
  if (median(ankles.map((a) => a.visibility ?? 0)) < ANKLES_SEEN_FLOOR) return null

  const noses = frames.map((f) => f.image[LM.nose]?.y).filter((y): y is number => y !== undefined)
  if (!noses.length) return null

  const height = (median(ankles.map((a) => a.y)) - median(noses)) / NOSE_SHARE_OF_HEIGHT
  return Number.isFinite(height) && height > MIN_STANDING_HEIGHT ? height : null
}

/**
 * Turn a window of preview frames into the reading the ranking argues about.
 *
 * `assessSpatial` is asked for the last frame in the window, which is exactly
 * the seven-frame span it reads back over when the window is `PREVIEW_WINDOW`
 * long. Handing it a zero height when there is none is safe and deliberate: it
 * returns its own 45-degree fallback, and `yaw_measured` records that the number
 * came from there so nothing downstream mistakes it for a measurement.
 */
export function readFraming(frames: readonly Frame[], opts: { hand?: Handedness; aspect?: number } = {}): FramingReading {
  const issues = framingIssues([...frames])
  if (!frames.length) {
    return { issues, spatial: null, yaw_measured: false, samples: 0 }
  }

  const height = standingHeight(frames)
  const share = frameHeightShare(frames)
  const across = opts.hand && opts.aspect ? acrossOf(frames, opts.hand, opts.aspect, share) : undefined
  return {
    issues,
    spatial: assessSpatial([...frames], frames.length - 1, height ?? 0),
    yaw_measured: height !== null,
    samples: frames.length,
    ...(share > 0 ? { heightShare: share } : {}),
    ...(across !== undefined ? { across } : {}),
  }
}

/**
 * Where the player's middle stands across the picture, positive towards the
 * net (`FramingReading.across`), or undefined when the picture can't say
 * which way the net is.
 *
 * The net's side is read off the body, as nothing else in the picture is
 * known: a side-on server's shoulders and hips point at the net, front
 * shoulder first, and the front one is the one away from the racket. On the
 * six Bath serves filmed from 45 to 135 degrees round either side, at the
 * guide's distance and the speed placement's, this named the net's side on
 * every one (`serveSpeed.test.ts`). Filmed from the front or behind the line
 * points into the lens and shrinks, so below `SPEED_SIDE_SPAN_FLOOR` of the
 * player's height it says nothing.
 */
function acrossOf(frames: readonly Frame[], hand: Handedness, aspect: number, share: number): number | undefined {
  if (!(share > 0) || !(aspect > 0)) return undefined
  const [front, back] = hand === 'right' ? [LM.leftShoulder, LM.rightShoulder] : [LM.rightShoulder, LM.leftShoulder]
  const [frontHip, backHip] = hand === 'right' ? [LM.leftHip, LM.rightHip] : [LM.rightHip, LM.leftHip]
  const spans: number[] = []
  const middles: number[] = []
  for (const f of frames) {
    const a = f.image[front]
    const b = f.image[back]
    const c = f.image[frontHip]
    const d = f.image[backHip]
    if (!a || !b || !c || !d) continue
    spans.push((a.x - b.x + c.x - d.x) / 2)
    middles.push((c.x + d.x) / 2)
  }
  if (!spans.length) return undefined
  const span = median(spans)
  if (Math.abs(span) < SPEED_SIDE_SPAN_FLOOR * share) return undefined
  return Math.sign(span) * (median(middles) / aspect - 0.5)
}

/**
 * One preview detection, in the shape the analysis engine measures.
 *
 * The aspect correction is the `Frame` contract in types.ts, not a local choice:
 * image x is normalised by width and y by height, so on anything but a square
 * video they are different units, and scaling x by the aspect ratio is what puts
 * a 2D distance between two landmarks back on one scale. `assessSpatial` reads a
 * shoulder span and a body angle off exactly those distances, so a preview built
 * without this would report a yaw and a roll that belong to a stretched picture.
 */
export function previewFrame(
  image: readonly { x: number; y: number; z: number; visibility?: number }[],
  world: readonly { x: number; y: number; z: number; visibility?: number }[],
  aspect: number,
  index: number,
  t: number,
): Frame {
  const safe = aspect > 0 ? aspect : 1
  return {
    index,
    t,
    image: image.map((l) => ({ x: l.x * safe, y: l.y, z: l.z, visibility: l.visibility ?? 1 })),
    world: world.map((l) => ({ x: l.x, y: l.y, z: l.z, visibility: l.visibility ?? 1 })),
    visibility: 0,
  }
}
