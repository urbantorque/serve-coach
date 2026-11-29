/**
 * No clock decides which model reads a serve.
 *
 * The swing refinement (RTMPose's second read of the toss-to-contact window)
 * used to be abandoned past six seconds of wall clock, or when its first three
 * frames projected past them. So which model read a serve depended on how busy
 * the device was at that moment: the landing's licensed clip read 84 with its
 * drop seen when the pass finished and 83 with no drop when it was abandoned,
 * five times in five on a loaded machine (`scripts/read-repeat.mjs`). A
 * player's serves are compared with each other, so they are read by the same
 * model every time. This holds that a pass on a slow, busy device still reads
 * the whole window, and still stops whole for a cancel or a seek that fails.
 */
import { refineSwing } from '../extract'
import { Cancelled } from '../errors'
import { buildServe } from '../../analysis/syntheticServe'
import { assert, check, heading, note, report } from '../../analysis/__tests__/harness'

/** Enough of a `<video>` for `seekTo`: assigning `currentTime` fires `seeked`. */
function fakeVideo(land = true) {
  const listeners = new Map<string, (() => void)[]>()
  let at = 0
  return {
    duration: 10,
    videoWidth: 640,
    videoHeight: 480,
    get currentTime() {
      return at
    },
    set currentTime(t: number) {
      // A seek that doesn't land stays where it was.
      if (land) at = t
      queueMicrotask(() => {
        for (const fn of listeners.get('seeked') ?? []) fn()
      })
    },
    addEventListener(name: string, fn: () => void) {
      listeners.set(name, [...(listeners.get(name) ?? []), fn])
    },
    removeEventListener(name: string, fn: () => void) {
      listeners.set(name, (listeners.get(name) ?? []).filter((f) => f !== fn))
    },
  } as unknown as HTMLVideoElement
}

/** A second model that answers with nothing confident: the read is counted, not the joints. */
const read = async () => ({ points: Array.from({ length: 17 }, () => ({ x: 0, y: 0 })), scores: new Array(17).fill(0) })

const frames = buildServe({}, 30)
const from = 10
const to = Math.min(frames.length - 1, from + 39)

heading('No clock decides which model reads a serve')

await check('a slow, busy device still reads the whole window', async () => {
  // The page's clock jumps two seconds a call: three frames in, the old
  // projection said a 40-frame pass would take eighty and gave up.
  const real = performance.now.bind(performance)
  let fake = 0
  ;(performance as { now: () => number }).now = () => (fake += 2000)
  try {
    const pass = await refineSwing(fakeVideo(), frames, from, to, read)
    note(`${pass.refined} of ${to - from + 1} frames refined; the pass read the clock ${fake / 2000} times`)
    assert(pass.refined === to - from + 1, `the pass stopped at ${pass.refined}`)
  } finally {
    ;(performance as { now: () => number }).now = real
  }
})

await check('it still stops whole for a cancel, or a seek that doesn’t land', async () => {
  const controller = new AbortController()
  controller.abort()
  let cancelled = false
  try {
    await refineSwing(fakeVideo(), frames, from, to, read, { signal: controller.signal })
  } catch (e) {
    cancelled = e instanceof Cancelled
  }
  assert(cancelled, 'a cancelled pass carried on')
  const stuck = await refineSwing(fakeVideo(false), frames, from, to, read)
  assert(stuck.refined === 0 && stuck.frames === frames, 'a pass whose seek didn’t land handed back part-refined frames')
})

report()
