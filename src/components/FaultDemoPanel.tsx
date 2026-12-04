import { useEffect, useMemo, useState } from 'react'
import type { FlawId } from '../lib/analysis/flaws'
import type { MissKey } from '../lib/analysis/missCoaching'
import type { FaultDemo } from '../lib/faultDemo'
import { PART_NAME, VIEW_LINE } from '../lib/faultDemoDials'
import RigPlayer from './RigPlayer'
import AthleteCanvas from './AthleteCanvas'
import type { Analysis } from '../lib/analysis/types'
import type { Session } from '../lib/storage/db'
import { judgeServe } from '../lib/analysis/progressions'
import { swingOf, workParts } from '../lib/figure/swing'
import { faultMoment } from '../lib/lookFor'
import { heldAt } from '../screens/report/heldMoment'

interface Props {
  /** The named fault shown, or none for a miss's own (Summit S2.4). */
  flaw?: FlawId
  /** A card row's miss, shown where it has no fault: see `MISS_DEMOS`. */
  miss?: MissKey
  racket: 'left' | 'right'
  /** The serve this lesson is about: where it had the fault, it stands in for the model's fault (Mirror M3.3). */
  own?: Analysis | Session
}

/**
 * The named fault, moving, beside its fix — see `lib/faultDemo.ts`.
 *
 * The rig is loaded with the tap rather than with the report: it is the whole
 * synthetic serve, and the report is complete without a picture nobody asked
 * for. A demonstration that cannot be built removes itself rather than leaving
 * an empty box under a heading.
 */
export default function FaultDemoPanel({ flaw, miss, racket, own }: Props) {
  const [demo, setDemo] = useState<FaultDemo | null | undefined>(undefined)
  // The player's own serve, only where it had this fault: otherwise the model's stays.
  const mine = useMemo(() => (own && flaw && judgeServe(own, flaw) === 'named' ? swingOf(own) : undefined), [own, flaw])

  useEffect(() => {
    let live = true
    import('../lib/faultDemo')
      .then(({ faultDemo, missDemo }) => live && setDemo((flaw ? faultDemo(flaw, racket) : miss ? missDemo(miss, racket) : undefined) ?? null))
      .catch(() => live && setDemo(null))
    return () => {
      live = false
    }
  }, [flaw, miss, racket])

  if (demo === null) return null
  return (
    <div className="fault-demo">
      {demo && mine && own && flaw ? (
        /*
         * "This fault" is the player's own (Mirror M3.3): their serve held at
         * the moment the fault is read at, the part in red, at its own scale,
         * beside the model's fix moving. Not drawn into the model's player,
         * which puts every body at one scale and compares them frame by frame:
         * a phone's camera and distance aren't the model's.
         */
        <div className="fault-own-pair">
          <figure>
            <div className="fault-own-stage">
              <AthleteCanvas
                swing={mine}
                mode="pose"
                at={mine.moments[faultMoment(own.fundamentals ?? [], flaw) ?? demo.moment] ?? mine.frames.length - 1}
                work={workParts(flaw, mine.racket)}
                fit={{ height: 0.74, feet: 0.93 }}
                label={`Your serve, ${heldAt(faultMoment(own.fundamentals ?? [], flaw) ?? demo.moment).toLowerCase()}, the fault in red`}
              />
            </div>
            <figcaption>Yours</figcaption>
          </figure>
          <figure>
            <RigPlayer
              serves={[demo.fix]}
              moment={demo.moment}
              racket={demo.racket}
              fitBall={demo.fitBall}
              groupLabel="A model serve with this fault fixed."
              canvasLabel="A model serve without this fault."
            />
            <figcaption>The fix, on a model</figcaption>
          </figure>
        </div>
      ) : demo ? (
        <RigPlayer
          serves={[demo.fault, demo.fix]}
          labels={['This fault', 'The fix']}
          moment={demo.moment}
          racket={demo.racket}
          fault={{ part: demo.part }}
          fitBall={demo.fitBall}
          groupLabel="A model serve with this fault, beside the same serve fixed."
          canvasLabel="Two figures serving side by side: on the left with this fault, on the right without it."
        />
      ) : (
        <div className="fault-demo-wait" aria-busy="true" />
      )}
      {/* What to look at, named (L4.5): the one part the two bodies differ in. */}
      {demo && <p className="fault-demo-watch">Watch {PART_NAME[demo.part]}.</p>}
      {/* A view other than side-on, said, so nobody holds it against their own clip (C1.2). */}
      {demo && VIEW_LINE[demo.view] && <p className="player-note">{VIEW_LINE[demo.view]}</p>}
      <p className="player-note">
        {demo && mine
          ? 'Left: your serve, the fault in red. Right: a model serve with it fixed.'
          : 'A demo serve, not yours. The left figure shows the fault in red and the fix dashed, and the right one shows it fixed.'}
      </p>
    </div>
  )
}
