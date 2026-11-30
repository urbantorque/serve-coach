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
import type { FlawId } from './flaws'
import { POINTS, THREE_DEPTHS, selfChecked, served } from './ladderSteps'
import { COACHING, type Lesson } from './lessons'
import type { MissSide, Progression } from './progressions'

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
 * ladder and lesson. A short swing from the racket drop says "let the racket
 * fall fully behind your back first": the racket drop's own ladder.
 */
export const MISS_ALIASES: Partial<Record<MissKey, FlawId>> = {
  'dropToContact/low': 'shallow_drop',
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
      cue: 'Keep the racket moving in one smooth loop, like swinging a ball in a sock.',
      say: 'One smooth loop',
      steps: [
        selfChecked(
          {
            name: 'Ball in a sock',
            how: 'Put a ball in a long sock, or hold a towel, and swing it through a whole serve without stopping.',
            reps: '15 swings',
          },
          'Move up when the sock never goes slack at the top of the swing.',
        ),
        selfChecked(
          {
            name: 'Count it out loud',
            how: 'Swing without a ball, counting out loud: one as your arms go up, two at the top, three as you hit.',
            reps: '10 swings',
          },
          'Move up when the gaps between one, two and three stay even, with no silence before three.',
        ),
        served({
          name: 'Racket arm a beat behind',
          how: 'From the service line, start your racket arm a beat after your tossing arm, so it is still moving as the ball peaks.',
          reps: '10 serves',
        }),
        served({
          name: 'Half pace, keep the count',
          how: 'From the baseline at half pace, keep the one, two, three on every serve, out loud or in your head.',
          reps: '20 serves',
        }),
        POINTS,
      ],
      easier: 'Start with the racket already up behind your head and go straight into the drop and swing, so there is no top to wait at.',
      mistake: 'Holding the trophy pose to get it right. The trophy is a moment you swing through, never a place to wait.',
      pass: 4,
    },
    lesson: {
      costs: [
        {
          kind: 'timing',
          text: 'Skilled servers take about a third of a second from the trophy to the hit, and children still learning about half a second.',
          from: 'tubez2021',
        },
        {
          kind: 'pace',
          text: 'A swing that slows at the top starts again from still, and loses the speed your legs built.',
          from: COACHING,
        },
      ],
      good: { text: 'The racket keeps moving from the toss to the hit: slow at the top, fastest at the ball.', from: COACHING },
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
      cue: 'Let the ball leave your fingers as your knees bend, then push up and swing in one go.',
      say: 'Bend, then push and swing',
      steps: [
        selfChecked(
          {
            name: 'Bend as you toss',
            how: 'Swing without a ball, slowly. Bend your knees as the tossing arm goes up, then push up and swing in one move.',
            reps: '10 swings',
          },
          'Move up when the push and the swing start together, with no wait between them.',
        ),
        selfChecked(
          {
            name: 'Hop the line',
            how: 'Stand behind a line and swing without a ball, hopping over it: a quick bend, then a quick push up and over.',
            reps: '10 swings',
          },
          'Move up when you land over the line on every swing in one bounce.',
        ),
        served({
          name: 'Service line, one, two, three',
          how: 'From the service line, count one as you toss, two as you bend, three as you push and hit. Keep the gaps even.',
          reps: '20 serves',
        }),
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Serve at half pace with your weight on your back leg only, so there is one leg to time instead of two.',
      mistake: 'Bending your knees twice: down, partway up, then down again. Bend once, and push up from there.',
      pass: 4,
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
      cue: 'Hold the racket lightly and let its head whip up to the ball, faster than your hand.',
      say: 'Loose grip, let it whip',
      steps: [
        selfChecked(
          {
            name: 'Loose overarm throws',
            how: 'Throw an old ball overarm, high and far, with a loose wrist. Let your hand turn over after the throw by itself.',
            reps: '10 throws',
          },
          'Move up when your hand turns over after every throw without you making it.',
        ),
        selfChecked(
          {
            name: 'Swish at the ball',
            how: 'Swing without a ball, holding the racket as lightly as you can without letting go. Listen for the swish.',
            reps: '10 swings',
          },
          'Move up when the swish is loudest out in front of you, where the ball would be.',
        ),
        served({
          name: 'Loose arm serve',
          how: 'Serve at easy pace with a light grip. Let your arm straighten only as you reach the ball.',
          reps: '20 serves',
        }),
        THREE_DEPTHS,
        POINTS,
      ],
      easier: 'Start with the racket already hanging down your back on a loose grip, and swing up from there.',
      mistake: 'Squeezing the grip to hit harder. A tight hand slows the racket, and a loose one lets it speed up.',
      pass: 4,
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
}
