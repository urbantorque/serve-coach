import { useState, type ReactNode } from 'react'
import FaultDemoPanel from '../../components/FaultDemoPanel'
import SetupCourt from '../../components/SetupCourt'
import { Cue, Icon } from '../../components/primitives'
import type { DrillCheck } from '../../lib/analysis/progressions'
import { CHECK_SERVES, drillCheckLine, filmable, stepCheckLine } from '../../lib/analysis/progressions'
import type { Analysis } from '../../lib/analysis/types'
import type { Session } from '../../lib/storage/db'
import { hasDemo } from '../../lib/faultDemoDials'
import { COST_NAME, fromLine } from '../../lib/analysis/lessons'
import { ladderOfFix, lessonOfFix } from '../../lib/analysis/fixPlan'
import type { MissKey } from '../../lib/analysis/missCoaching'
import { MOVE_UP } from '../../lib/phrases'

type PlanItem = Analysis['focus']

/** A miss's served step: filmed, and passed by the player against the reports. */
const missStepLine = (ladder: { pass: number }) =>
  `Film ${CHECK_SERVES} serves on this step, and move up when ${ladder.pass} of their reports no longer name this.`

interface Props {
  item: PlanItem
  racket: 'left' | 'right'
  /** What the last basket said about this step, when one judged it. */
  check?: DrillCheck
  /** The rung the player is on, or -1 where this drill has no ladder. */
  rung: number
  onLadderStep?: (flaw: string, step: number, from?: number) => void
  /** The last filmed check, on a fault that is no longer the first fix. */
  drilled?: ReactNode
  /** Straight to the viewfinder, with this drill as what the serves are counted for. */
  onFilmCheck?: () => void
  /** The season's card for this drill, with its log, when the season agrees. */
  season?: ReactNode
  /** The player's own latest serve that had this right (C1.3), said in a line. */
  ownGood?: string
  /** The serve this lesson is about, for its own figure beside the model's fix (Mirror M3.3). */
  own?: Analysis | Session
  /** The card row and side a fix with no fault came from: its own ladder and lesson (Teach T1.2). */
  miss?: MissKey
  /** What I saw, in the player's own seconds, for a fix about timing. */
  measured?: string
  /** What this serve shows as the fix's cause (Teach T1.5). */
  cause?: string
}

/**
 * One fix, as a lesson: what to do, how it should feel, how it moves on, and
 * the fault shown moving. Everything the report's first screen does not need.
 *
 * Moving a step is always the player's tap. A ladder that moved itself would be
 * a ladder nobody trusted.
 */
