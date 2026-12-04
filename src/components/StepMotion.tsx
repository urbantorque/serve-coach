import { useEffect, useState } from 'react'
import type { DemoServe } from '../lib/faultDemo'
import type { PhaseId } from '../lib/analysis/types'
import { SEGMENT_LINE, segmentOf, type Segment } from '../lib/stepMotion'
import RigPlayer from './RigPlayer'

/** Where each part parks for a player who asked for less motion: the moment it is about. */
const PARK: Record<Segment, PhaseId> = { drop: 'drop', toss: 'trophy', half: 'trophy', flow: 'trophy' }

/** What the drawing shows, for a screen reader. */
const SPOKEN: Record<Segment, string> = {
  drop: 'A model serve from the top: the racket falls behind the back, then swings up to the ball.',
  toss: 'A model serve’s toss on its own, from the start to the ball at its height.',
  half: 'A whole model serve at half pace: the same shape, taking twice as long.',
  flow: 'A whole model serve in one movement, with no stop at the top.',
}

/**
 * A drill step shown moving (Summit S2.3): the model plays the part of the
 * serve the step works on, under how to do it, and says it is the model. A
 * step the model can't play is drawn only, by its setup. Loaded with the
 * lesson rather than the report, like the fault's demo, and a part that
 * can't be built removes itself.
 */
export default function StepMotion({ name, racket }: { name: string; racket: 'left' | 'right' }) {
  const segment = segmentOf(name)
  const [serve, setServe] = useState<DemoServe | null | undefined>(undefined)

  useEffect(() => {
    if (!segment) return
    let live = true
    setServe(undefined)
    import('../lib/faultDemo')
      .then(({ modelSegment }) => live && setServe(modelSegment(segment, racket) ?? null))
      .catch(() => live && setServe(null))
    return () => {
      live = false
    }
  }, [segment, racket])

  if (!segment || serve === null) return null
  return (
    <figure className="step-motion" data-segment={segment}>
      {serve ? (
        <RigPlayer
          serves={[serve]}
          moment={PARK[segment]}
          racket={racket}
          fitBall={segment === 'toss'}
          groupLabel={SEGMENT_LINE[segment]}
          canvasLabel={SPOKEN[segment]}
        />
      ) : (
        <div className="fault-demo-wait" aria-busy="true" />
      )}
      <figcaption>{SEGMENT_LINE[segment]}</figcaption>
    </figure>
  )
}
