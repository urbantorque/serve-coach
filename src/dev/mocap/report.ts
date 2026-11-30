/**
 * The mocap bench: real serves, filmed from where players stand their phones,
 * read by the engine, set against what the capture says happened.
 *
 * Pure — `scripts/bench-mocap.mjs` does the file reading and prints what this
 * returns. Run with `npm run bench:mocap` after `npm run setup:bench`.
 *
 * Three questions per phone position and frame rate:
 * 1. Timing: each keyframe against the same definition read in 3D at 180 Hz
 *    (what the phone costs), and against the event that definition stands in
 *    for (what the definition costs).
 * 2. Camera: the angle the engine thinks it was filmed from, and the view it
 *    files the clip under.
 * 3. Verdict: which faults are named on serves a real player hit, and how
 *    often. The serves are one player's; the readings are evidence about the
 *    engine, not a judgement of the player.
 *
 * And one reading against the capture, arm extension, which is the only card
 * row with the same quantity to set it against in 3D.
 */
import { ARM_EXTENSION_WINDOW, loadBottom } from '../../lib/analysis/metrics'
import {
  filmMocap,
  mocapTruth,
  straightestInCapture,
  swingCompleted,
  type MocapServe,
  type VirtualPhone,
} from '../../lib/analysis/mocapServe'
import { runEngine } from './engine'
import { overallOf } from '../../lib/analysis/coaching'
import { statusOf } from '../../lib/analysis/geometry'

export interface Placement {
  name: string
  phone: Partial<VirtualPhone>
}

/** Where players actually put a phone, by `VirtualPhone.bearing`. */
export const PLACEMENTS: Placement[] = [
  { name: 'guide (left, on the baseline)', phone: { bearing: 90 } },
  { name: 'right, on the baseline', phone: { bearing: 270 } },
  { name: 'back fence', phone: { bearing: 180, distance: 6 } },
  { name: 'rear oblique left', phone: { bearing: 135 } },
  { name: 'rear oblique right', phone: { bearing: 225 } },
]

export const RATES = [30, 60, 120]

export interface BenchRow {
  placement: string
  fps: number
  serves: number
  refused: number
  /** Engine minus truth, ms: `phone` against the engine's own definition in 3D, `event` against the event. */
  timing: Record<string, { phone: number[]; event?: number[] }>
  /** The camera's angle to the court (`Spatial.court_yaw_deg`) — what the view is filed on. */
  yaw: number[]
  views: Record<string, number>
  flaws: Record<string, number>
  primary: Record<string, number>
  metrics: Record<string, number[]>
  /** Arm extension minus the straightest the capture has within the same reach of contact, degrees. */
  armError: number[]
  /** Each read serve's overall score: what a lab serve scores on the app's own scale (Voice V0.4). */
  overall: number[]
}

export function benchMocap(serves: MocapServe[], placements = PLACEMENTS, rates = RATES): BenchRow[] {
  const rows: BenchRow[] = []
  const complete = serves.filter(swingCompleted)
  for (const placement of placements) {
    for (const fps of rates) {
      const row: BenchRow = {
        placement: placement.name,
        fps,
        serves: complete.length,
        refused: 0,
        timing: {
          contact: { phone: [], event: [] },
          // The toss's definition and its event are the same instant since D7.3 —
          // the tossing hand at its highest — so it has one column.
          toss: { phone: [] },
          trophy: { phone: [] },
          // The hips' lowest, which times the load ratio, against the same knee trough.
          load: { phone: [] },
          drop: { phone: [], event: [] },
        },
        yaw: [],
        views: {},
        flaws: {},
        primary: {},
        metrics: {},
        armError: [],
        overall: [],
      }
      for (const serve of complete) {
        const phone = { ...placement.phone, fps }
        const frames = filmMocap(serve, phone)
        const lead = phone.lead ?? 0.5
        const result = runEngine(frames, fps)
        if (!result.ok) {
          row.refused++
          continue
        }
        const { skel, quality, resilience, fundamentals, diagnosis, verdict } = result.run
        const truth = mocapTruth(serve)
        const at = (k: 'toss' | 'trophy') => result.run.frames[skel.keys[k]].t - lead
        const ms = (a: number, b: number) => (a - b) * 1000
        row.timing.contact.phone.push(ms(skel.times.contact - lead, truth.wristTop))
        row.timing.contact.event!.push(ms(skel.times.contact - lead, truth.racketTop))
        row.timing.toss.phone.push(ms(at('toss'), truth.tossTop))
        row.timing.trophy.phone.push(ms(at('trophy'), truth.kneeBottom))
        row.timing.load.phone.push(ms(loadBottom(result.run.frames, skel) - lead, truth.kneeBottom))
        row.timing.drop.phone.push(ms(skel.times.drop - lead, truth.dropPosture))
        row.timing.drop.event!.push(ms(skel.times.drop - lead, truth.racketBottom))
        row.yaw.push(resilience.spatial.court_yaw_deg)
        row.views[quality.view] = (row.views[quality.view] ?? 0) + 1
        for (const f of diagnosis.flaws) if (f.detected) row.flaws[f.flaw] = (row.flaws[f.flaw] ?? 0) + 1
        const primary = verdict.primary_flaw?.flaw ?? (verdict.status === 'rejected' ? `refused: ${verdict.reason}` : 'none')
        row.primary[primary] = (row.primary[primary] ?? 0) + 1
        for (const f of fundamentals) for (const m of f.metrics) (row.metrics[m.id] ??= []).push(m.value)
        row.overall.push(overallOf(fundamentals))
        const arm = row.metrics.armExtension?.at(-1)
        if (arm !== undefined) row.armError.push(arm - straightestInCapture(serve, truth.wristTop, ARM_EXTENSION_WINDOW))
      }
      rows.push(row)
    }
  }
  return rows
}

