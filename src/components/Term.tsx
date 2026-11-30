import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { GLOSSARY, type GlossaryId } from '../lib/glossary'

/** How far a meaning stays from the word and from the screen's edges. */
const GAP = 6
const EDGE = 8

/**
 * A word defined on a tap (L4.11): the word itself is the control, dotted
 * underneath, and its meaning opens under it until the next tap anywhere. The
 * meaning is in the page, not a title attribute, so a thumb and a screen
 * reader both reach it.
 *
 * Opened above everything (Teach T3.1). It used to open inside the word's own
 * box, and a box that hides its overflow cut it off: the score card cut "A
 * solid serve to build on" at its foot, the picture cut "trophy", and a word
 * near the right edge ran off the screen. Now it is drawn on the page's top
 * layer, placed by the word: under it, or above it where there is no room
 * below, and moved in from either side to stay on the screen.
 */
export default function Term({ id, children }: { id: GlossaryId; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const meaningId = useId()
  const word = useRef<HTMLButtonElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const entry = GLOSSARY[id]

  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const w = word.current
      const b = bubble.current
      if (!w || !b) return
      const r = w.getBoundingClientRect()
      const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - b.offsetWidth - EDGE))
      const below = r.bottom + GAP
      const top = below + b.offsetHeight > window.innerHeight - EDGE ? Math.max(EDGE, r.top - GAP - b.offsetHeight) : below
      b.style.left = `${left}px`
      b.style.top = `${top}px`
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  const meaning = (
    <span ref={bubble} className="term-meaning" id={meaningId} role="note" style={FLOAT}>
      {entry.meaning}
    </span>
  )

  return (
    <span className="term">
      <button
        ref={word}
        type="button"
        className="term-word"
        aria-expanded={open}
        aria-controls={meaningId}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        {children ?? entry.word}
      </button>
      {open && typeof document !== 'undefined' && createPortal(meaning, document.body)}
    </span>
  )
}

/** On the top layer, placed by `place` before it is painted. */
const FLOAT = { position: 'fixed', left: 0, top: 0, zIndex: 60 } as const
