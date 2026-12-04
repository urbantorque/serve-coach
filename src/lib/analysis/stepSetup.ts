/**
 * How each drill step is set up (Summit S2.1): where you stand, a ball or not,
 * the target, and what a good one looks like. "How many" is the step's own
 * `reps`, which every step already has, so it has one source.
 *
 * WHY A TABLE BY NAME, NOT A FIELD ON THE STEP. The ladders (`progressions.ts`)
 * load with the first screen, and that chunk has a budget. These setups are
 * read only where a step is drawn, the lesson, the drill full screen, the
 * session sheet and the guided set, which all load later. Keyed by the step's
 * name, as a ladder finds its step (`stepOf`), so a step met on two ladders is
 * set up once. `stepSetup.test.ts` walks every ladder, a fault's and a miss's,
 * and fails a step with no setup: the same hold a required field would have.
 *
 * WHAT IT DRAWS. `SetupCourt` turns a setup into a court seen from above, in
 * the filming guide's style: a hairline court, the player in lime, the target
 * in lime. A served or thrown ball is drawn on the whole court, from you to
 * where it lands. A toss, a swing with no ball or a bench serve is drawn close
 * up, around where you stand.
 */
import { currentDrillName } from './progressions'

/** Where you stand for the step. */
export type Stand =
  /** Behind the baseline, where you serve from. */
  | 'baseline'
  /** At the service line, a shorter court. */
  | 'service-line'
  /** Sitting side-on on a bench, a fence ahead. */
  | 'bench'
  /** Beside a fence, to toss along it or up to a rail. */
  | 'fence'
  /** Behind a line on the court, to hop over it. */
  | 'line'
  /** Anywhere with room to swing: a step with no ball needs no court. */
  | 'open'

/** A ball or not, and what it is for. */
export type Ball = 'none' | 'toss' | 'throw' | 'serve' | 'racket' | 'sock'

/** Where the ball goes, or what the step is aimed at. */
export type Target =
  /** Back into the hand that tossed it. */
  | 'catch'
  /** A racket length in front of your front foot. */
  | 'front'
  /** A racket laid on the court in front of you. */
  | 'racket'
  /** Onto the baseline, from a racket length behind it. */
  | 'line'
  /** A fence rail, at the height the toss should peak. */
  | 'rail'
  /** Up the fence beside you, close enough to brush it. */
  | 'brush'
  /** The service box across the net. */
  | 'box'
  /** Past a line a step inside the service line. */
  | 'deep'
  /** Into the box, then as far as it runs on. */
  | 'run'
  /** The box, past the service line, and the back fence. */
  | 'lengths'
  /** Down the middle and out wide, with one toss. */
  | 'two'
  /** A game's worth of serves: points, both boxes. */
  | 'points'
  /** High and far across the court. */
  | 'far'
  /** The fence in front of the bench. */
  | 'fence'
  /** Over a line on the court, in one hop. */
  | 'hop'
  /** Into the box, landing inside the baseline yourself. */
  | 'land'
  /** Nothing: a swing with no ball. */
  | 'none'

export interface StepSetup {
  stand: Stand
  ball: Ball
  target: Target
  /** What a good one looks like, in one short sentence. */
  good: string
}

/** Where you stand, in the caption's words. */
export const STAND_WORDS: Record<Stand, string> = {
  baseline: 'Behind the baseline',
  'service-line': 'At the service line',
  bench: 'On a bench, side-on',
  fence: 'Beside a fence',
  line: 'Behind a line on the court',
  open: 'Anywhere with room to swing',
}

/** A ball or not, in the caption's words. */
export const BALL_WORDS: Record<Ball, string> = {
  none: 'no ball',
  toss: 'one ball to toss',
  throw: 'old balls to throw',
  serve: 'a basket of balls',
  racket: 'one ball on your racket',
  sock: 'a ball in a sock',
}

/** The target, as the picture labels it and a screen reader says it. */
export const TARGET_WORDS: Record<Target, string> = {
  catch: 'catch it',
  front: 'lands here',
  racket: 'onto the strings',
  line: 'onto the line',
  rail: 'rail height',
  brush: 'brush the fence',
  box: 'into the box',
  deep: 'past this line',
  run: 'runs on',
  lengths: 'box, deep, fence',
  two: 'middle and wide',
  points: 'ten points',
  far: 'high and far',
  fence: 'the fence',
  hop: 'hop over',
  land: 'land inside',
  none: '',
}

