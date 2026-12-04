import { useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import { MIN_MARK_SPAN, type StudioMark } from '../lib/storage/db'
import type { StudioTool } from './StudioLayer'

/**
 * The studio, once, for every player (Summit S1.6): the live read's video
 * (`PosePlayer`), a reopened serve's kept clip (`KeptVideo`) and a stored
 * swing with no clip (`TrackPlayer`) share one tool row, one zoom and one key
 * map, so a serve reopened a month later has the tools it had the day it was
 * read.
 *
 * The keys: plus and minus zoom, 0 puts the picture back, Escape puts the
 * tool down. With Line or Angle on, the arrow keys move a point over the
 * picture and Enter places it, so a line can be drawn without a pointer. Each
 * player keeps its own keys for playing and stepping, and asks the studio
 * first.
 *
 * Drawing needs a place to keep the marks, and marks are kept on the clip's
 * own picture: the stored swing is placed on its stage differently, so a line
 * drawn there would land somewhere else on the clip. It gets the zoom and the
 * keys, not the drawing.
 */

export type Pt = { x: number; y: number }

/** The zoom steps: the picture, then up to four times. */
export const ZOOMS = [1, 1.5, 2, 3, 4] as const

/** How far an arrow moves the point being placed: a hundredth of the picture, a twentieth with Shift. */
const NUDGE = 0.01
const NUDGE_FAR = 0.05

const ARROWS: Record<string, Pt> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

const inside = (n: number) => Math.min(1, Math.max(0, n))

/** The point being placed, moved by an arrow key, or nothing for a key that isn't an arrow. */
export function nudge(at: Pt | undefined, key: string, far = false): Pt | undefined {
  const d = ARROWS[key]
  if (!d) return undefined
  const from = at ?? { x: 0.5, y: 0.5 }
  const by = far ? NUDGE_FAR : NUDGE
  return { x: inside(from.x + d.x * by), y: inside(from.y + d.y * by) }
}

/**
 * A point added to a drawing: the finished mark once it has its points (two
 * for a line, three for an angle), else the drawing so far. A point on top of
 * the last one is not a new point (W5.1).
 */
export function placePoint(draft: readonly Pt[], p: Pt, tool: StudioTool, t: number): { draft: Pt[]; mark?: StudioMark } {
  const last = draft[draft.length - 1]
  if (last && Math.hypot(p.x - last.x, p.y - last.y) < MIN_MARK_SPAN) return { draft: [...draft] }
  const pts = [...draft, p]
  if (pts.length === (tool === 'line' ? 2 : 3)) return { draft: [], mark: { kind: tool, pts, t } }
  return { draft: pts }
}

/** The studio's keys, said in each player's label. */
export const STUDIO_KEYS = 'Plus and minus zoom. With Line or Angle on, the arrow keys move the point and Enter places it.'
export const STUDIO_SHORTCUTS = '+ - 0 Enter Escape'

interface Options {
  /** The picture's width for each unit of height. */
  aspect: number
  marks?: StudioMark[]
  /** Where a new mark is kept. Without it the picture takes no drawing. */
  onMarks?: (marks: StudioMark[]) => void
  /** The clip time a new mark is drawn at. */
  time: number
  /** The tools themselves: a laptop's studio. Off, the marks still show. */
  on: boolean
  /** The player's own surface, where its keys land: focused when a tool is picked from the keyboard. */
  surface: RefObject<HTMLElement>
}

export function useStudio({ aspect, marks = [], onMarks, time, on, surface }: Options) {
  const [zoom, setZoom] = useState(0)
  const [pan, setPan] = useState<Pt>({ x: 0, y: 0 })
  const [tool, setTool] = useState<StudioTool>()
  const [draft, setDraft] = useState<Pt[]>([])
  const [point, setPoint] = useState<Pt>()
  const scale = on ? ZOOMS[zoom] : 1
  const draws = on && Boolean(onMarks)

  const zoomBy = (d: number) => {
    const next = Math.max(0, Math.min(ZOOMS.length - 1, zoom + d))
    setZoom(next)
    if (next === 0) setPan({ x: 0, y: 0 })
  }
  /** Move the zoomed picture, never past its own edge. */
  const panBy = (dx: number, dy: number) => {
    const room = (scale - 1) / 2
    setPan((p) => ({ x: Math.max(-room, Math.min(room, p.x + dx)), y: Math.max(-room, Math.min(room, p.y + dy)) }))
  }
  /** Pick a tool, or put it down. From the keyboard the point starts in the middle, and the keys go to the picture. */
  const pick = (t: StudioTool | undefined, keyboard = false) => {
    setTool(t)
    setDraft([])
    setPoint(t && keyboard ? { x: 0.5, y: 0.5 } : undefined)
    if (t && keyboard) surface.current?.focus()
  }
  const place = (p: Pt) => {
    if (!tool) return
    const next = placePoint(draft, p, tool, time)
    setDraft(next.draft)
    if (next.mark) onMarks?.([...marks, next.mark])
  }

  /** The studio's keys, asked before the player's own: true when the key was the studio's. */
  const onKey = (e: KeyboardEvent): boolean => {
    if (!on) return false
    if (tool && draws) {
      const moved = nudge(point, e.key, e.shiftKey)
      if (moved) {
        e.preventDefault()
        setPoint(moved)
        return true
      }
      // A focused button keeps its own Enter.
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button')) {
        e.preventDefault()
        place(point ?? { x: 0.5, y: 0.5 })
        return true
      }
    }
    const keys: Record<string, () => void> = {
      '+': () => zoomBy(1),
      '=': () => zoomBy(1),
      '-': () => zoomBy(-1),
      '0': () => zoomBy(-ZOOMS.length),
      Escape: () => pick(undefined),
    }
    const act = keys[e.key]
    if (!act) return false
    e.preventDefault()
    act()
    return true
  }

  /** The picture's own box, zoomed and panned: the video or canvas and the marks go inside it. */
  const frame: CSSProperties = {
    position: 'absolute',
    inset: 0,
    transform: scale > 1 ? `translate(${pan.x * 100}%, ${pan.y * 100}%) scale(${scale})` : undefined,
    transformOrigin: '50% 50%',
  }

  /** Nothing drawn, no tool, no zoom: the player's own play badge may sit over the picture. */
  const idle = !tool && scale === 1 && !marks.length

  return { on, draws, aspect, marks, onMarks, tool, pick, zoom, zoomBy, scale, panBy, draft, point, place, idle, frame, onKey }
}

/** What `useStudio` gives a player: its state for `StudioRow` and `StudioMarks`, its frame and its keys. */
export type Studio = ReturnType<typeof useStudio>
