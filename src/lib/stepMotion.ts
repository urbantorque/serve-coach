/**
 * A drill step, shown moving where it is a part of the serve (Summit S2.3).
 *
 * The model plays the part the step works on:
 * - `drop`: from the trophy, the racket falling behind and swinging up;
 * - `toss`: the toss on its own, from the start to the trophy, the ball drawn;
 * - `half`: the whole serve built at twice its time, the same shape slower;
 * - `flow`: the whole serve, one movement with no stop at the top.
 *
 * Every other step is drawn only, by its setup (S2.1), and says why here: a
 * throw, points or targets, a sock, a bench, a hop, a ball on the racket, or
 * a whole serve with one thing to watch, which the fault's own demo plays.
 * Keyed by the step's name, as `stepSetup.ts` is, so it costs the first
 * screen nothing: only the lesson reads it.
 */
import { currentDrillName } from './analysis/progressions'

export type Segment = 'drop' | 'toss' | 'half' | 'flow'

/** Why a step is drawn and not played. */
export type DrawnOnly = 'throw' | 'points' | 'target' | 'whole' | 'sock' | 'bench' | 'hop' | 'racket'

/** What the model is playing, under it. Each says it is the model. */
export const SEGMENT_LINE: Record<Segment, string> = {
  drop: 'The model, from the racket drop up.',
  toss: 'The model’s toss, on its own.',
  half: 'The model at half pace.',
  flow: 'The model, with no stop at the top.',
}

/** Why a step is drawn and not played, for the record: never on screen. */
export const DRAWN_WHY: Record<DrawnOnly, string> = {
  throw: 'A throw, and the model only serves.',
  points: 'Points played, which are whole serves the fault’s demo already plays.',
  target: 'Serves aimed at places on court: the drawing shows where they land.',
  whole: 'A whole serve or swing with one thing to watch, which the fault’s demo already plays.',
  sock: 'A ball in a sock, and the model holds a racket.',
  bench: 'Served sitting on a bench, and the model stands.',
  hop: 'A hop over a line, which the model doesn’t make.',
  racket: 'A ball held or bounced on the racket, with no swing.',
}

const MOTION: Record<string, Segment | DrawnOnly> = {
  // The toss on its own.
  'Toss and point': 'toss',
  'Toss in front': 'toss',
  'Toss onto a racket in front': 'toss',
  'Lift and let go': 'toss',
  'Toss to a fence rail': 'toss',
  'Toss and catch': 'toss',
  'Toss onto a racket': 'toss',
  'Baseline toss': 'toss',
  'Fence line toss': 'toss',
  'Fingertip release': 'toss',
  'Toss from a bend': 'toss',
  // From the racket drop up.
  'Edge-first swings': 'drop',
  'Swing from behind your back': 'drop',
  'Swing then serve': 'drop',
  'Racket-up serves': 'drop',
  'Start behind your back': 'drop',
  'Throw it from the service line': 'drop',
  'Tuck as you swing': 'drop',
  // At half pace.
  'Half pace with the arm up': 'half',
  'Lead with the racket edge': 'half',
  'Swing at every toss': 'half',
  'Listen for the bounce': 'half',
  'Let the racket fall': 'half',
  'Half-pace serves': 'half',
  'Turn your chest late': 'half',
  'Toss and swing as one': 'half',
  'Bend as you toss': 'half',
  'Tall serves from the service line': 'half',
  'Half pace with a tuck': 'half',
  // With no stop at the top.
  'Two words with no gap': 'flow',
  'Serve to a count of three': 'flow',
  'Start the swing at the peak': 'flow',
  // Drawn only.
  'Throw from behind your back': 'throw',
  'Overhead throws': 'throw',
  'Toss one and throw one': 'throw',
  'Push up and throw': 'throw',
  'Loose overarm throws': 'throw',
  'Quick bend and throw': 'throw',
  'Play ten points': 'points',
  'Grip check points': 'points',
  'One-serve points': 'points',
  'Eyes up on first serves': 'points',
  'One toss for two targets': 'target',
  'Serve to three lengths': 'target',
  'Long serves': 'target',
  'Land past the line': 'target',
  'Toss into the court': 'target',
  'Serve and step into the court': 'target',
  'Point and hold': 'whole',
  'Service line edge serves': 'whole',
  'Same height at full pace': 'whole',
  'Point high and swing': 'whole',
  'Chin up after contact': 'whole',
  'Hips turn first': 'whole',
  'Stay sideways longer': 'whole',
  'Back-leg serves': 'whole',
  'Swing up from the service line': 'whole',
  'Swish at the ball': 'whole',
  'Loose arm serve': 'whole',
  'Sock then racket': 'sock',
  'Ball in a sock': 'sock',
  'Seated serves': 'bench',
  'Hop the line': 'hop',
  'Edge bounces': 'racket',
  'Find your highest point': 'racket',
}

const SEGMENTS: readonly string[] = ['drop', 'toss', 'half', 'flow'] satisfies Segment[]

/** The part of the serve a step's model plays, or none where it is drawn only. */
export function segmentOf(name: string): Segment | undefined {
  const m = MOTION[currentDrillName(name)]
  return m && SEGMENTS.includes(m) ? (m as Segment) : undefined
}

/** Why a step is drawn only, or none where the model plays it. */
export function drawnOnly(name: string): DrawnOnly | undefined {
  const m = MOTION[currentDrillName(name)]
  return m && !SEGMENTS.includes(m) ? (m as DrawnOnly) : undefined
}

/** Every step named here, for the coverage test. */
export const motionNames = (): string[] => Object.keys(MOTION)
