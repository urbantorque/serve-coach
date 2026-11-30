import { useEffect, useState } from 'react'
import { startingRung } from '../lib/analysis/progressions'
import type { Drill } from '../lib/analysis/types'
import type { Session } from '../lib/storage/db'
import { goalOfFix } from '../lib/fixGoal'

interface Props {
  /** The newest report with a fix to work on. */
  session: Session
  /** The rungs the player moved to, by fault or miss. */
  rungs?: Partial<Record<string, number>>
  /** Opens that report, where the lesson is on the page. */
  onOpen: () => void
}

/**
 * Today's next step from the newest report's fix, where no goal is planned
 * yet (Teach T1.8).
 *
 * The goal card is built from a named fault's ladder (`programmeFor`), and a
 * first serve whose fix was a card row left Today with a score and nothing to
 * do. This is the same card for that fix: the fix as the goal, its step as
 * what's next on court, and one action that opens the report, where the how
 * and the why are under the fix.
 *
 * The miss ladders stay out of the first screen's code: the stored step shows
 * at once, and the player's own rung on it once the coaching module loads.
 */
export default function FirstFixCard({ session, rungs, onOpen }: Props) {
  const focus = session.focus
  const { goal, because } = goalOfFix(focus)
  const [step, setStep] = useState<{ drill: Drill; at?: number; of?: number }>({ drill: focus.drill })

  useEffect(() => {
    let live = true
    void import('../lib/analysis/fixPlan').then(({ ladderOfFix, missOfFocus }) => {
      const miss = missOfFocus(focus, session.fundamentals)
      const ladder = ladderOfFix(focus, miss)
      const key = focus.flaw ?? miss
      if (!live || !ladder || !key) return
      const stored = rungs?.[key]
      const named = ladder.steps.findIndex((s) => s.name === focus.drill.name)
      const at =
        stored !== undefined && Number.isInteger(stored) && stored >= 0 && stored < ladder.steps.length
          ? stored
          : named >= 0
            ? named
            : startingRung(ladder)
      setStep({ drill: ladder.steps[at], at, of: ladder.steps.length })
    })
    return () => {
      live = false
    }
  }, [focus, session.fundamentals, rungs])

  return (
    <section className="next-up" aria-labelledby="next-title">
      <button className="next-goal" onClick={onOpen}>
        <span className="next-label">Your goal</span>
        <span className="next-title t-headline" id="next-title">
          {goal}
        </span>
        {because && <span className="next-meta">{because}</span>}
      </button>
      <div className="next-today">
        <span className="next-label">Next on court</span>
        <strong>{step.drill.name}</strong>
        <span className="next-meta">
          {step.drill.reps}
          {step.at !== undefined ? `, step ${step.at + 1} of ${step.of}` : ''}
        </span>
      </div>
      <button className="btn btn--primary btn--big btn--full" onClick={onOpen}>
        See how to do it
      </button>
    </section>
  )
}