const SERVED = (target: Target, good: string, stand: Stand = 'baseline'): StepSetup => ({ stand, ball: 'serve', target, good })
const TOSSED = (target: Target, good: string, stand: Stand = 'baseline'): StepSetup => ({ stand, ball: 'toss', target, good })
const THROWN = (target: Target, good: string): StepSetup => ({ stand: 'baseline', ball: 'throw', target, good })
const NO_BALL = (good: string, stand: Stand = 'open'): StepSetup => ({ stand, ball: 'none', target: stand === 'line' ? 'hop' : 'none', good })

/** Every step's setup, by the step's current name. */
const SETUPS: Readonly<Record<string, StepSetup>> = {
  // The tossing arm.
  'Toss and point': TOSSED('catch', 'Your finger points at the ball until you catch it.'),
  'Point and hold': SERVED('box', 'Your finger still points up as the racket starts.'),
  'Half pace with the arm up': SERVED('box', 'Your tossing arm is still up as the racket swings up.', 'service-line'),

  // Where the ball is met.
  'Toss in front': TOSSED('front', 'The ball lands a racket length in front of your foot.'),
  'Toss onto a racket in front': TOSSED('racket', 'The ball lands on the strings.'),
  'Toss into the court': SERVED('land', 'You move up and forward, and land inside the baseline.'),
  'Serve and step into the court': SERVED('land', 'You step into the court on every serve.'),

  // The grip.
  'Edge bounces': { stand: 'open', ball: 'racket', target: 'none', good: 'You swap edge and strings without losing the ball.' },
  'Edge-first swings': NO_BALL('The edge of the frame leads every swing.'),
  'Service line edge serves': SERVED('box', 'The strings turn to the ball only at the hit.', 'service-line'),
  'Lead with the racket edge': SERVED('box', 'The strings never face the sky on the way up.'),
  'Grip check points': SERVED('points', 'A hammer grip before every serve, first and second.'),

  // The toss.
  'Lift and let go': TOSSED('catch', 'The ball leaves your fingers above your head.'),
  'Toss to a fence rail': TOSSED('rail', 'The ball peaks level with the rail.', 'fence'),
  'Swing at every toss': SERVED('box', 'You swing at every toss, the bad ones too.', 'service-line'),
  'Same height at full pace': SERVED('box', 'Every toss peaks at the same height.'),
  'One-serve points': SERVED('points', 'One serve a point, the same toss height each time.'),
  'Toss and catch': TOSSED('catch', 'You catch it without moving your feet.'),
  'Toss onto a racket': TOSSED('racket', 'The ball lands on the strings.'),
  'One toss for two targets': SERVED('two', 'The same toss for the middle and out wide.'),
  'Baseline toss': TOSSED('line', 'The ball lands on the baseline.'),
  'Fence line toss': TOSSED('brush', 'The ball brushes the fence on its way up.', 'fence'),
  'Fingertip release': TOSSED('catch', 'The ball rolls off your fingertips with your arm straight.'),
  'Toss from a bend': TOSSED('catch', 'Your heels stay down until the ball has gone.'),

  // The upper body.
  'Point high and swing': NO_BALL('Your hitting shoulder dips under the tossing arm.'),
  'Chin up after contact': SERVED('box', 'Your chin is still up when the ball lands.'),
  'Listen for the bounce': SERVED('box', 'You look up until you hear the bounce.'),
  'Eyes up on first serves': SERVED('points', 'Eyes up until the bounce on every first serve.'),
  'Tall serves from the service line': SERVED('box', 'Your hips stay under your shoulders as you hit.', 'service-line'),

  // The racket drop and the arm.
  'Swing from behind your back': NO_BALL('One swing from your back to full reach.'),
  'Throw from behind your back': THROWN('far', 'The ball flies high and far from that start.'),
  'Let the racket fall': SERVED('box', 'The racket tip points at the court behind you.'),
  'Swing then serve': SERVED('box', 'The racket falls as far on the serve as on the swing.'),
  'Overhead throws': THROWN('far', 'Each throw peaks well above the net.'),
  'Toss one and throw one': THROWN('box', 'The thrown ball lands in the box.'),
  'Racket-up serves': SERVED('box', 'In the box, with your elbow at shoulder height.', 'service-line'),
  'Half-pace serves': SERVED('box', 'The racket swings up and forward at the ball.'),
  'Loose overarm throws': THROWN('far', 'Your hand turns over after the throw by itself.'),
  'Swish at the ball': NO_BALL('The swish is loudest out in front of you.'),
  'Loose arm serve': SERVED('box', 'Your arm straightens only as you reach the ball.'),
  'Throw it from the service line': SERVED('box', 'The racket head is thrown up at the ball.', 'service-line'),
  'Ball in a sock': { stand: 'open', ball: 'sock', target: 'none', good: 'The sock never stops on its way round.' },
  'Tuck as you swing': NO_BALL('Your tossing hand reaches your chest as the racket passes your head.'),
  'Half pace with a tuck': SERVED('box', 'Your tossing hand tucks in as you swing up.', 'service-line'),

  // The turn.
  'Seated serves': { stand: 'bench', ball: 'serve', target: 'fence', good: 'The ball reaches the fence from the bench.' },
  'Hips turn first': NO_BALL('Your hips turn before your chest does.'),
  'Stay sideways longer': SERVED('box', 'You stay sideways longer than feels natural.', 'service-line'),
  'Turn your chest late': SERVED('box', 'Your chest turns only as the racket comes up.'),

  // The legs and the rhythm.
  'Push up and throw': THROWN('far', 'Your legs start the throw before your arm.'),
  'Back-leg serves': SERVED('box', 'You push up off your back leg into the ball.'),
  'Long serves': SERVED('run', 'The ball runs on far past its bounce.', 'service-line'),
  'Bend as you toss': NO_BALL('The push and the swing start together.'),
  'Serve to a count of three': SERVED('box', 'Even gaps between one, two and three.', 'service-line'),
  'Hop the line': NO_BALL('You land over the line in one bounce.', 'line'),
  'Quick bend and throw': THROWN('far', 'No wait between the dip and the throw.'),
  'Sock then racket': { stand: 'open', ball: 'sock', target: 'none', good: 'Neither the sock nor the racket stops at the top.' },
  'Start behind your back': SERVED('box', 'You swing up as the ball leaves your hand.', 'service-line'),
  'Toss and swing as one': SERVED('box', 'The toss and the swing are one movement.'),
  'Two words with no gap': SERVED('box', 'No gap between “up” and “hit”.'),

  // Reach and contact.
  'Find your highest point': { stand: 'open', ball: 'racket', target: 'none', good: 'The ball rolls off at the same top point.' },
  'Swing up from the service line': SERVED('box', 'You swing up, and the ball still lands in the box.', 'service-line'),
  'Land past the line': SERVED('deep', 'The ball lands past the line.'),
  'Start the swing at the peak': SERVED('box', 'You meet the ball as it starts to fall.'),

  // The steps that close several ladders.
  'Play ten points': SERVED('points', 'Every serve keeps the change you’re working on.'),
  'Serve to three lengths': SERVED('lengths', 'Two in each length, every round.'),
}

/** A step's setup, by its name as it is called now; undefined for a drill that is no ladder's step. */
export const setupOf = (name: string): StepSetup | undefined => SETUPS[currentDrillName(name)]

/** Every name with a setup, for the coverage test. */
export const setupNames = (): string[] => Object.keys(SETUPS)

/** The caption's first line: where you stand, and a ball or not. */
export const setupWhere = (s: StepSetup): string => `${STAND_WORDS[s.stand]} · ${BALL_WORDS[s.ball]}`

/** Whether the ball crosses the net, so the picture needs the whole court: served or thrown, and not into a fence. */
export const onWholeCourt = (s: StepSetup): boolean => (s.ball === 'serve' || s.ball === 'throw') && s.stand !== 'bench'

/** The targets the whole court draws, across the net; every other one is drawn close up. */
export const WHOLE_COURT_TARGETS: readonly Target[] = ['box', 'deep', 'run', 'lengths', 'two', 'points', 'far', 'land']
