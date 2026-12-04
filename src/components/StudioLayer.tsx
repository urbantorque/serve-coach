import { useEffect, useRef, useState } from 'react'
import type { StudioMark } from '../lib/storage/db'
import { labelAt, markLabel } from '../lib/studioMarks'

export type StudioTool = 'line' | 'angle'

type Pt = { x: number; y: number }

interface Props {
  marks: StudioMark[]
  /** The picture's width for each unit of height. */
  aspect: number
  tool?: StudioTool
  /** The points placed so far of the mark being drawn. */
  draft: Pt[]
  /** The point the arrow keys move (Summit S1.6), drawn as a crosshair. */
  point?: Pt
  /** A point placed on the picture, from 0 to 1 each way. */
  onPoint: (p: Pt) => void
  /** Zoomed in, a drag moves the picture: by this much of its own size. */
  onPan?: (dx: number, dy: number) => void
  zoomed: boolean
  /** A tap with no tool and no drag: the player's own play and pause. */
  onTap: () => void
}

/**
 * The studio's drawing surface (E1.2): lines and angles over the picture, each
 * with its read-out, laid exactly over the video's contained picture so a
 * mark stays on the body it was drawn on at any size and any zoom.
 *
 * Sized in the stage's own pixels (its layout size, which a zoom transform does
 * not change) and mapped through `getScreenCTM`, which does count the zoom, so a
 * click lands where the eye put it. What a point makes, a mark or the next
 * point of one, is the studio's (`Studio.tsx`), so a tap and the Enter key
 * place points the same way.
 */
export default function StudioLayer({ marks, aspect, tool, draft, point, onPoint, onPan, zoomed, onTap }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const drag = useRef<{ x: number; y: number; moved: boolean } | undefined>()

  // The contained picture inside the stage: object-fit contain, worked out once per resize.
  useEffect(() => {
    const stage = svgRef.current?.parentElement
    if (!stage) return
    const fit = () => {
      const sw = stage.offsetWidth
      const sh = stage.offsetHeight
      const w = Math.min(sw, sh * aspect)
      const h = w / aspect
      setBox({ x: (sw - w) / 2, y: (sh - h) / 2, w, h })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [aspect])

  /** A pointer, as a point on the picture from 0 to 1. */
  const pointOf = (e: React.PointerEvent): Pt | undefined => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m || !box.w) return undefined
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: Math.min(1, Math.max(0, p.x / box.w)), y: Math.min(1, Math.max(0, p.y / box.h)) }
  }

  const down = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || tool || !zoomed || !onPan) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) < 3 && !d.moved) return
    d.moved = true
    d.x = e.clientX
    d.y = e.clientY
    const r = svgRef.current!.getBoundingClientRect()
    onPan(dx / r.width, dy / r.height)
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = undefined
    if (d?.moved) return
    if (!tool) return onTap()
    const p = pointOf(e)
    if (p) onPoint(p)
  }

  const at = (p: Pt) => ({ x: p.x * box.w, y: p.y * box.h })
  const path = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${at(p).x},${at(p).y}`).join(' ')
  const active = Boolean(tool) || zoomed
  const c = point && at(point)
  // The line to the point, so the next segment shows before it is placed.
  const reach = point && draft.length ? [...draft, point] : draft

  return (
    <svg
      ref={svgRef}
      role={tool ? 'img' : undefined}
      aria-label={
        tool
          ? `Drawing ${tool === 'line' ? 'a line: tap its two ends' : 'an angle: tap one end, the corner, then the other end'}, or move the point with the arrow keys and press Enter. ${draft.length} placed.`
          : undefined
      }
      aria-hidden={tool ? undefined : true}
      width={box.w}
      height={box.h}
      viewBox={`0 0 ${box.w || 1} ${box.h || 1}`}
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        pointerEvents: active ? 'auto' : 'none',
        cursor: tool ? 'crosshair' : zoomed ? 'grab' : undefined,
        touchAction: active ? 'none' : undefined,
        overflow: 'visible',
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
    >
      {marks.map((m, i) => {
        const l = at(labelAt(m))
        return (
          <g key={i}>
            <path d={path(m.pts)} className="studio-mark" />
            {m.pts.map((p, j) => (
              <circle key={j} cx={at(p).x} cy={at(p).y} r={4} className="studio-dot" />
            ))}
            <text x={l.x + 8} y={l.y - 8} className="studio-label">
              {markLabel(m, aspect)}
            </text>
          </g>
        )
      })}
      {draft.map((p, j) => (
        <circle key={`d${j}`} cx={at(p).x} cy={at(p).y} r={5} className="studio-draft-dot" />
      ))}
      {reach.length > 1 && <path d={path(reach)} className="studio-draft" />}
      {c && (
        <path
          className="studio-draft"
          d={`M${c.x - 16},${c.y}H${c.x - 5}M${c.x + 5},${c.y}H${c.x + 16}M${c.x},${c.y - 16}V${c.y - 5}M${c.x},${c.y + 5}V${c.y + 16}`}
          style={{ strokeDasharray: 'none' }}
        />
      )}
    </svg>
  )
}
