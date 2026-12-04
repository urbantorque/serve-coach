import type { ReactNode } from 'react'
import { BALL_WORDS, STAND_WORDS, TARGET_WORDS, onWholeCourt, setupOf, setupWhere, type StepSetup } from '../lib/analysis/stepSetup'
import '../styles/placement.css'

/**
 * A drill step's setup, drawn from above (Summit S2.1): where you stand, in
 * lime, and the target, in lime, on a hairline court in the filming guide's
 * style (`PlacementDiagram`). The net is always to the right.
 *
 * Two views. A ball that crosses the net, served or thrown, is drawn on the
 * whole court, from where you stand to where it should land. A toss, a swing
 * with no ball or a bench serve stays close to you, so it is drawn close up,
 * where a racket length is big enough to see.
 *
 * Its labels are drawn in the picture, beside what they name, and read up
 * close (DESIGN.md's floor paragraph). The caption under it says the setup in
 * words, so the picture is never the only place it is said.
 */

const LINE = { stroke: 'var(--fg-faint)', strokeWidth: 1.5, fill: 'none', strokeOpacity: 0.45 } as const
const LIME_FILL = { fill: 'var(--lime)', fillOpacity: 0.16, stroke: 'var(--lime)', strokeOpacity: 0.7, strokeWidth: 1.5 } as const
const PATH = { stroke: 'var(--lime)', strokeOpacity: 0.55, strokeWidth: 1.5, strokeDasharray: '4 4', fill: 'none' } as const

const Label = ({ x, y, children, strong, anchor = 'middle' }: { x: number; y: number; children: ReactNode; strong?: boolean; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} textAnchor={anchor} className={`guide-diagram-label${strong ? ' guide-diagram-label--strong' : ''}`}>
    {children}
  </text>
)

/** You, from above, facing the net. */
const You = ({ x, y, label = true, labelY }: { x: number; y: number; label?: boolean; /** Where its label goes, under you by default. */ labelY?: number }) => (
  <g>
    <circle cx={x} cy={y} r="6" fill="var(--lime)" />
    <path d={`M${x + 9} ${y} h7 M${x + 13} ${y - 4} l4 4 -4 4`} stroke="var(--lime)" strokeWidth="1.5" fill="none" />
    {label && <Label x={x} y={labelY ?? y + 24}>you</Label>}
  </g>
)

/*
 * The whole court, net to the right. 23.77 m over 256 units: the baselines
 * at 34 and 290, the net at 162, the service lines 6.4 m either side of it,
 * the singles sidelines at 23 and 111, and the back fence at 306.
 */
const C = { near: 34, far: 290, net: 162, svcNear: 93, svcFar: 231, top: 23, bot: 111, mid: 67, fence: 306 }
/** The box a serve from the right of the centre mark goes to: across, on the far side. */
const BOX = { x: C.net, y: C.top, w: C.svcFar - C.net, h: C.mid - C.top }
const boxMid = { x: C.net + BOX.w / 2, y: C.top + BOX.h / 2 }

