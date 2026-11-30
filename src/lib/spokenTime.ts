/**
 * A short time, said the way a player would say it (Voice V1.1).
 *
 * "About 0.50 s, give or take 0.04 s" is true and no help: nobody feels a
 * hundredth of a second. "About half a second" against "about a third of a
 * second" is a difference a player can picture. The nearest simple fraction
 * within a tenth of the time; past that, tenths ("about four tenths of a
 * second"); and "just under" or "just over" when neither fits. "About" stays,
 * since every time read off a video is an estimate. The exact figure and its
 * error are in "Everything I measured".
 */

const FRACTIONS: readonly [number, string][] = [
  [1 / 10, 'a tenth of a second'],
  [1 / 8, 'an eighth of a second'],
  [1 / 6, 'a sixth of a second'],
  [1 / 5, 'a fifth of a second'],
  [1 / 4, 'a quarter of a second'],
  [1 / 3, 'a third of a second'],
  [1 / 2, 'half a second'],
  [2 / 3, 'two thirds of a second'],
  [3 / 4, 'three quarters of a second'],
  [1, 'a second'],
]

const TENTHS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/** "about half a second", "about four tenths of a second", "about 1.5 seconds". */
export function secondsSaid(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'no time at all'
  if (seconds >= 1.25) return `about ${Math.round(seconds * 2) / 2} seconds`
  const [at, words] = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - seconds) < Math.abs(a[0] - seconds) ? b : a))
  if (Math.abs(at - seconds) / at <= 0.1) return `about ${words}`
  const tenths = Math.round(seconds * 10)
  if (tenths >= 2 && tenths <= 9 && Math.abs(tenths / 10 - seconds) <= 0.02) return `about ${TENTHS[tenths]} tenths of a second`
  return `${seconds < at ? 'just under' : 'just over'} ${words}`
}
