import { useEffect, useState } from 'react'
import { modelMotion } from '../lib/figure/modelMotion'
import type { Swing } from '../lib/figure/swing'
import AthleteCanvas from './AthleteCanvas'

/**
 * The landing's stand-in where the real serve cannot play (data saver, no
 * decoder, nothing after a short wait): the model serve, drawn. Its own chunk,
 * so a landing that plays the real serve never fetches the model's motion.
 */
export default function DrawnServe({ racket }: { racket: 'left' | 'right' }) {
  const [swing, setSwing] = useState<Swing>()
  useEffect(() => {
    const m = modelMotion(racket)
    if (m) setSwing({ frames: m.frames, moments: Object.fromEntries(m.phases.map((p) => [p.id, p.frame])), racket })
  }, [racket])
  if (!swing) return null
  return (
    <AthleteCanvas
      swing={swing}
      mode="loop"
      at={swing.moments.contact ?? 0}
      rate={0.4}
      // Beside the read, not under it (Summit S1.5): the read takes the
      // stage's left side, so the body stands in the right.
      fit={{ height: 0.62, feet: 0.86, across: 0.72 }}
      label="A real serve from a motion capture lab, playing slowly."
      className="stage-canvas"
    />
  )
}
