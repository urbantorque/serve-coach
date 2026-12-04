import '../styles/placement.css'

/**
 * Why slow motion, drawn (Summit S1.7): the racket's path round the shoulder
 * through the swing, as a camera catches it, twice. On the left in coral,
 * what an ordinary clip caught: two or three racket heads with gaps between,
 * or, in dim light, each smeared along the path. On the right in lime, what
 * slow motion or bright light catches: the head many times over, each one
 * sharp. For a clip refused as too short or too blurred. A diagram of the fix,
 * like the framing and the placement beside it, never a reading of the
 * player's own clip.
 */

/** The path's radius and the shoulder's height it turns about. */
const R = 56
const CY = 100
/** From behind the back, over the top, to contact: degrees, clockwise from the right. */
const FROM = 150
const TO = 300
/** Where an ordinary clip catches the head, and where slow motion does. */
const CAUGHT = [166, 226, 286]
const SLOW = Array.from({ length: 12 }, (_, i) => FROM + 6 + (i * (TO - FROM - 12)) / 11)

const at = (cx: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: +(cx + R * Math.cos(a)).toFixed(1), y: +(CY + R * Math.sin(a)).toFixed(1) }
}
const arc = (cx: number, from: number, to: number) => {
  const a = at(cx, from)
  const b = at(cx, to)
  return `M${a.x} ${a.y} A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`
}

/** The player, faint: the path turns about the shoulder. */
function Body({ cx }: { cx: number }) {
  return (
    <g stroke="var(--fg-faint)" strokeWidth="2" strokeLinecap="round" fill="none" strokeOpacity="0.7">
      <circle cx={cx - 3} cy={CY - 16} r="7" />
      <path d={`M${cx} ${CY - 6} V${CY + 36} L${cx - 9} ${CY + 64} M${cx} ${CY + 36} L${cx + 9} ${CY + 64}`} />
    </g>
  )
}

export default function SlowMotionDiagram({ blur = false }: { blur?: boolean }) {
  const left = 84
  const right = 236
  return (
    <svg
      className="guide-diagram"
      viewBox="0 0 320 172"
      role="img"
      aria-label={
        blur
          ? 'The racket’s path through the swing. In dim light each frame smears the racket into a blur; in bright light or slow motion each frame catches it sharp.'
          : 'The racket’s path through the swing. A normal clip catches the racket two or three times; slow motion catches it many times over.'
      }
    >
      <text x={left} y="16" textAnchor="middle" className="guide-diagram-label">
        {blur ? 'dim light' : 'normal speed'}
      </text>
      <text x={right} y="16" textAnchor="middle" className="guide-diagram-label guide-diagram-label--strong">
        {blur ? 'bright light' : 'slow motion'}
      </text>

      {/* What the clip caught: few, or smeared. */}
      <Body cx={left} />
      {!blur && <path d={arc(left, FROM, TO)} stroke="var(--fg-faint)" strokeWidth="1" strokeDasharray="3 4" fill="none" />}
      {blur
        ? CAUGHT.map((d) => <path key={d} d={arc(left, d - 17, d + 17)} stroke="var(--work)" strokeOpacity="0.6" strokeWidth="11" strokeLinecap="round" fill="none" />)
        : CAUGHT.map((d) => {
            const p = at(left, d)
            return <circle key={d} cx={p.x} cy={p.y} r="6" fill="var(--work)" />
          })}

      {/* What slow motion catches: the head many times, each sharp. */}
      <Body cx={right} />
      <path d={arc(right, FROM, TO)} stroke="var(--lime)" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
      {SLOW.map((d) => {
        const p = at(right, d)
        return <circle key={d} cx={p.x} cy={p.y} r="4.5" fill="var(--lime)" />
      })}
    </svg>
  )
}
