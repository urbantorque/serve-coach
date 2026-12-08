/**
 * S3.1's question for the mocap bench: how far is a knee read off the picture
 * from the knee the capture measured, by where the phone stood?
 *
 * Knee bend and the trophy were read off MediaPipe's 3D landmarks, and on the
 * pipeline bench those read the loaded knee 41 to 55 degrees straighter than
 * it was, while the same knee off the picture was within 4 (Summit 2d). A
 * picture flattens the leg onto the lens, so the picture's angle is the true
 * one only where the leg bends across the lens: with the phone behind or in
 * front of the server, and for the leg nearer the phone, which nothing hides.
 * This table is what set the gate, `kneeFromPicture`, to those views alone.
 *
 * For each serve and each bearing: the serve filmed by the virtual phone, read
 * by the engine, and at the engine's own trophy the near leg's angle off the
 * picture set against the same leg in the capture and against the mean of both
 * legs (the quantity the band and the published figures are about). The phone
 * here has no MediaPipe in it, so this is the geometry's cost alone; the
 * pipeline bench and `real-probe` are where the model's cost is measured.
 */
import { jointAngle, LM } from '../../lib/analysis/geometry'
import { filmMocap, kneeAnglesAt, swingCompleted, type MocapServe } from '../../lib/analysis/mocapServe'
import { nearLegKnee } from '../../lib/analysis/kneeView'
import type { Frame } from '../../lib/analysis/types'
import { runEngine } from './engine'

export interface KneeViewRow {
  bearing: number
  serves: number
  refused: number
  /** The engine's angle to the court (`court_yaw_deg`), per serve read. */
  yaw: number[]
  /** Which leg the picture read called near, against the leg nearer the lens in the capture. */
  nearRight: number
  /** Picture near leg minus the capture's same leg, degrees of bend. */
  pictureVsLeg: number[]
  /** Picture near leg minus the capture's mean of both legs. */
  pictureVsMean: number[]
  /** The reading as it is read today (both legs off the 3D landmarks) minus the capture's mean. */
  worldVsMean: number[]
}

/** The bearings asked about: every 10 degrees round, from the net (0) by the server's left (90) to the back fence (180) and back. */
export const KNEE_BEARINGS = Array.from({ length: 36 }, (_, i) => i * 10)

const LEAD = 0.5

/** Bend off the 3D landmarks, both legs' mean, ±1 sample: `kneeBend` as `metrics.ts` reads it. */
function worldBend(frames: Frame[], i: number): number {
  const at = (k: number) => frames[Math.max(0, Math.min(frames.length - 1, k))]
  const legs: number[] = []
  for (const k of [i - 1, i, i + 1]) {
    const w = at(k).world
    legs.push((jointAngle(w[LM.leftHip], w[LM.leftKnee], w[LM.leftAnkle]) + jointAngle(w[LM.rightHip], w[LM.rightKnee], w[LM.rightAnkle])) / 2)
  }
  return 180 - legs.reduce((a, b) => a + b, 0) / legs.length
}

export function kneeByBearing(serves: MocapServe[], bearings = KNEE_BEARINGS, fps = 30): KneeViewRow[] {
  const complete = serves.filter(swingCompleted)
  return bearings.map((bearing) => {
    const row: KneeViewRow = { bearing, serves: complete.length, refused: 0, yaw: [], nearRight: 0, pictureVsLeg: [], pictureVsMean: [], worldVsMean: [] }
    for (const serve of complete) {
      const frames = filmMocap(serve, { bearing, fps, lead: LEAD, distance: bearing === 180 ? 6 : 4.5 })
      const result = runEngine(frames, fps)
      if (!result.ok) {
        row.refused++
        continue
      }
      const { skel, resilience } = result.run
      const run = result.run.frames
      const i = skel.keys.trophy
      const truth = kneeAnglesAt(serve, run[i].t - LEAD)
      const read = nearLegKnee(run, i)
      if (read.leg === 'right') row.nearRight++
      const leg = read.leg === 'right' ? truth.right : truth.left
      row.yaw.push(resilience.spatial.court_yaw_deg)
      row.pictureVsLeg.push(180 - read.angle - (180 - leg))
      row.pictureVsMean.push(180 - read.angle - (180 - (truth.left + truth.right) / 2))
      row.worldVsMean.push(worldBend(run, i) - (180 - (truth.left + truth.right) / 2))
    }
    return row
  })
}

const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b)
const q = (xs: number[], p: number) => (xs.length ? sorted(xs)[Math.min(xs.length - 1, Math.floor(p * xs.length))] : NaN)
const abs = (xs: number[]) => xs.map(Math.abs)
const f = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '-').padStart(6)

/**
 * The same errors filed by what the app can know, the engine's own angle to
 * the court in bands of `width` degrees, since a gate can only be set on that.
 */
export function formatKneeByYaw(rows: KneeViewRow[], width = 10): string {
  const bins = new Map<number, { leg: number[]; mean: number[]; world: number[] }>()
  for (const r of rows)
    r.yaw.forEach((y, i) => {
      const b = Math.min(80, Math.floor(y / width) * width)
      const bin = bins.get(b) ?? { leg: [], mean: [], world: [] }
      bin.leg.push(r.pictureVsLeg[i])
      bin.mean.push(r.pictureVsMean[i])
      bin.world.push(r.worldVsMean[i])
      bins.set(b, bin)
    })
  const out = ['engine yaw   serves   picture vs leg |med|  p90  max     vs mean |med|  p90  max']
  for (const b of [...bins.keys()].sort((x, y) => x - y)) {
    const v = bins.get(b)!
    out.push(
      `${String(b).padStart(3)}-${String(b + width).padEnd(3)}°   ${String(v.leg.length).padStart(5)}       ` +
        `${f(q(abs(v.leg), 0.5))} ${f(q(abs(v.leg), 0.9))} ${f(Math.max(...abs(v.leg)))}        ${f(q(abs(v.mean), 0.5))} ${f(q(abs(v.mean), 0.9))} ${f(Math.max(...abs(v.mean)))}`,
    )
  }
  return out.join('\n')
}

export function formatKneeView(rows: KneeViewRow[]): string {
  const out = ['bearing  read  yaw(median)  near=right   picture vs leg: bias  |med|  p90     vs mean: bias  |med|  p90     3D today vs mean: bias |med|']
  for (const r of rows) {
    const n = r.pictureVsLeg.length
    out.push(
      `${String(r.bearing).padStart(5)}°  ${String(n).padStart(4)}  ${f(q(r.yaw, 0.5))}       ${String(r.nearRight).padStart(3)}/${n}     ` +
        `${f(q(r.pictureVsLeg, 0.5))} ${f(q(abs(r.pictureVsLeg), 0.5))} ${f(q(abs(r.pictureVsLeg), 0.9))}        ` +
        `${f(q(r.pictureVsMean, 0.5))} ${f(q(abs(r.pictureVsMean), 0.5))} ${f(q(abs(r.pictureVsMean), 0.9))}          ` +
        `${f(q(r.worldVsMean, 0.5))} ${f(q(abs(r.worldVsMean), 0.5))}`,
    )
  }
  return out.join('\n')
}