const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b)
const median = (xs: number[]) => (xs.length ? sorted(xs)[Math.floor(xs.length / 2)] : NaN)
const meanOf = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)
const rms = (xs: number[]) => Math.sqrt(meanOf(xs.map((x) => x * x)))

function summary(xs: number[]): string {
  if (!xs.length) return '—'
  const s = sorted(xs)
  return `${meanOf(xs).toFixed(0).padStart(4)} ±${rms(xs).toFixed(0).padStart(3)} rms  [${s[0].toFixed(0)}, ${s[s.length - 1].toFixed(0)}]`
}

const counts = (r: Record<string, number>) =>
  Object.entries(r)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k} ${v}`)
    .join(', ') || '—'

/** The rows as plain text, one block per placement and rate. */
export function formatBench(rows: BenchRow[]): string {
  const out: string[] = []
  for (const r of rows) {
    out.push(`\n${r.placement} · ${r.fps} fps · ${r.serves} serves, ${r.refused} refused`)
    out.push('  timing, engine minus truth (ms)       vs its own definition in 3D        vs the event it stands for')
    for (const [k, t] of Object.entries(r.timing)) {
      out.push(`    ${k.padEnd(8)} ${summary(t.phone).padEnd(34)} ${t.event ? summary(t.event) : ''}`)
    }
    out.push(`  camera: ${median(r.yaw).toFixed(0)}° to the court (median, range ${sorted(r.yaw)[0] ?? '—'}–${sorted(r.yaw).at(-1) ?? '—'}), filed as ${counts(r.views)}`)
    out.push(`  faults named: ${counts(r.flaws)}`)
    out.push(`  told to fix first: ${counts(r.primary)}`)
    const metrics = Object.entries(r.metrics)
      .map(([id, v]) => `${id} ${median(v).toFixed(2)}`)
      .join(' · ')
    out.push(`  medians: ${metrics}`)
    if (r.overall.length) {
      const bands = counts(Object.fromEntries(['great', 'good', 'fair', 'work'].map((b) => [b, r.overall.filter((o) => statusOf(o) === b).length]).filter(([, n]) => n)))
      out.push(`  overall score: median ${median(r.overall)}, range [${sorted(r.overall)[0]}, ${sorted(r.overall).at(-1)}], bands: ${bands}`)
    }
    const arm = r.armError.map(Math.abs)
    if (arm.length) out.push(`  arm extension against the capture: median ${median(arm).toFixed(1)}°, worst ${Math.max(...arm).toFixed(1)}°`)
  }
  // Serve by serve, so only where both rates read the same serves.
  for (const low of rows.filter((r) => r.fps === 30)) {
    const high = rows.find((r) => r.placement === low.placement && r.fps === 60)
    const a = low.metrics.armExtension
    const b = high?.metrics.armExtension
    if (!a || !b || a.length !== b.length) continue
    const gaps = a.map((v, i) => Math.abs(v - b[i]))
    out.push(`\n${low.placement}: arm extension, 30 against 60 fps: median ${median(gaps).toFixed(1)}°, worst ${Math.max(...gaps).toFixed(1)}°`)
  }
  return out.join('\n')
}