function WholeCourt({ s }: { s: StepSetup }) {
  const you = s.stand === 'service-line' ? { x: C.svcNear - 12, y: 80 } : { x: 22, y: 80 }
  const t = s.target
  return (
    <>
      <g {...LINE}>
        <path d={`M${C.near} ${C.top} H${C.far} M${C.near} ${C.bot} H${C.far}`} />
        <path d={`M${C.far} ${C.top} V${C.bot}`} />
        <path d={`M${C.svcNear} ${C.top} V${C.bot} M${C.svcFar} ${C.top} V${C.bot}`} />
        <path d={`M${C.svcNear} ${C.mid} H${C.svcFar}`} />
        <path d={`M${C.near} ${C.mid} h5 M${C.far} ${C.mid} h-5`} />
      </g>
      <path d={`M${C.near} ${C.top} V${C.bot}`} stroke="var(--fg-muted)" strokeWidth="2" />
      <path d={`M${C.net} ${C.top - 7} V${C.bot + 7}`} stroke="var(--fg-muted)" strokeWidth="2" />
      <Label x={C.net} y={C.bot + 24}>
        net
      </Label>

      {/* The target. */}
      {(t === 'box' || t === 'run' || t === 'land') && <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} {...LIME_FILL} />}
      {t === 'points' && <rect x={BOX.x} y={C.top} width={BOX.w} height={C.bot - C.top} {...LIME_FILL} />}
      {t === 'deep' && (
        <>
          <rect x={C.svcFar - 12} y={BOX.y} width={12} height={BOX.h} {...LIME_FILL} />
          <path d={`M${C.svcFar - 12} ${C.top - 6} V${C.mid + 6}`} stroke="var(--lime)" strokeWidth="2" strokeDasharray="3 3" />
        </>
      )}
      {t === 'far' && <rect x={C.svcFar} y={C.top} width={C.far - C.svcFar} height={C.bot - C.top} {...LIME_FILL} />}
      {t === 'two' && (
        <>
          <circle cx={C.svcFar - 9} cy={C.mid - 7} r="6" {...LIME_FILL} />
          <circle cx={C.svcFar - 9} cy={C.top + 7} r="6" {...LIME_FILL} />
        </>
      )}
      {t === 'lengths' && (
        <>
          <path d={`M${C.fence} ${C.top - 6} V${C.bot + 6}`} stroke="var(--fg-muted)" strokeWidth="1.5" strokeDasharray="2 3" />
          {[
            { x: boxMid.x + 8, y: boxMid.y },
            { x: C.svcFar + 26, y: boxMid.y - 4 },
            { x: C.fence - 6, y: boxMid.y - 8 },
          ].map((p) => (
            <circle key={p.x} cx={p.x} cy={p.y} r="6" {...LIME_FILL} />
          ))}
        </>
      )}
      {t === 'land' && <circle cx={C.near + 16} cy={you.y} r="7" {...LIME_FILL} />}

      {/* The ball's way there. */}
      {t === 'two' ? (
        <path d={`M${you.x} ${you.y} L${C.svcFar - 9} ${C.mid - 7} M${you.x} ${you.y} L${C.svcFar - 9} ${C.top + 7}`} {...PATH} />
      ) : t === 'lengths' ? (
        <path d={`M${you.x} ${you.y} L${C.fence - 6} ${boxMid.y - 8}`} {...PATH} />
      ) : t === 'far' ? (
        <path d={`M${you.x} ${you.y} Q${C.net} ${C.top - 20} ${C.svcFar + 26} ${C.mid}`} {...PATH} />
      ) : t === 'run' ? (
        <path d={`M${you.x} ${you.y} L${boxMid.x} ${boxMid.y} L${C.fence} ${C.top + 2}`} {...PATH} />
      ) : t === 'deep' ? (
        <path d={`M${you.x} ${you.y} L${C.svcFar - 6} ${boxMid.y}`} {...PATH} />
      ) : (
        <path d={`M${you.x} ${you.y} L${boxMid.x} ${boxMid.y}`} {...PATH} />
      )}

      <You x={you.x} y={you.y} labelY={C.bot + 24} />

      {/* What the target is, above the court. */}
      {t === 'lengths' ? (
        <>
          <Label x={boxMid.x + 8} y={14} strong>
            box
          </Label>
          <Label x={C.svcFar + 26} y={14} strong>
            deep
          </Label>
          <Label x={318} y={14} anchor="end" strong>
            fence
          </Label>
        </>
      ) : t === 'two' ? (
        <>
          <Label x={C.svcFar - 9} y={14} strong>
            wide
          </Label>
          <Label x={C.svcFar + 4} y={C.bot + 24} anchor="start" strong>
            middle
          </Label>
        </>
      ) : t === 'land' ? (
        <>
          <Label x={boxMid.x} y={14} strong>
            {TARGET_WORDS.box}
          </Label>
          <Label x={C.near + 4} y={14} anchor="start" strong>
            {TARGET_WORDS.land}
          </Label>
        </>
      ) : t === 'far' ? (
        <Label x={(C.svcFar + C.far) / 2} y={14} strong>
          {TARGET_WORDS.far}
        </Label>
      ) : t === 'run' ? (
        <>
          <Label x={boxMid.x} y={14} strong>
            {TARGET_WORDS.box}
          </Label>
          <Label x={318} y={14} anchor="end" strong>
            {TARGET_WORDS.run}
          </Label>
        </>
      ) : (
        <Label x={t === 'deep' ? C.svcFar - 12 : boxMid.x} y={14} strong>
          {TARGET_WORDS[t]}
        </Label>
      )}
    </>
  )
}

