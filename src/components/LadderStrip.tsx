import { Icon } from './primitives'

/** A rung's step: its name, and whether the app films it or the player checks it. */
export interface Rung {
  name: string
  check: { by: 'engine' | 'self' }
}

/**
 * A drill's ladder as numbered rungs (Summit S1.2, S2.2): the steps done, the
 * one the player is on, lit, the ones to come, and the goal at the end.
 *
 * Small, on the report's first screen beside the reps, it is a picture of where
 * the player is, so it is hidden from a screen reader: the words beside it
 * already say "step 2 of 5".
 */
export default function LadderStrip({ count, at }: { count: number; at: number }) {
  return (
    <span className="rungs" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`rung${i < at ? ' is-done' : i === at ? ' is-now' : ''}`}>
          {i + 1}
        </span>
      ))}
      <span className="rung rung--goal">
        <Icon name="flag" size={14} />
      </span>
    </span>
  )
}

/**
 * The ladder in full (S2.2), where "Next steps" and "All N steps" were: every
 * rung, numbered, the player's lit, each marked "film it" when the app can see
 * it on a served ball or "check it yourself" when there's no ball for it to
 * read, and the goal the ladder ends at. How to do a step is said once, for
 * the step the player is on, above it.
 */
export function LadderRungs({ steps, at, goal }: { steps: readonly Rung[]; at: number; goal: string }) {
  return (
    <ol className="ladder">
      {steps.map((s, i) => (
        <li key={s.name} className={`ladder-rung${i < at ? ' is-done' : i === at ? ' is-now' : ''}`} aria-current={i === at ? 'step' : undefined}>
          <span className={`rung${i < at ? ' is-done' : i === at ? ' is-now' : ''}`} aria-hidden="true">
            {i + 1}
          </span>
          <span className="ladder-name">
            {s.name}
            {i === at && <span className="sr-only">, the step you’re on</span>}
          </span>
          <span className="ladder-mark">
            <Icon name={s.check.by === 'engine' ? 'camera' : 'check'} size={14} />
            {s.check.by === 'engine' ? 'film it' : 'check it yourself'}
          </span>
        </li>
      ))}
      <li className="ladder-rung ladder-goal">
        <span className="rung rung--goal" aria-hidden="true">
          <Icon name="flag" size={14} />
        </span>
        <span className="ladder-name">
          <span className="sr-only">The goal: </span>
          {goal}
        </span>
      </li>
    </ol>
  )
}
