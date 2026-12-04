import type { ReactNode } from 'react'
import StudioLayer from './StudioLayer'
import { ZOOMS, type Studio } from './useStudio'

/**
 * The studio's two pieces on screen (Summit S1.6), for every player: the tool
 * row under the moments, and the marks and drawing surface over the picture.
 * Their state, zoom and keys are `useStudio`'s.
 */

/** The marks and the drawing surface, inside the studio's frame. A tap with no tool plays or pauses. */
export function StudioMarks({ studio, onTap }: { studio: Studio; onTap: () => void }) {
  const { marks, tool, scale } = studio
  if (!marks.length && !tool && scale === 1) return null
  return (
    <StudioLayer
      marks={marks}
      aspect={studio.aspect}
      tool={studio.draws ? tool : undefined}
      draft={studio.draft}
      point={tool ? studio.point : undefined}
      zoomed={scale > 1}
      onPan={studio.panBy}
      onTap={onTap}
      onPoint={studio.place}
    />
  )
}

/** The tool row, for `PlayerControls`' tools: drawing where marks are kept, zoom everywhere, the player's own around them. */
export function StudioRow({ studio, before, after }: { studio: Studio; before?: ReactNode; after?: ReactNode }) {
  const { tool, zoom, marks } = studio
  return (
    <>
      {studio.draws &&
        (['line', 'angle'] as const).map((t) => (
          <button
            key={t}
            className={`watch-lines${tool === t ? ' is-on' : ''}`}
            // A click from the keyboard has no pointer count: then the point starts in the middle.
            onClick={(e) => studio.pick(tool === t ? undefined : t, e.detail === 0)}
            aria-pressed={tool === t}
            title={
              t === 'line'
                ? 'Measure a line: tap its two ends, or move the point with the arrow keys and press Enter'
                : 'Measure an angle: tap one end, the corner, then the other end, or use the arrow keys and Enter'
            }
          >
            {t === 'line' ? 'Line' : 'Angle'}
          </button>
        ))}
      {before}
      <button className="watch-lines" onClick={() => studio.zoomBy(1)} disabled={zoom === ZOOMS.length - 1} aria-label="Zoom in" aria-keyshortcuts="+" title="Zoom in (+)">
        Zoom in
      </button>
      <button className="watch-lines" onClick={() => studio.zoomBy(-1)} disabled={zoom === 0} aria-label="Zoom out" aria-keyshortcuts="-" title="Zoom out (−)">
        Zoom out
      </button>
      {studio.draws && marks.length > 0 && (
        <button className="watch-lines" onClick={() => studio.onMarks?.(marks.slice(0, -1))} title="Take away the last line or angle you drew">
          Undo mark
        </button>
      )}
      {after}
    </>
  )
}
