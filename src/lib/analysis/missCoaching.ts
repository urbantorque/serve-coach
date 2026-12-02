/**
 * Coaching for the graded misses no named fault covers (Teach T1.2 to T1.4).
 *
 * Eleven faults have a ladder and a lesson (`progressions.ts`, `lessons.ts`),
 * and eight of the 29 ways a card row can miss reach one of them through the
 * number they share (`faultForMetric`). The other 21 had one line and one
 * drill. This is where each of them gets the same as a fault: a feel, three
 * to five steps from the most guided to the most like a match, an easier way
 * in, the mistake to watch for, the bar for moving up, what it costs and what
 * good looks like, every claim cited or marked as coaching.
 *
 * Keyed by the miss, `metric/side`, because the two sides of one row are
 * opposite problems: a toss let go too low and one let go too high are not
 * one fix, and giving both the same drill is how "Speed up after the trophy"
 * came to be handed to a player who already rushed after it.
 *
 * WHERE IT COMES FROM. The research brief, `.scratch/research-drills.md`,
 * with its sources, as `progressions.ts` was built: Feel Tennis (FT), Essential
 * Tennis (ET), Top Tennis Training (TTT), Intuitive Tennis (IT, by title only),
 * the LTA, the USTA, the ITF's constraints-led review (ITF1) and Kovacs (K).
 * No step holds a position: a pose held is a pause learned (`progressions.ts`).
 *
 * Runtime imports stay one way: `progressions.ts` reads this table, so this
 * file takes nothing but types from it.
 */
import { DRILLS, METRICS } from './coaching'
import type { FlawId } from './flaws'
import { POINTS, THREE_DEPTHS, selfChecked, served } from './ladderSteps'
import { COACHING, type Lesson } from './lessons'
import type { MissSide, Progression } from './progressions'

/*
 * Steps more than one miss uses, written once. Where a fault's ladder has a
 * step of the same name (`progressions.ts`), the words are the same.
 */
const SOCK = selfChecked(DRILLS.ball_in_a_sock, 'Move up when the sock never goes slack at the top of the swing.')
const BEHIND_BACK = selfChecked(
  {
    name: 'Swing from behind your back',
    how: 'Start with the racket hanging down your back, tip to the ground, on a loose grip, then swing up.',
    reps: '10 swings',
  },
  'Move up when every swing goes from behind your back to full reach without stopping.',
)
const LOOSE_THROWS = selfChecked(
  {
    name: 'Loose overarm throws',
    how: 'Throw an old ball overarm, high and far, with a loose wrist. Let your hand turn over after the throw by itself.',
    reps: '10 throws',
  },
  'Move up when your hand turns over after every throw without you making it.',
)
const SWISH = selfChecked(
  {
    name: 'Swish at the ball',
    how: 'Swing without a ball, holding the racket as lightly as you can without letting go. Listen for the swish.',
    reps: '10 swings',
  },
  'Move up when the swish is loudest out in front of you, where the ball would be.',
)
/** The row's own drill, served. */
const LOOSE_ARM_SERVE = served(METRICS.dropToContact.drill)
const HALF_PACE = served({
  name: 'Half-pace serves',
  how: 'From the baseline at half pace, use your full serve and swing the racket up and forward at the ball.',
  reps: '20 serves',
})
const SEATED = selfChecked(
  { name: 'Seated serves', how: 'Sit side-on on a bench and serve into the fence with the racket already up.', reps: '15 serves' },
  'Move up when twelve of fifteen reach the fence from the bench.',
)
const BEND_AS_YOU_TOSS = selfChecked(
  {
    name: 'Bend as you toss',
    how: 'Swing without a ball, slowly. Bend your knees as the tossing arm goes up, then push up and swing in one move.',
    reps: '10 swings',
  },
  'Move up when the push and the swing start together, with no wait between them.',
)
const HOP_THE_LINE = selfChecked(
  {
    name: 'Hop the line',
    how: 'Stand behind a line and swing without a ball, hopping over it: a quick bend, then a quick push up and over.',
    reps: '10 swings',
  },
  'Move up when you land over the line on every swing in one bounce.',
)
const COUNTED_SERVES = served({
  name: 'Service line, one, two, three',
  how: 'From the service line, count one as you toss, two as you bend, three as you push and hit. Keep the gaps even.',
  reps: '20 serves',
})
/** The toss height ladder's third step, in its words (`progressions.ts`). */
const EVERY_TOSS = served({
  name: 'Swing at every toss',
  how: 'From the service line at half pace, swing at every toss, even the bad ones. Hit the ball as it starts to come down.',
  reps: '20 serves',
})
const RAIL_TOSS = selfChecked(DRILLS.rail_height_toss, 'Move up when sixteen of twenty tosses peak level with the rail.')
const TOSS_IN_FRONT = selfChecked(
  {
    name: 'Toss in front',
    how: 'Toss without swinging and let the ball land about a racket length in front of your front foot.',
    reps: '15 tosses',
  },
  'Move up when twelve of fifteen land in front of your front foot.',
)

