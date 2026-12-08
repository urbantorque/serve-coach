/**
 * The back gesture's bookkeeping, against a fake history.
 *
 * What has to stay true is one equation: the browser's history depth above the
 * page equals the number of open layers. If it drifts up, the player presses
 * back and nothing happens; if it drifts down, back leaves the app with a sheet
 * still open — the defect this module exists to fix.
 *
 * The first fake pops at once. The second lands a back later, aimed when it
 * was called, as Chrome does: the court path's close-and-open in one tap drifted
 * down on it, and the walk on a fake camera left the app (S5.2).
 */
import { createBackStack, type HistoryLike } from '../backStack'
import { assert, check, heading, report } from '../analysis/__tests__/harness'

/** A history that pops synchronously and reports each pop back to the stack. */
function fakeHistory() {
  let depth = 0
  let onPop = () => {}
  const history: HistoryLike = {
    pushState() {
      depth++
    },
    back() {
      if (depth === 0) return
      depth--
      onPop()
    },
  }
  return {
    history,
    get depth() {
      return depth
    },
    listen(fn: () => void) {
      onPop = fn
    },
    /** The player presses back. */
    press() {
      history.back()
    },
  }
}

function setup() {
  const h = fakeHistory()
  const stack = createBackStack(h.history)
  h.listen(() => stack.popped())
  return { h, stack }
}

heading('The back gesture closes the top layer, not the app')

check('back closes an open sheet and leaves the screen under it', () => {
  const { h, stack } = setup()
  const closed: string[] = []
  stack.open(() => closed.push('screen'))
  stack.open(() => closed.push('sheet'))
  h.press()
  assert(closed.join() === 'sheet', `closed ${closed.join()}`)
  assert(stack.depth === 1 && h.depth === 1, `stack ${stack.depth}, history ${h.depth}`)
})

check('a layer closed by its own button takes its history entry with it', () => {
  const { h, stack } = setup()
  let ran = false
  const close = stack.open(() => (ran = true))
  close()
  assert(!ran, 'closing from the app must not run the back handler')
  assert(stack.depth === 0 && h.depth === 0, `stack ${stack.depth}, history ${h.depth}`)
})

check('closing a layer twice is harmless', () => {
  const { h, stack } = setup()
  const close = stack.open(() => {})
  h.press()
  close()
  assert(h.depth === 0 && stack.depth === 0, `stack ${stack.depth}, history ${h.depth}`)
})

check('going home under an open sheet keeps the two counts equal', () => {
  const { h, stack } = setup()
  const closed: string[] = []
  const closeScreen = stack.open(() => closed.push('screen'))
  stack.open(() => closed.push('sheet'))
  closeScreen()
  assert(stack.depth === 1 && h.depth === 1, `stack ${stack.depth}, history ${h.depth}`)
  h.press()
  assert(closed.join() === 'sheet', `the remaining layer should close on back, closed ${closed.join()}`)
  assert(h.depth === 0, `history left at ${h.depth}`)
})

check('a back press with nothing open is left to the browser', () => {
  const { stack } = setup()
  stack.popped()
  assert(stack.depth === 0, 'an unowned pop must not throw or go negative')
})

heading('A back that lands later, as Chrome’s does (S5.2)')

/**
 * A history whose `back()` lands later, as a browser's does, aimed when it is
 * called: one entry back from where the page was then. A push in between
 * lands on top and is stepped over. `left` counts any step back past the
 * app's own first entry, which on a phone is the page before the app.
 */
function laterHistory() {
  let at = 0
  let entries = 1
  let left = 0
  const queued: number[] = []
  let onPop = () => {}
  const history: HistoryLike = {
    pushState() {
      entries = at + 2
      at++
    },
    back() {
      queued.push(at - 1)
    },
  }
  return {
    history,
    listen(fn: () => void) {
      onPop = fn
    },
    /** Lets every queued back land, each with its `popstate`. */
    land() {
      while (queued.length) {
        const to = queued.shift()!
        if (to < 0) {
          left++
          continue
        }
        if (to === at) continue
        at = to
        onPop()
      }
    },
    /** The player presses back. */
    press() {
      history.back()
      this.land()
    },
    get depth() {
      return at
    },
    get entries() {
      return entries
    },
    get left() {
      return left
    },
  }
}

function later() {
  const h = laterHistory()
  const stack = createBackStack(h.history)
  h.listen(() => stack.popped())
  return { h, stack }
}

check('a screen closing as a sheet opens over Home, in one tap, leaves the sheet its entry', () => {
  const { h, stack } = later()
  // The court screen, then "Film another serve": home, and the camera over it.
  const closeScreen = stack.open(() => {})
  h.land()
  closeScreen()
  const closeSheet = stack.open(() => {})
  h.land()
  assert(stack.depth === 1 && h.depth === 1, `stack ${stack.depth}, history ${h.depth}`)
  // The serve stops the recording: the sheet closes and the read opens a moment later.
  closeSheet()
  stack.open(() => {})
  h.land()
  assert(stack.depth === 1 && h.depth === 1, `stack ${stack.depth}, history ${h.depth}`)
  assert(h.left === 0, `stepped back out of the app ${h.left} times`)
})

check('the second serve of a set never takes the page out of the app', () => {
  const { h, stack } = later()
  const closed: string[] = []
  // Three rounds of glance, camera, read, each close and open in one tick, as the app does them.
  let closeGlance = stack.open(() => closed.push('glance'))
  h.land()
  for (let round = 0; round < 3; round++) {
    closeGlance()
    const closeSheet = stack.open(() => closed.push('sheet'))
    h.land()
    closeSheet()
    closeGlance = stack.open(() => closed.push('glance'))
    h.land()
    assert(stack.depth === 1 && h.depth === 1, `round ${round + 1}: stack ${stack.depth}, history ${h.depth}`)
  }
  assert(h.left === 0, `stepped back out of the app ${h.left} times`)
  // And the back gesture still closes what is on top, then leaves the app only from home.
  h.press()
  assert(closed.join() === 'glance' && h.depth === 0 && h.left === 0, `closed ${closed.join()}, history ${h.depth}, left ${h.left}`)
})

check('two layers closed in one tick take two entries, one at a time', () => {
  const { h, stack } = later()
  const a = stack.open(() => {})
  const b = stack.open(() => {})
  h.land()
  assert(h.depth === 2, `history ${h.depth} after two opens`)
  b()
  a()
  h.land()
  assert(stack.depth === 0 && h.depth === 0 && h.left === 0, `stack ${stack.depth}, history ${h.depth}, left ${h.left}`)
})

check('a layer closed before its entry was pushed costs the browser nothing', () => {
  const { h, stack } = later()
  const a = stack.open(() => {})
  h.land()
  a()
  // Opened and closed while the back is still landing: its push never needs to happen.
  const b = stack.open(() => {})
  b()
  h.land()
  assert(stack.depth === 0 && h.depth === 0 && h.entries === 2, `stack ${stack.depth}, history ${h.depth}, ${h.entries} entries`)
})

report()
