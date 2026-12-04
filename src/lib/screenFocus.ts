/**
 * Focus moves to each screen's heading (Summit S1.8).
 *
 * A screen change used to leave focus where it fell: on the page itself when
 * the button that was pressed went with the old screen, or on a tab in the
 * bar. A screen reader then said nothing about the new screen, and the next
 * Tab started from the top of the page. Now, when a screen arrives, its h1
 * takes focus, so the first thing said is the screen's own headline and the
 * next Tab is the screen's first control.
 *
 * One watcher for every screen, rather than a line in each: screens load on
 * first use, and a lazy one arrives some time after the tap that asked for
 * it. Nothing moves until the player has touched or typed, so a page that
 * just loaded keeps the browser's own start. A sheet or a field being typed
 * in keeps its focus.
 */
export function watchScreens(root: HTMLElement): () => void {
  let used = false
  const use = () => {
    used = true
  }
  addEventListener('pointerdown', use, { capture: true, once: true })
  addEventListener('keydown', use, { capture: true, once: true })
  const observer = new MutationObserver((records) => {
    if (!used) return
    for (const r of records)
      for (const node of r.addedNodes) {
        if (!(node instanceof HTMLElement)) continue
        const screen = node.matches('.screen') ? node : node.querySelector<HTMLElement>('.screen')
        if (screen) return void focusHeading(screen, document)
      }
  })
  observer.observe(root, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    removeEventListener('pointerdown', use, { capture: true })
    removeEventListener('keydown', use, { capture: true })
  }
}

/** The parts of an element and a document this reads, so a test can hand it plain objects. */
interface Heading {
  hasAttribute(name: string): boolean
  setAttribute(name: string, value: string): void
  focus(options?: FocusOptions): void
}
interface Focused {
  closest(selector: string): unknown
}
interface Screen {
  querySelector(selector: string): unknown
  contains(other: unknown): boolean
}

/** Where a sheet or a field keeps its focus through a screen change underneath it. */
export const KEEPS_FOCUS = '[role="dialog"], dialog, input, textarea, select, [contenteditable="true"]'

/**
 * Hands focus to the screen's heading, unless focus is already inside the
 * screen or is somewhere that keeps it. Says whether it moved.
 */
export function focusHeading(screen: Screen, doc: { activeElement: unknown; body: unknown }): boolean {
  const now = doc.activeElement as Focused | null
  if (now && now !== doc.body && (screen.contains(now) || now.closest(KEEPS_FOCUS))) return false
  const h1 = screen.querySelector('h1') as Heading | null
  if (!h1) return false
  // Focusable from script only: a heading is not a stop on the Tab order.
  if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
  h1.focus({ preventScroll: true })
  return true
}
