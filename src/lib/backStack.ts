/**
 * The phone's back gesture, made to close what is on top instead of the app.
 *
 * The app has no router: six screens and a handful of sheets are React state,
 * and nothing ever touched `history`. So on Android the back button, and on
 * iOS the edge swipe in a browser tab, left the app from any screen — a player
 * reading their report pressed back to close a sheet and landed on whatever
 * page they had open before. That is the most common gesture on a phone, and
 * the one place a web app most visibly stops feeling like an app.
 *
 * The fix is a stack of layers, not a router. Anything that can be dismissed —
 * a screen other than home, a sheet — opens a layer while it is showing. A
 * layer pushes one history entry; a back press pops the top layer and runs its
 * close. A layer closed by the app's own controls (the close button, a
 * backdrop tap, a navigation) takes its history entry back out with a
 * `history.back()` that this module then ignores, so the history depth and the
 * number of open layers stay equal.
 *
 * History entries are counted, never identified. The entries are anonymous and
 * the stack only has to agree with the browser on how many there are, which is
 * what lets a layer underneath close first (going home with a sheet open)
 * without the two falling out of step.
 *
 * `history.back()` lands later, and Chrome aims it when it is called: one entry
 * back from where the page was then. A layer opened before it lands — the
 * court screen closing as the camera opens over Home, both from one tap — had
 * its entry pushed on top and then stepped over, so the stack counted one
 * entry more than the browser held, and the next layer the app closed itself
 * took the page out of the app (Summit S5.2, found by the fake-camera walk:
 * the second hands-free serve of a set left for whatever page came before).
 * So the stack moves the browser one step at a time: while one of its own backs
 * is on its way, what it owes waits, a push and a back cancelling out, and the
 * rest goes once that back lands.
 *
 * DOM-free by construction — the history and the listener are passed in — so
 * the bookkeeping is tested in Node against a fake history rather than trusted.
 */

export interface HistoryLike {
  pushState(data: unknown, unused: string): void
  back(): void
}

export interface BackStack {
  /** Open a layer. Returns its close, for when the app itself dismisses it. */
  open(onBack: () => void): () => void
  /** The browser moved back one entry. Wire to `popstate`. */
  popped(): void
  /** How many layers are open. For tests and for nothing else. */
  readonly depth: number
}

export function createBackStack(history: HistoryLike): BackStack {
  const layers: { onBack: () => void }[] = []
  // Entries owed to the browser: pushes when above zero, backs when below.
  let owed = 0
  // One of this stack's own backs is on its way, and its `popstate` is to be ignored.
  let landing = false

  /** Pays what is owed, unless a back is still landing: then it waits for `popped`. */
  const settle = () => {
    if (landing) return
    for (; owed > 0; owed--) history.pushState({ serveCoachLayer: layers.length - owed + 1 }, '')
    if (owed < 0) {
      owed++
      landing = true
      history.back()
    }
  }

  return {
    open(onBack) {
      const layer = { onBack }
      layers.push(layer)
      owed++
      settle()
      return () => {
        const i = layers.indexOf(layer)
        // Already gone: the back press that closed it popped it first, and the
        // browser has already moved, so there is no entry left to take back.
        if (i < 0) return
        layers.splice(i, 1)
        owed--
        settle()
      }
    },
    popped() {
      if (landing) {
        landing = false
        settle()
        return
      }
      // A back press with no layer open is a genuine exit, or an entry left
      // over from before a reload; either way it is not ours to handle.
      layers.pop()?.onBack()
    },
    get depth() {
      return layers.length
    },
  }
}