/** A graded miss: a card row and the side of its band it fell outside. */
export type MissKey = `${string}/${MissSide}`

export const missKey = (metric: string, side: MissSide): MissKey => `${metric}/${side}`

/** A miss's own coaching: a ladder and a lesson, as a fault has. */
export interface MissCoaching {
  ladder: Progression
  lesson: Lesson
}

/**
 * Misses whose own line already names a fault's fix, coached by that fault's
 * ladder and lesson:
 *
 * - a short swing from the racket drop says "let the racket fall fully behind
 *   your back first": the racket drop's ladder (T1.2);
 * - a hand sunk far below the shoulder says "keep the elbow up so the racket
 *   stays behind your back": the collapsed elbow's (T1.3);
 * - an arm still bent at the hit says "reach up to the ball with a straight
 *   arm": low contact's, whose cue is the arm fully stretched (T1.3);
 * - knees that barely bend say "bend your knees ... then push straight up":
 *   the leg push's ladder, which starts with exactly that (T1.4);
 * - a ball met below full reach says "reach up and hit at the top": low
 *   contact's, the row beside it reading the hand (T1.4);
 * - a hit at or past the top of the reach says "keep the toss in front so
 *   you never lean back to reach it": contact in front's (T1.4).
 */
export const MISS_ALIASES: Partial<Record<MissKey, FlawId>> = {
  'dropToContact/low': 'shallow_drop',
  'dropDepth/high': 'collapsed_elbow',
  'armExtension/low': 'low_contact',
  'kneeBend/low': 'no_leg_drive',
  'ballContactHeight/low': 'low_contact',
  'contactHeight/high': 'contact_behind',
  'ballContactHeight/high': 'contact_behind',
}

