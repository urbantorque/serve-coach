/**
 * How a ladder's steps are built, and the steps that close several ladders,
 * written once (Teach T1.2). A fault's ladders (`progressions.ts`) and a miss's
 * own (`missCoaching.ts`) both take them from here, so "Play ten points" is
 * one object wherever a player meets it. Types only from `progressions.ts`,
 * which reads this file at runtime.
 */
import type { Step, StepCheck } from './progressions'
import type { Drill } from './types'

export const ENGINE: StepCheck = { by: 'engine' }

/** A step the engine judges from served balls. */
export const served = (drill: Drill): Step => ({ ...drill, check: ENGINE })

/** A step with no ball to read, which the player checks against a bar they can see. */
export const selfChecked = (drill: Drill, bar: string): Step => ({ ...drill, check: { by: 'self', bar } })

export const POINTS: Step = {
  name: 'Play ten points',
  how: 'Play ten points, two serves each, and keep the change you have been working on in every serve.',
  reps: '10 points',
  check: ENGINE,
}

/*
 * Steps two ladders share (Summit S2.8), so a step's name always comes with
 * the same how: "Swing at every toss" read one way on the toss height's ladder
 * and another on the toss line's, and posture had its own "Point high and swing".
 */
export const EVERY_TOSS: Step = served({
  name: 'Swing at every toss',
  how: 'From the service line at half pace, swing at every toss, even the bad ones. Hit the ball as it starts to come down.',
  reps: '20 serves',
})

/** The legs out of play, so the shoulders do the tilting: shoulder tilt's and posture's. */
export const SEATED: Step = selfChecked(
  { name: 'Seated serves', how: 'Sit side-on on a bench and serve into the fence with the racket already up.', reps: '15 serves' },
  'Move up when twelve of fifteen reach the fence from the bench.',
)

/** A tall middle under tilted shoulders: shoulder tilt's and posture's. */
export const TALL_SERVES: Step = served({
  name: 'Tall serves from the service line',
  how: 'From the service line at half pace, toss in front and swing up with your hips under your shoulders.',
  reps: '20 serves',
})

export const THREE_DEPTHS: Step = {
  name: 'Serve to three lengths',
  how: 'Serve two into the box, two past the service line and two to the back fence. Repeat three times.',
  reps: '3 rounds',
  check: ENGINE,
}
