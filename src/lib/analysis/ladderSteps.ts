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

export const THREE_DEPTHS: Step = {
  name: 'Serve to three lengths',
  how: 'Serve two into the box, two past the service line and two to the back fence. Repeat three times.',
  reps: '3 rounds',
  check: ENGINE,
}