export default function DrillCard({ item, racket, check, rung, onLadderStep, drilled, onFilmCheck, season, ownGood, own, miss, measured, cause }: Props) {
  const ladder = ladderOfFix(item, miss)
  const onLadder = Boolean(ladder) && rung >= 0
  const drill = ladder && onLadder ? ladder.steps[rung] : item.drill
  const [movedTo, setMovedTo] = useState<number>()
  const flaw = item.flaw
  // The rung is kept by the fault, or by the miss whose own ladder this is.
  const key = flaw ?? miss
  const lesson = lessonOfFix(item, miss)
  /*
   * A miss's served steps aren't counted from a filmed basket yet: the checks
   * judge a named fault. So the player moves up on any of its steps, against
   * its reports, and the bar says so rather than promising a count.
   */
  const selfMoved = (step: { check: { by: string } }) => step.check.by === 'self' || !flaw

  const move = (to: number) => {
    if (!key || !onLadderStep) return
    onLadderStep(key, to, rung)
    setMovedTo(to)
  }
  const now = movedTo !== undefined && ladder ? `Now on step ${movedTo + 1} of ${ladder.steps.length}: ${ladder.steps[movedTo].name}.` : undefined

  return (
    <div className="drill-card focus-drill">
      <p className="drill-for">{item.title}</p>
      {/* What your body does now (Voice V2.4), before what was measured and what causes it. */}
      {ladder?.now && <p className="drill-note">{ladder.now}</p>}
      {measured && <p className="drill-note">{measured}</p>}
      {cause && <p className="drill-note">{cause}</p>}
      {onLadder && ladder && (
        <p className="drill-step-of">
          Step {rung + 1} of {ladder.steps.length}
          <span className="drill-reps">{drill.reps}</span>
        </p>
      )}
      {!onLadder && <p className="drill-step-of">{drill.reps}</p>}

      {check && (
        <div className="drill-check">
          <p>{now ?? drillCheckLine(check)}</p>
          {onLadderStep && flaw && movedTo === undefined && ladder && (
            <>
              {check.outcome === 'passed' && rung < ladder.steps.length - 1 && (
                <button className="btn btn--primary btn--full" onClick={() => move(rung + 1)}>
                  {MOVE_UP}
                </button>
              )}
              {check.outcome === 'not_yet' && check.clean <= check.need / 2 && rung > 0 && (
                <button className="btn btn--ghost btn--full" onClick={() => move(rung - 1)}>
                  Go back a step
                </button>
              )}
            </>
          )}
        </div>
      )}

      <p className="drill-how">{drill.how}</p>
      {/* Where you stand, the ball, the target and a good one, drawn (Summit S2.1). */}
      <SetupCourt name={drill.name} />
      {ladder && (
        <p className="drill-feel">
          <strong>Feel:</strong> {ladder.cue}
        </p>
      )}
      {/* How you'll know on court, and what the next video checks (V2.4). */}
      {ladder?.know && (
        <p className="drill-note">
          <strong>You’ll know it’s working:</strong> {ladder.know}
        </p>
      )}
      {ladder?.confirm && <p className="drill-note">{ladder.confirm}</p>}

      {hasDemo(flaw) && <FaultDemoPanel flaw={flaw} racket={racket} own={own} />}

      {!check && ladder && onLadder && (
        <div className="drill-check">
          <p>{now ?? (flaw || ladder.steps[rung].check.by === 'self' ? stepCheckLine(ladder, ladder.steps[rung]) : missStepLine(ladder))}</p>
          {onLadderStep && key && movedTo === undefined && selfMoved(ladder.steps[rung]) && rung < ladder.steps.length - 1 && (
            <button className="btn btn--ghost btn--full" onClick={() => move(rung + 1)}>
              I can do this, move up a step
            </button>
          )}
        </div>
      )}
      {drilled}
      {season}

      {/* Only a step with a served ball to read (W5.2): the rest the player checks themselves, above. */}
      {onFilmCheck && filmable(flaw, drill.name) && (
        <button className="btn btn--primary btn--big btn--full" onClick={onFilmCheck}>
          <Icon name="camera" size={20} />
          Film serves to check it
        </button>
      )}

      {/* Why the drill is worth a week (C1.3): what the fault costs, and good, cited or marked. */}
      {lesson && (
        <details className="drill-ladder drill-lesson" open>
          <summary>
            Why it matters
            <Icon name="chevron" size={14} />
          </summary>
          <ul className="drill-steps">
            {lesson.costs.map((cost) => (
              <li key={cost.text}>
                <span className="drill-step-name">{COST_NAME[cost.kind]}</span>
                <span className="drill-step-how">{cost.text}</span>
                <span className="drill-step-reps">{fromLine(cost.from)}</span>
              </li>
            ))}
            <li>
              <span className="drill-step-name">When it’s right</span>
              <span className="drill-step-how">{lesson.good.text}</span>
              <span className="drill-step-reps">{fromLine(lesson.good.from)}</span>
            </li>
          </ul>
          {ownGood && <p className="drill-note">{ownGood}</p>}
        </details>
      )}

      {ladder && onLadder && (
        <details className="drill-ladder" open>
          <summary>
            All {ladder.steps.length} steps
            <Icon name="chevron" size={14} />
          </summary>
          <ol className="drill-steps">
            {ladder.steps.map((step, i) => (
              <li key={step.name} className={i === rung ? 'is-now' : undefined} aria-current={i === rung ? 'step' : undefined}>
                <span className="drill-step-name">
                  {step.name}
                  {i === rung && <span className="drill-step-now">Now</span>}
                </span>
                <span className="drill-step-how">{step.how}</span>
                <span className="drill-step-reps">
                  {step.reps}, {step.check.by === 'engine' ? (flaw ? 'film it to check' : 'film it and check its reports') : 'check it yourself'}
                </span>
              </li>
            ))}
          </ol>
          <p className="drill-note">
            <strong>Too hard?</strong> <Cue text={ladder.easier} />
          </p>
          <p className="drill-note">
            <strong>Watch for:</strong> <Cue text={ladder.mistake} />
          </p>
          <p className="drill-note">
            {flaw
              ? `For a step you film, you move up when ${ladder.pass} of ${CHECK_SERVES} serves show none of this fault.`
              : missStepLine(ladder)}
          </p>
        </details>
      )}
    </div>
  )
}
