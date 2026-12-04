/**
 * Your serve in six moments (Summit S2.6).
 *
 * The six moments had captions (`PHASE_COPY`) and a model to show them, and
 * the two met only on the example report and in a fold of the filming guide.
 * The order fixes go in lived only in code comments (`faultOrder.ts`). Here
 * both are on one page: the clean model held at each moment with its caption,
 * the player's fix marked on the moment it's read at, and the parts of the
 * serve in the order they're fixed, each with why it comes there.
 *
 * Loaded on the tap that opens it (`SixMomentsFold`): it builds the model
 * serve, and the report and Progress are complete without it.
 */
import { useMemo } from 'react'
import { PHASE_COPY } from '../lib/analysis/phases'
import { HIERARCHY, PART_WHY, hierarchyFor } from '../lib/analysis/faultOrder'
import type { FlawId } from '../lib/analysis/flaws'
import type { PhaseId } from '../lib/analysis/types'
import { modelServe } from '../lib/faultDemo'
import type { Swing } from '../lib/figure/swing'
import { PART_NAME } from '../lib/graduation'
import { heldAt } from '../screens/report/heldMoment'
import AthleteCanvas from './AthleteCanvas'
import Term from './Term'

export interface SixMomentsProps {
  racket: 'left' | 'right'
  /** The player's first fix: the moment it's read at, and its fault where it has one. */
  fix?: { moment?: PhaseId; flaw?: FlawId }
  /** The player's level: at club level and below the racket drop comes before the legs (L3.9). */
  tier?: number
}

/** Small enough that the racket at contact, above the reach of the hand, stays in the still. */
const FIT = { height: 0.7, feet: 0.96 }
const MOMENTS = Object.keys(PHASE_COPY) as PhaseId[]
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** On the fix's moment and its part. Not its title: most begin "Your", and "Your fix: Your arm…" reads twice. */
export const FIX_HERE = 'Your fix is here'

export default function SixMoments({ racket, fix, tier }: SixMomentsProps) {
  const serve = useMemo(() => modelServe(racket), [racket])
  const swing = useMemo<Swing | undefined>(
    () => serve && { frames: serve.frames, moments: Object.fromEntries(serve.phases.map((p) => [p.id, p.frame])), racket },
    [serve, racket],
  )
  const order = hierarchyFor(tier).filter((g) => PART_WHY[g.group])
  const fixGroup = fix?.flaw ? HIERARCHY.find((g) => g.flaws.includes(fix.flaw!))?.group : undefined

  return (
    <div className="six">
      <p className="six-lead">
        Every <Term id="serve">serve</Term> goes through these six moments, shown on the model.
      </p>
      <ol className="six-list">
        {MOMENTS.map((id) => {
          const mine = fix?.moment === id
          return (
            <li key={id} className={mine ? 'six-moment is-fix' : 'six-moment'}>
              <span className="six-still">
                {swing && (
                  <AthleteCanvas
                    swing={swing}
                    mode="pose"
                    at={swing.moments[id] ?? 0}
                    fit={FIT}
                    label={`The model serve, ${heldAt(id).toLowerCase()}`}
                  />
                )}
              </span>
              <strong>{PHASE_COPY[id].label}</strong>
              <span>{PHASE_COPY[id].caption}.</span>
              {mine && <em className="six-fix">{FIX_HERE}</em>}
            </li>
          )
        })}
      </ol>
      <h3 className="t-subhead">The order fixes go in</h3>
      <ol className="six-order">
        {order.map((g) => (
          <li key={g.group} className={g.group === fixGroup ? 'is-fix' : undefined}>
            <strong>{capital(PART_NAME[g.group] ?? g.group)}</strong>
            {g.group === fixGroup && <em className="six-fix">{FIX_HERE}</em>}
            <span>{PART_WHY[g.group]}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
