/**
 * No graded band narrower than the camera's noise on it (Q5).
 *
 * Q4 took the coil off the card because its band was about as wide as its
 * noise: a serve could move from inside to outside it with nothing changed but
 * the take. Nothing checked for that, so it sat graded for weeks. This does, for
 * every row the card scores.
 *
 * The rule: a serve held at the middle of a band reads inside it on 95% of
 * takes, which asks for a half-width of 1.96 noise deviations. The deviation is
 * `CARD_NOISE_SD`, the worst of the real serves on the read the app makes
 * (Summit S3.3), so the rule is judged on the hardest case the bench has.
 *
 * A row that fails it is hedged wherever a serve at its middle could be read
 * (`noiseOutgrowsBand`): shown loosely, half a vote, never the fix. It is
 * graded only far enough out that the camera could not have put a serve at the
 * middle there, one take in forty.
 */
import { FUNDAMENTALS, METRICS } from '../coaching'
import { CARD_NOISE_SD } from '../cardNoise'
import { BAND_NOISE_SD, noiseOutgrowsBand } from '../confidence'
import type { Skeleton } from '../phases'
import { assert, check, heading, note, report } from './harness'
import { BALL_ROWS, summarise, takeToTake, type ServeRow } from '../../../dev/bench/pipelineScore'
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
// @ts-expect-error - node's path, same
import pathUntyped from 'path'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const path = pathUntyped as { join: (...p: string[]) => string }
declare const process: { cwd(): string }
const at = (p: string) => path.join(process.cwd(), p)

/** Two-sided 95%: the half-width a centred serve needs to stay inside. */
const Z95 = 1.96

/** Read off the 3D landmarks, as from the guide's spot. */
const FROM_THE_SIDE = { skel: { derivation: {} } as Skeleton }

/*
 * Arm extension stayed graded short of the rule until the table was measured
 * on the app's own read (S3.3), where it moves 24.4 degrees and is hedged near
 * its middle. What kept it graded on the suite's noise:
 *
 *   Read off curves through the samples it cleared the rule at 50 fps (6.45°,
 *   H20), but the app reads at 30, and there it moves 9.97° on a band that asks
 *   for 8.93: 1.12 of the rule, so a clean arm reads inside on 92% of takes
 *   rather than 95%. The cause is how few samples fall near contact: it runs as
 *   one over the root of the rate and clears at about 36 a second, which a 30 fps
 *   file cannot give. Almost all of it is depth, from the guide's placement.
 *
 *   It stays graded because the alternative is a worse reading, not a better
 *   one. Widening the band would be weakening the rule to pass it, and a line
 *   through depth instead of a curve (H42) cleared it at 7.7° only by trading
 *   accuracy: the mean reading swung 8° across phone angles a player really
 *   stands at, against about 1° today, for a gain that rests on depth error
 *   being independent from frame to frame.
 */

const graded = [...new Set(Object.values(FUNDAMENTALS).flatMap((f) => f.metrics))]

heading('No graded band narrower than its noise (Q5)')

check('a serve at the middle of every graded band reads inside it on 95% of takes', () => {
  const short: string[] = []
  const unmeasured: string[] = []
  for (const id of graded) {
    const sd = CARD_NOISE_SD[id]
    if (sd === undefined) {
      unmeasured.push(id)
      continue
    }
    const [lo, hi] = METRICS[id].ideal
    const need = Z95 * sd
    const half = (hi - lo) / 2
    note(`${id}: half-width ${+half.toFixed(4)} against ${+need.toFixed(4)} (${(need / half).toFixed(2)})`)
    if (half < need) short.push(id)
  }
  note(`no measured noise, so not judged: ${unmeasured.join(', ')}`)
  note(`hedged near the middle: ${short.join(', ')}`)
  for (const id of short) {
    const [lo, hi] = METRICS[id].ideal
    const middle = { value: (lo + hi) / 2, ideal: [lo, hi] as const }
    assert(noiseOutgrowsBand(id, FROM_THE_SIDE, middle), `${id}'s band is narrower than its noise asks for, and it is graded`)
  }
  for (const id of Object.keys(BAND_NOISE_SD)) assert(short.includes(id), `${id} now clears the rule: stop hedging it`)
})

check('every graded reading has a measured noise, the ball’s three since S3.4', () => {
  const unmeasured = graded.filter((id) => CARD_NOISE_SD[id] === undefined)
  assert(unmeasured.length === 0, `graded with no measured noise: ${unmeasured.join(', ')}`)
})

check('the ball’s noise is what the painted ball’s two runs measured, and no less', () => {
  // The two saved runs of the pipeline bench (S3.4): each row's figure is the
  // larger of its error's spread on either run and its take-to-take spread.
  const run = (name: string) => JSON.parse(fs.readFileSync(at(`docs/summit/bench/${name}.json`), 'utf8')) as { rows: ServeRow[] }
  const [a, b] = [run('ball'), run('ball-later')]
  const spreads = [summarise(a.rows).ball!, summarise(b.rows).ball!]
  const takes = takeToTake(a.rows, b.rows)
  for (const id of BALL_ROWS) {
    const errors = spreads.map((s) => s.rows.find((r) => r.id === id)!.sd)
    const take = takes.find((t) => t.id === id)!.app
    const wanted = Math.max(...errors, take)
    note(`${id}: error ${errors.map((e) => e.toPrecision(3)).join(' and ')}, take to take ${take.toPrecision(3)}; the table ${CARD_NOISE_SD[id]}`)
    assert(CARD_NOISE_SD[id] >= wanted * 0.99, `${id}'s noise is under what the bench measured, ${wanted.toPrecision(3)}`)
    assert(CARD_NOISE_SD[id] <= wanted * 1.15, `${id}'s noise is well over what the bench measured, ${wanted.toPrecision(3)}`)
  }
  for (const s of spreads) assert(s.bothFound === s.measured && s.measured >= 30, `the ball was followed on ${s.bothFound} of ${s.measured}`)
})

check('every row the noise table names is still graded', () => {
  // A row that leaves the card (Q4's coil) and keeps its entry here is a
  // figure nothing reads, and a reason to believe a row is graded when it is not.
  for (const id of Object.keys(CARD_NOISE_SD)) assert(graded.includes(id), `${id} has a noise figure and no graded row`)
})

report()
