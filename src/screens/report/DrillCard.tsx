import { useState, type ReactNode } from 'react'
import FaultDemoPanel from '../../components/FaultDemoPanel'
import { LadderRungs } from '../../components/LadderStrip'
import SetupCourt from '../../components/SetupCourt'
import TermCue from '../../components/TermCue'
import StepMotion from '../../components/StepMotion'
import { Cue, Icon } from '../../components/primitives'
import type { DrillCheck } from '../../lib/analysis/progressions'
import { CHECK_SERVES, drillCheckLine, filmable, stepCheckLine } from '../../lib/analysis/progressions'
import type { Analysis } from '../../lib/analysis/types'
import type { Session } from '../../lib/storage/db'
import { hasDemo, hasMissDemo } from '../../lib/faultDemoDials'
import { COST_NAME, fromLine } from '../../lib/analysis/lessons'
import { ladderOfFix, lessonOfFix } from '../../lib/analysis/fixPlan'
import type { MissKey } from '../../lib/analysis/missCoaching'
import { MOVE_UP } from '../../lib/phrases'
import { GOAL_TITLE } from '../../lib/programme'

type PlanItem = Analysis['focus']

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
  /**
   * The lines the report under this sheet has already printed (Summit S2.8), left out here.
   * The first fix's lesson read its title, what your body does, what I measured, the cause
   * and the feel again before its drill: the report says those, and this says the rest.
   */
  printed?: ReadonlySet<string>
}

/**
 * One fix, as a lesson: what to do, how it should feel, how it moves on, and
 * the fault shown moving. Everything the report's first screen does not need.
 *
 * Moving a step is always the player's tap. A ladder that moved itself would be
 * a ladder nobody trusted.
 */
export default function DrillCard({ item, racket, check, rung, onLadderStep, drilled, onFilmCheck, season, ownGood, own, miss, printed }: Props) {
  const ladder = ladderOfFix(item, miss)
  const onLadder = Boolean(ladder) && rung >= 0
  const drill = ladder && onLadder ? ladder.steps[rung] : item.drill
  const [movedTo, setMovedTo] = useState<number>()
  const flaw = item.flaw
  // The rung is kept by the fault, or by the miss whose own ladder this is.
  const key = flaw ?? miss
  const lesson = lessonOfFix(item, miss)
  /** A line, where the report under the sheet hasn't printed it already. */
  const fresh = (line: string | undefined) => (line && !printed?.has(line) ? line : undefined)
  const costs = lesson?.costs.filter((cost) => fresh(cost.text)) ?? []
  const said = { now: fresh(ladder?.now), cue: fresh(ladder?.cue), know: fresh(ladder?.know), confirm: fresh(ladder?.confirm) }
  /*
   * Only a step the player checks themselves moves on their word. A miss's
   * served steps were too, until its row could judge a serve (Summit S2.7):
   * now they are counted and passed as a fault's are.
   */
  const selfMoved = (step: { check: { by: string } }) => step.check.by === 'self'

  const move = (to: number) => {
    if (!key || !onLadderStep) return
    onLadderStep(key, to, rung)
    setMovedTo(to)
  }
  const now = movedTo !== undefined && ladder ? `Now on step ${movedTo + 1} of ${ladder.steps.length}: ${ladder.steps[movedTo].name}.` : undefined

  return (
    <div className="drill-card focus-drill">
      {fresh(item.title) && <p className="drill-for">{item.title}</p>}
      {/* What your body does now (Voice V2.4), where the report hasn't said it. */}
      {said.now && <p className="drill-note">{said.now}</p>}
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
          {onLadderStep && key && movedTo === undefined && ladder && (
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

      <p className="drill-how">
        <TermCue text={drill.how} />
      </p>
      {/* Where you stand, the ball, the target and a good one, drawn (Summit S2.1). */}
      <SetupCourt name={drill.name} />
      {/* The part of the serve this step works on, played by the model (Summit S2.3). */}
      <StepMotion name={drill.name} racket={racket} />
      {said.cue && (
        <p className="drill-feel">
          <strong>Feel:</strong> {said.cue}
        </p>
      )}
      {/* How you'll know on court, and what the next video checks (V2.4). */}
      {said.know && (
        <p className="drill-note">
          <strong>You’ll know it’s working:</strong> {said.know}
        </p>
      )}
      {said.confirm && <p className="drill-note">{said.confirm}</p>}

      {hasDemo(flaw) && <FaultDemoPanel flaw={flaw} racket={racket} own={own} />}
      {/* A miss's own demo, where its ladder has no fault's (Summit S2.4). */}
      {!flaw && hasMissDemo(miss) && <FaultDemoPanel miss={miss} racket={racket} />}

      {!check && ladder && onLadder && (
        <div className="drill-check">
          <p>{now ?? stepCheckLine(ladder, ladder.steps[rung])}</p>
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
      {onFilmCheck && filmable(key, drill.name) && (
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
            {costs.map((cost) => (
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
            Every step to the goal
            <Icon name="chevron" size={14} />
          </summary>
          {/* Numbered rungs, the player's lit, each marked film it or check it yourself, and the goal (Summit S2.2). */}
          <LadderRungs steps={ladder.steps} at={rung} goal={flaw ? GOAL_TITLE[flaw] : ladder.say} />
          <p className="drill-note">
            <strong>Too hard?</strong> <Cue text={ladder.easier} />
          </p>
          <p className="drill-note">
            <strong>Watch for:</strong> <Cue text={ladder.mistake} />
          </p>
          <p className="drill-note">For a step you film, you move up when {ladder.pass} of {CHECK_SERVES} serves show none of this fault.</p>
        </details>
      )}
    </div>
  )
}
