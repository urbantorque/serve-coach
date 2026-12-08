import type { ChainTiming } from '../lib/analysis/diagnose'
import type { LegLead } from '../lib/analysis/legLead'
import { gapLabel, gapWords, legLeadLine } from '../lib/analysis/verdict'

/*
 * Which led, the legs or the arm, and by how far (D3.8, Summit S3.7).
 *
 * Two moments on one time axis against contact, each labelled where it sits,
 * so no legend: the legs' fastest push up and the arm's fastest swing. The gap
 * between them is bracketed and said in tenths of a second, the finest step the
 * camera can stand behind (`GAP_STEP_MS`). Neither mark is coloured, because
 * the order is said, never graded. A gap too small to call has no bracket.
 *
 * The trunk and the hand are not drawn. One camera reads the trunk's turn from
 * guessed depth, and nothing could pose a hand that leads the elbow to prove
 * the check on it (`FiringOrder`), so neither is shown as a time.
 */

const W = 320
const H = 96
const PAD = 14
const AXIS = 60
/** The bracket over the gap, and its label above it. */
const BRACKET = 40
/** The labels' line, under the axis. */
const LABELS = AXIS + 24
/** Marks closer than this set their labels side by side rather than each under its own. */
const LABEL_GAP = 40

/** The two links the order is read on: the elbow's speed is the arm's. */
const LINKS = [
  { id: 'legs', label: 'Legs' },
  { id: 'elbow', label: 'Arm' },
] as const

export default function FiringTimeline({ chain, lead }: { chain: ChainTiming; lead: LegLead }) {
  // Both are always read where `lead` is (`readLegLead`); a missing one is left off rather than guessed.
  const marks = LINKS.flatMap((l) => {
    const ms = chain[l.id].ms
    return ms === null ? [] : [{ ...l, ms }]
  })
  const lo = Math.min(-250, ...marks.map((m) => m.ms)) - 20
  const hi = Math.max(40, ...marks.map((m) => m.ms)) + 20
  const x = (ms: number) => PAD + ((ms - lo) / (hi - lo)) * (W - 2 * PAD)
  // Each label under its mark. Two marks too close for that put theirs back to
  // back, the earlier ending at its mark and the later starting at its own; a
  // tie shares one label, because two in a row would say an order it cannot.
  const sorted = [...marks].sort((a, b) => a.ms - b.ms)
  const close = sorted.length === 2 && x(sorted[1].ms) - x(sorted[0].ms) < LABEL_GAP
  const mid = close ? (x(sorted[0].ms) + x(sorted[1].ms)) / 2 : 0
  const labels: { key: string; text: string; x: number; anchor: 'start' | 'middle' | 'end' }[] =
    close && lead.order === 'level'
      ? [{ key: 'both', text: 'Legs and arm', x: mid, anchor: 'middle' }]
      : sorted.map((m, i) => {
          const at = x(m.ms)
          if (!close) return { key: m.id, text: m.label, x: at, anchor: 'middle' }
          return i === 0
            ? { key: m.id, text: m.label, x: Math.min(at + 2, mid - 3), anchor: 'end' }
            : { key: m.id, text: m.label, x: Math.max(at - 2, mid + 3), anchor: 'start' }
        })
  const bracket =
    lead.order !== 'level' && marks.length === 2
      ? { a: x(Math.min(marks[0].ms, marks[1].ms)), b: x(Math.max(marks[0].ms, marks[1].ms)) }
      : undefined
  const said =
    lead.order === 'level'
      ? 'Your legs and your arm, at almost the same moment'
      : `${lead.order === 'legs_first' ? 'Your legs, then your arm' : 'Your arm, then your legs'}, ${gapWords(lead.ms)} apart`

  return (
    <figure className="firing">
      <svg className="firing-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={said}>
        <line x1={PAD} x2={W - PAD} y1={AXIS} y2={AXIS} stroke="var(--hairline)" strokeWidth="1" />
        <line x1={x(0)} x2={x(0)} y1={16} y2={AXIS + 6} stroke="var(--fg-faint)" strokeWidth="1" strokeDasharray="3 3" />
        <text x={x(0)} y={13} className="firing-axis" textAnchor="middle">
          contact
        </text>
        {bracket && (
          <g className="firing-gap">
            <path
              d={`M${bracket.a} ${BRACKET + 6}V${BRACKET}H${bracket.b}V${BRACKET + 6}`}
              fill="none"
              stroke="var(--fg-muted)"
              strokeWidth="1"
            />
            <text x={(bracket.a + bracket.b) / 2} y={BRACKET - 6} className="firing-label" textAnchor="middle">
              {gapLabel(lead.ms)}
            </text>
          </g>
        )}
        {sorted.map((m) => (
          <circle key={m.id} cx={x(m.ms)} cy={AXIS} r="5" fill="var(--fg)" stroke="var(--fg-muted)" strokeWidth="2" />
        ))}
        {labels.map((l) => (
          <text key={l.key} x={l.x} y={LABELS} className="firing-label" textAnchor={l.anchor}>
            {l.text}
          </text>
        ))}
      </svg>
      <figcaption className="firing-line">{legLeadLine(lead)}</figcaption>
    </figure>
  )
}