/*
 * Close up, around where you stand: the baseline at 160, you a step behind
 * it at 130, and a racket length in front of your front foot just over it.
 * Each label sits above or below what it names, clear of the lines.
 */
function CloseUp({ s }: { s: StepSetup }) {
  const t = s.target
  if (s.stand === 'fence') {
    const you = { x: 160, y: 74 }
    return (
      <>
        <path d="M18 38 H302" stroke="var(--fg-muted)" strokeWidth="1.5" strokeDasharray="2 4" />
        <Label x={18} y={26} anchor="start">
          fence
        </Label>
        <path d={`M${you.x - 34} 38 H${you.x + 34}`} stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" />
        {t === 'brush' && <path d={`M${you.x} ${you.y - 8} Q${you.x + 6} 54 ${you.x + 2} 44`} {...PATH} />}
        <You x={you.x} y={you.y} />
        <Label x={you.x} y={26} strong>
          {TARGET_WORDS[t]}
        </Label>
      </>
    )
  }
  if (s.stand === 'bench') {
    const you = { x: 76, y: 70 }
    return (
      <>
        <rect x={you.x - 14} y={you.y - 22} width="12" height="44" rx="3" fill="var(--ink-3)" stroke="var(--fg-muted)" strokeWidth="1.5" />
        <Label x={you.x - 8} y={you.y + 42}>
          bench
        </Label>
        <path d="M248 14 V118" stroke="var(--fg-muted)" strokeWidth="1.5" strokeDasharray="2 4" />
        <path d={`M248 ${you.y - 22} V${you.y + 22}`} stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" />
        <path d={`M${you.x + 18} ${you.y} L242 ${you.y}`} {...PATH} />
        <You x={you.x} y={you.y} label={false} />
        <Label x={248} y={134} strong>
          {TARGET_WORDS.fence}
        </Label>
      </>
    )
  }
  if (s.stand === 'line') {
    const you = { x: 124, y: 76 }
    return (
      <>
        <path d="M160 46 V112" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" />
        <path d={`M${you.x + 18} ${you.y - 8} Q160 ${you.y - 46} 196 ${you.y - 8}`} {...PATH} />
        <You x={you.x} y={you.y} />
        <Label x={160} y={30} strong>
          {TARGET_WORDS.hop}
        </Label>
      </>
    )
  }
  if (s.stand === 'open') {
    // A swing seen from above runs from behind you to in front: drawn as that path.
    const you = { x: 132, y: 56 }
    return (
      <>
        <circle cx={you.x} cy={you.y} r="42" stroke="var(--fg-faint)" strokeWidth="1.5" strokeDasharray="3 5" fill="none" />
        {s.ball === 'racket' ? (
          <g stroke="var(--lime)" strokeWidth="1.5" fill="none">
            <ellipse cx={you.x + 30} cy={you.y - 18} rx="10" ry="8" />
            <path d={`M${you.x + 22} ${you.y - 12} L${you.x + 9} ${you.y - 3}`} />
            <circle cx={you.x + 30} cy={you.y - 18} r="3" fill="var(--lime)" />
          </g>
        ) : (
          <path d={`M${you.x - 30} ${you.y + 22} Q${you.x - 6} ${you.y - 40} ${you.x + 40} ${you.y - 10} m-7 -6 l7 6 -9 3`} {...PATH} />
        )}
        <You x={you.x} y={you.y} label={false} />
        <Label x={you.x + 58} y={you.y + 5} anchor="start" strong>
          {s.ball === 'racket' ? 'ball on the racket' : s.ball === 'sock' ? 'one loop, no stop' : 'swing through'}
        </Label>
      </>
    )
  }

  // At the baseline, tossing.
  const you = t === 'line' ? { x: 112, y: 70 } : { x: 130, y: 70 }
  const front = { x: 194, y: 66 }
  return (
    <>
      <path d="M160 12 V112" stroke="var(--fg-muted)" strokeWidth="2" />
      <path d="M160 62 h7" {...LINE} />
      <Label x={160} y={132}>
        baseline
      </Label>
      {t === 'front' && <circle cx={front.x} cy={front.y} r="8" {...LIME_FILL} />}
      {t === 'racket' && (
        <g {...LIME_FILL}>
          <ellipse cx={front.x} cy={front.y} rx="12" ry="9" />
          <path d={`M${front.x + 12} ${front.y} H${front.x + 32}`} fill="none" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {t === 'line' && <path d="M160 50 V90" stroke="var(--lime)" strokeWidth="4" strokeLinecap="round" />}
      {t === 'catch' && <circle cx={you.x} cy={you.y} r="15" stroke="var(--lime)" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />}
      {(t === 'front' || t === 'racket') && <path d={`M${you.x + 18} ${you.y - 4} Q${(you.x + front.x) / 2} ${you.y - 30} ${front.x - 4} ${front.y - 10}`} {...PATH} />}
      {t === 'line' && <path d={`M${you.x + 18} ${you.y - 4} Q136 ${you.y - 30} 156 ${you.y - 4}`} {...PATH} />}
      {/* Under the catch's ring, not inside it. */}
      <You x={you.x} y={you.y} labelY={you.y + (t === 'catch' ? 34 : 24)} />
      <Label x={t === 'catch' ? you.x : t === 'line' ? 168 : t === 'racket' ? 176 : front.x + 6} y={t === 'line' ? 74 : 36} anchor={t === 'line' || t === 'racket' ? 'start' : 'middle'} strong>
        {TARGET_WORDS[t]}
      </Label>
    </>
  )
}

/** The picture, said in a sentence for a screen reader. */
const spoken = (s: StepSetup): string =>
  `Seen from above: ${STAND_WORDS[s.stand].toLowerCase()}, ${BALL_WORDS[s.ball]}${TARGET_WORDS[s.target] ? `; the target: ${TARGET_WORDS[s.target]}` : ''}.`

/**
 * A step's setup: the court from above, and a caption that says where you
 * stand, a ball or not, and what a good one looks like. Nothing at all for a
 * drill with no setup, which is no ladder's step.
 */
export default function SetupCourt({
  name,
  count,
  className,
  brief,
  aside,
}: {
  name: string
  /** The step's reps, where nothing beside it says them. */
  count?: string
  className?: string
  /** Only what a good one looks like under the picture, which says the rest: the court screen's glance. */
  brief?: boolean
  /** A second picture beside the caption, under the court: the guided set's model. */
  aside?: ReactNode
}) {
  const s = setupOf(name)
  if (!s) return null
  return (
    <figure className={`setup${aside ? ' setup--aside' : ''}${className ? ` ${className}` : ''}`}>
      <svg className="guide-diagram" viewBox={`0 0 320 ${s.stand === 'open' ? 112 : 140}`} role="img" aria-label={spoken(s)}>
        {onWholeCourt(s) ? <WholeCourt s={s} /> : <CloseUp s={s} />}
      </svg>
      {aside}
      <figcaption>
        {!brief && (
          <span className="setup-where">
            {setupWhere(s)}
            {count ? ` · ${count}` : ''}
          </span>
        )}
        <span className="setup-good">{s.good}</span>
      </figcaption>
    </figure>
  )
}