export const MISS_COACHING: Partial<Record<MissKey, MissCoaching>> = {
  /*
   * Slow after the trophy: the swing slows or stops at the top, then starts
   * again from still. The brief's fault 11, the hitch: a continuous loop
   * (FT4), a counted rhythm, medium, soft, fast (FT5, and Intuitive Tennis's
   * 1-2-3, IT1), the racket arm a beat behind the tossing arm (IT4, FT14),
   * the abbreviated serve as the way in (ITF1; Elliott 2003 found its speed
   * and load close to a full serve's), and one-serve points (LTA2).
   */
  'loadRatio/high': {
    ladder: {
      now: 'After your toss, your racket stops behind your head before you swing up. Good servers don’t stop there.',
      cue: 'Keep the racket moving from the toss to the hit, with no stop at the top.',
      say: 'No stop at the top',
      steps: [
        selfChecked(
          {
            name: 'Sock, then racket',
            how: 'Swing a ball in a sock overhead in one loop, then make the same loop with your racket.',
            reps: '10 of each',
          },
          'Move up when neither the sock nor the racket stops at the top on ten swings.',
        ),
        served({
          name: 'Start behind your back',
          how: 'From the service line, start with the racket already hanging behind your back, toss, and swing up as the ball leaves your hand.',
          reps: '15 serves',
        }),
        served({
          name: 'Toss and swing as one',
          how: 'From the baseline at half pace, start the racket up as you toss, so the toss and the swing make one movement.',
          reps: '20 serves',
        }),
        served({
          name: 'Two words, no gap',
          how: 'At full pace, say “up” as you toss and “hit” as you swing, with no gap between the two words.',
          reps: '20 serves',
        }),
        POINTS,
      ],
      easier: 'Start with the racket already behind your back and toss lower, so there is nothing to wait for at the top.',
      mistake: 'Holding the trophy pose to get it right. The trophy is a moment you swing through, never a place to wait.',
      pass: 4,
      know: 'The swing feels like one movement, and you hit the ball near the top of the toss instead of waiting for it to fall.',
      confirm: 'Film again and I’ll time it: from the trophy to the hit should take about a third of a second.',
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'Skilled servers take about a third of a second from the trophy to the hit.',
          from: 'tubez2021',
        },
        {
          kind: 'pace',
          text: 'A swing that stops at the top starts again from still, and loses the speed your legs gave it.',
          from: COACHING,
        },
      ],
      good: { text: 'The racket keeps moving from the toss to the hit, slowest at the top and fastest at the ball.', from: COACHING },
    },
  },

  /*
   * Rushed after the trophy: most of the serve spent getting to the top, then a
   * hurried swing from there. The brief's fault 12: the legs' push and the
   * swing started together (FT14, IT4), a quick bend and drive with no wait at
   * the bottom (TTT1, TTT3), a counted rhythm (FT5), and the back-leg serve,
   * which leaves one leg to time (K4). The double knee bend is Intuitive
   * Tennis's name for the common mistake (IT2).
   */
  'loadRatio/low': {
    ladder: {
      now: 'You take a long time getting to the top, then rush the swing from there to the ball.',
      cue: 'Let the ball leave your fingers as your knees bend, then push up and swing in one go.',
      say: 'Bend, then push and swing',
      steps: [BEND_AS_YOU_TOSS, COUNTED_SERVES, served(DRILLS.back_leg_serve), THREE_DEPTHS, POINTS],
      easier: 'Serve at half pace with your weight on your back leg only, so there is one leg to time instead of two.',
      mistake: 'Bending your knees twice: down, partway up, then down again. Bend once, and push up from there.',
      pass: 4,
      know: 'Your knees bend as the ball goes up, and the swing starts the moment you push up, with no wait at the bottom.',
      confirm: 'Film again and I’ll time your swing from the trophy to the hit: about a third of a second is the aim.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A long wait at the bottom lets the spring in your legs fade before the swing can use it.',
          from: COACHING,
        },
      ],
      good: { text: 'Your knees bend as the ball goes up, and the push and the swing start together.', from: COACHING },
    },
  },

  /*
   * A slow swing from the racket drop to the ball: the racket steered rather
   * than thrown. Feel Tennis's loose throws and deep drop (FT3, FT4), Essential
   * Tennis on a tight grip shortening the drop (ET5), the dangle start as the
   * way in (FT4), and the USTA's three-length serve (USTA1).
   */
  'dropToContact/high': {
    ladder: {
      now: 'You steer the racket up from the drop instead of throwing it, so it reaches the ball slowly.',
      cue: 'Hold the racket lightly and let its head whip up to the ball, faster than your hand.',
      say: 'Loose grip, let it whip',
      steps: [LOOSE_THROWS, SWISH, LOOSE_ARM_SERVE, THREE_DEPTHS, POINTS],
      easier: 'Start with the racket already hanging down your back on a loose grip, and swing up from there.',
      mistake: 'Squeezing the grip to hit harder. A tight hand slows the racket, and a loose one lets it speed up.',
      pass: 4,
      know: 'You hear a louder swish at the hit, and the ball comes off faster for less effort.',
      confirm: 'Film again and I’ll time your swing up from the drop: it should be quick and loose.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A racket steered up to the ball arrives slower than one thrown at it, so the serve loses pace.',
          from: COACHING,
        },
      ],
      good: { text: 'The racket head falls behind you, then whips up to the ball faster than your hand moves.', from: COACHING },
    },
  },

  /*
   * The arm and the racket (T1.3). An arm held straight through the drop, so
   * the racket circles round the side: the brief's fault 6 names it as the
   * collapsed elbow's opposite ("Arm Too Straight in the Trophy Phase", IT2)
   * and teaches both with throws (TTT1, K7, LTA3), the dangle start (FT4) and
   * an abbreviated start (ITF1). Its common mistake is ET4's "YMCA" elbow.
   */
  'elbowAtDrop/high': {
    ladder: {
      now: 'In your video the racket swings round your side as it falls, instead of hanging down your back.',
      cue: 'Let your elbow bend as the racket falls, so the racket head hangs down your back before you throw it up.',
      say: 'Bend, then throw',
      steps: [
        selfChecked(DRILLS.overhead_throw, 'Move up when every throw peaks well above net height, your elbow leading.'),
        BEHIND_BACK,
        served({
          name: 'Throw it from the service line',
          how: 'From the service line at easy pace, let the racket fall behind you and throw its head up at the ball.',
          reps: '20 serves',
        }),
        HALF_PACE,
        POINTS,
      ],
      easier: 'Kneel on one knee, start with the racket up behind your head, and serve, so only your arm does the work.',
      mistake: 'Hoisting the elbow high and early to look right. Let it bend as the racket falls, and throw from there.',
      pass: 4,
      know: 'You feel the racket head hang down your back for a moment before it swings up.',
      confirm: 'Film again and I’ll check your elbow in the racket drop: bent into an L, with the racket hanging behind you.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A straight arm swings the racket round your side, so it has less room to speed up behind you.',
          from: COACHING,
        },
      ],
      good: { text: 'The elbow bends as the racket falls, so the racket head hangs down your back before it swings up.', from: COACHING },
    },
  },

  /*
   * An arm bent tight, the racket jammed against the back: a drop forced
   * rather than let happen. Feel Tennis's deep drop and loose throws (FT3,
   * FT4); forcing it by pulling the hand down the back is the brief's named
   * mistake for the racket drop.
   */
  'elbowAtDrop/low': {
    ladder: {
      now: 'In your video the racket ends up jammed against your back as it falls, with no room to swing.',
      cue: 'Keep the arm loose and let the racket fall away from your back, not pulled in against it.',
      say: 'Loose arm, let it fall',
      steps: [SOCK, LOOSE_THROWS, LOOSE_ARM_SERVE, THREE_DEPTHS, POINTS],
      easier: 'Start with the racket already hanging down your back on a loose grip, and swing up from there.',
      mistake: 'Pulling the racket down your back to feel a deep drop. A loose arm lets the racket fall by itself.',
      pass: 4,
      know: 'The racket falls freely behind you without touching your back, and the swing up feels loose.',
      confirm: 'Film again and I’ll check your elbow in the racket drop: bent, with room between the racket and your back.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A racket jammed against your back has no room to speed up before it swings at the ball.',
          from: COACHING,
        },
      ],
      good: { text: 'The arm stays loose, and the racket falls freely behind your back with room to swing.', from: COACHING },
    },
  },

  /*
   * The hand never under the elbow: the racket pushed up at the ball, not
   * thrown. The dangle start puts the hand under the elbow before the swing
   * (FT4), the sock keeps it loose (FT4), and throwing is the way in, since a
   * throw does it unasked (K7, TTT1).
   */
  'handUnderElbow/low': {
    ladder: {
      now: 'Your hand stays above your elbow as your arm goes up, so you push the racket up rather than throw it.',
      cue: 'Let the racket hang behind you, your hand below your elbow, then throw it up at the ball.',
      say: 'Hang it, then throw',
      steps: [BEHIND_BACK, LOOSE_THROWS, LOOSE_ARM_SERVE, THREE_DEPTHS, POINTS],
      easier: 'Throw an old ball overarm, high and far. A real throw puts your hand under your elbow without you trying.',
      mistake: 'Gripping the racket tight to control it. A tight hand holds the racket up, so it never hangs.',
      pass: 4,
      know: 'You feel the racket tip point at the court behind you before it swings up.',
      confirm: 'Film again and I’ll check where your hand hangs in the racket drop: under your elbow.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A racket pushed up at the ball travels a shorter way, so it arrives slower than one thrown.',
          from: COACHING,
        },
      ],
      good: { text: 'As the arm goes up, your hand hangs under your elbow and the racket tip points at the court.', from: COACHING },
    },
  },

  /*
   * An arm locked straight at the hit. The loose-arm progression the slow
   * swing from the drop uses (FT3, FT4, ET5), and the three-finger grip as the
   * way in (FT2).
   */
  'armExtension/high': {
    ladder: {
      now: 'In your video your elbow has no give left at the hit, which slows the racket head as it meets the ball.',
      cue: 'Reach up with a long, loose arm, and let the racket head do the last of the reaching.',
      say: 'Long and loose',
      steps: [LOOSE_THROWS, SWISH, LOOSE_ARM_SERVE, THREE_DEPTHS, POINTS],
      easier: 'Hold the racket with three fingers and your thumb, and swing without a ball, letting the racket head lead.',
      mistake: 'Locking the elbow to reach the ball. Reach with your legs and body, and keep the arm long but loose.',
      pass: 4,
      know: 'Your arm feels long but loose at the hit, and the racket head snaps through the ball.',
      confirm: 'Film again and I’ll check your arm at the hit: long, with a slight bend left at the elbow.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A locked arm can’t give at the ball, so the racket head slows as it arrives.',
          from: COACHING,
        },
      ],
      good: { text: 'At the hit your arm is long but loose, with a slight bend left at the elbow.', from: COACHING },
    },
  },

  /*
   * Shoulders level, the hitting one high: no tilt. Pointing the tossing arm
   * high sinks the hitting shoulder (the row's own drill), seated serves show
   * the trunk with the legs out of play (TTT2), and swinging up from the
   * service line asks for the tilt (USTA1). One shoulder over the other is
   * Feel Tennis's (FT13); bending at the waist instead is its named mistake.
   */
  'shoulderTilt/low': {
    ladder: {
      now: 'In your video your hitting shoulder stays as high as the other, so the racket comes down across the ball.',
      cue: 'Point your tossing arm up at the ball, so your hitting shoulder sinks below it.',
      say: 'Point up, shoulder down',
      steps: [
        selfChecked(METRICS.shoulderTilt.drill, 'Move up when your hitting shoulder sits under your tossing one on every swing.'),
        SEATED,
        served(DRILLS.up_and_out),
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Stand side-on and throw an old ball high overhead. A high throw tilts your shoulders for you.',
      mistake: 'Bending at the waist to get the shoulder down. Tilt the shoulders as one piece, with your middle straight.',
      pass: 4,
      know: 'Your hitting shoulder dips under the tossing one before the swing, and fewer serves find the net.',
      confirm: 'Film again from behind and I’ll check your shoulders: the hitting one under the tossing one.',
    },
    lesson: {
      costs: [
        {
          kind: 'net',
          text: 'With level shoulders the racket swings across the ball instead of up at it, so more serves find the net.',
          from: COACHING,
        },
      ],
      good: { text: 'Your tossing shoulder points up and your hitting shoulder sits under it, one over the other.', from: COACHING },
    },
  },

  /*
   * Shoulders tilted steeply, usually by arching the lower back to reach a
   * toss that went behind. The row's own fix says so. The toss goes in front
   * first (the brief's fault 3), then a tall middle at half pace; the
   * cost is the lower back's, which the posture lesson cites.
   */
  'shoulderTilt/high': {
    ladder: {
      now: 'In your video you lean back from the waist, usually to reach a toss that went behind you.',
      cue: 'Stand tall through your middle, and toss in front so you never lean back to reach.',
      say: 'Tall middle, toss in front',
      steps: [
        TOSS_IN_FRONT,
        served({
          name: 'Tall serves from the service line',
          how: 'From the service line at half pace, toss in front and swing up with your hips under your shoulders.',
          reps: '20 serves',
        }),
        HALF_PACE,
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Toss lower and further in front, so the ball comes to you and you never reach back for it.',
      mistake: 'Arching your lower back to reach a toss that drifted behind you. Move the toss in front, and stay tall.',
      pass: 4,
      know: 'You stay tall through your middle, and the toss comes down in front of you instead of over your head.',
      confirm: 'Film again from behind and I’ll check your shoulders: tilted, with your middle straight.',
    },
    lesson: {
      costs: [
        {
          kind: 'body',
          text: 'Elite young players with low back pain had more sideways force through the lower back while serving.',
          from: 'campbell2013',
        },
      ],
      good: {
        text: 'Your body stays straight and tilts as one piece, one shoulder above the other, rather than bending at the waist.',
        from: COACHING,
      },
    },
  },

  /*
   * The legs and the toss (T1.4). The ball let go below eye level: the
   * brief's fault 2, with Kovacs's straight-arm release between eye level and
   * the top of the head (K2) as the row's own drill, the fence-rail target
   * (TTT3, TTT4) and a swing at every toss (ITF1).
   */
  'releaseHeight/low': {
    ladder: {
      now: 'In your video the ball leaves your hand below eye level, so it has further to climb and wanders more.',
      cue: 'Lift the ball with a straight arm and let it roll off your fingertips at head height or above.',
      say: 'Straight arm, let go high',
      steps: [
        selfChecked(METRICS.releaseHeight.drill, 'Move up when twelve of fifteen leave your fingers at head height or above.'),
        RAIL_TOSS,
        EVERY_TOSS,
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Toss something heavier, like a small water bottle, to feel a slow lift instead of a flick.',
      mistake: 'Flicking the ball from a bent elbow or wrist. Lift with a straight arm and let the ball leave your fingers.',
      pass: 4,
      know: 'The ball leaves your fingers above your head and goes straight up without spinning.',
      confirm: 'Film again and I’ll check where you let go: between eye level and the top of your head.',
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'A ball let go low has further to climb, so a small error in your arm grows into a wandering toss.',
          from: COACHING,
        },
      ],
      good: { text: 'The ball leaves your fingers between eye level and the top of your head, your arm straight.', from: COACHING },
    },
  },

  /*
   * The ball let go at the top of the reach: up on the toes before the ball
   * left the hand. The row's own fix keeps the heels down until the knees
   * have bent; the steps are the counted bend and push the rushed swing uses
   * (FT14, TTT1), with the back-leg serve as the way in (K4).
   */
  'releaseHeight/high': {
    ladder: {
      now: 'You rise onto your toes before the ball leaves your hand, so you let go at the top of your reach.',
      cue: 'Let the ball go as your knees bend, heels down, then push up after it.',
      say: 'Let go, then push up',
      steps: [
        selfChecked(
          {
            name: 'Toss from a bend',
            how: 'Bend your knees with your heels down, toss from there, and catch the ball without rising.',
            reps: '15 tosses',
          },
          'Move up when your heels stay down until the ball has left your fingers on twelve of fifteen.',
        ),
        BEND_AS_YOU_TOSS,
        COUNTED_SERVES,
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Toss with your weight on your back leg only, so there is one heel to keep down.',
      mistake: 'Rising onto your toes to make the toss go higher. Lift higher with your arm, and let your legs wait their turn.',
      pass: 4,
      know: 'Your heels are still down when the ball leaves your fingers, and the push up comes after.',
      confirm: 'Film again and I’ll check where you let go: before your knees straighten, heels still down.',
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'Rising before the ball leaves your hand spends the push of your legs before the swing can use it.',
          from: COACHING,
        },
      ],
      good: { text: 'The ball leaves your fingers while your knees bend and your heels stay down.', from: COACHING },
    },
  },

  /*
   * The tossing arm held up through the swing. The row's own fix pulls it in
   * as the racket swings up; holding it up until the racket starts, and no
   * longer, is Kovacs's timing (K1) and the brief's fault 16.
   */
  'tossArmHold/high': {
    ladder: {
      now: 'Your tossing arm stays up through the swing, which holds your shoulders back from turning.',
      cue: 'As the racket starts up, pull your tossing hand down into your chest, as if tucking it away.',
      say: 'Tuck the tossing arm',
      steps: [
        selfChecked(
          {
            name: 'Tuck as you swing',
            how: 'Swing without a ball. As the racket starts up, pull your tossing hand down into your chest.',
            reps: '10 swings',
          },
          'Move up when your tossing hand reaches your chest as the racket passes your head, every swing.',
        ),
        served({
          name: 'Half pace, tuck the arm',
          how: 'From the service line at half pace, pull your tossing hand into your chest as the racket swings up.',
          reps: '20 serves',
        }),
        HALF_PACE,
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Swing without a racket, throwing an imaginary ball, and let your other hand fold in as the throwing hand goes up.',
      mistake: 'Letting the tossing arm fall before the racket starts up. Keep it pointing at the ball until then, then tuck it.',
      pass: 4,
      know: 'Your tossing hand reaches your chest as the racket passes your head.',
      confirm: 'Film again and I’ll check your tossing arm: up until the racket starts, then tucked in.',
    },
    lesson: {
      costs: [
        {
          kind: 'pace',
          text: 'A tossing arm left up holds your shoulders back, so they turn less into the hit.',
          from: COACHING,
        },
      ],
      good: { text: 'The tossing arm points at the ball until the racket starts up, then folds into your chest.', from: COACHING },
    },
  },

  /*
   * The ball allowed to fall a long way before the hit. A toss higher than
   * needed makes the player wait (the brief's fault 2, and the hitch it
   * feeds, fault 11): toss to the rail, start the swing at the peak (the
   * row's own drill) and swing at every toss (ITF1). Its lesson is the toss
   * height's, which measured both the waiting and the fall.
   */
  'contactBelowPeak/high': {
    ladder: {
      now: 'In your video you wait for the ball at the top, so you meet it lower than you could.',
      cue: 'Toss to about a racket length above your reach, and start the swing as the ball peaks.',
      say: 'Swing as it peaks',
      steps: [RAIL_TOSS, served(METRICS.contactBelowPeak.drill), EVERY_TOSS, THREE_DEPTHS, POINTS],
      easier: 'Toss lower to start with, so the ball is still near its peak when the racket gets there.',
      mistake: 'Tossing high to buy time. A high toss makes you wait, and waiting breaks the swing’s rhythm.',
      pass: 4,
      know: 'You hit the ball soon after it peaks, and you stop waiting for it at the top.',
      confirm: 'Film again and I’ll check how far the ball falls before you hit it: half a metre to a metre is the aim.',
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'Waiting at the top for the toss to come down takes some power out of the arm.',
          from: ['newton2025', 'elliott2006'],
        },
      ],
      good: {
        text: 'Skilled servers let the ball fall from its peak before they hit it, about half a metre to a metre.',
        from: ['newton2025', 'gao2026'],
      },
    },
  },

  /*
   * Knees bent deep before the swing. The row's own fix: pushing up fast
   * matters more than bending deep. A quick bend and drive with no wait at
   * the bottom (TTT1, TTT3) and a counted rhythm (FT5); Kovacs stresses the
   * push's timing over its size (K8).
   */
  'kneeBend/high': {
    ladder: {
      now: 'You sink deep into your knees and wait at the bottom, so the spring in your legs fades.',
      cue: 'Bend only as far as you can push up from quickly, like a spring, never a squat.',
      say: 'Quick bend, quick push',
      steps: [
        HOP_THE_LINE,
        selfChecked(
          {
            name: 'Quick bend and throw',
            how: 'Stand side-on, dip your knees quickly, and push up straight away into an overhead throw.',
            reps: '10 throws',
          },
          'Move up when every throw starts the moment your knees reach the bottom.',
        ),
        COUNTED_SERVES,
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Swing without a ball with your knees softly bent, and feel the push come from there.',
      mistake: 'Sinking deep and sitting at the bottom. A deep, slow bend lets the spring fade before you push.',
      pass: 4,
      know: 'Your knees bend and push up in one quick move, like a spring, and the swing starts as you rise.',
      confirm: 'Film again and I’ll check your knee bend: knees over your toes, then straight up.',
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'A deep bend takes longer to push up from, so the legs can finish pushing before the swing begins.',
          from: COACHING,
        },
      ],
      good: { text: 'A quick bend, knees over your toes, and a fast push straight up into the ball.', from: COACHING },
    },
  },
}
