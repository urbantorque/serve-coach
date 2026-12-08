/**
 * Real serves, filmed by a phone that was never there.
 *
 * `syntheticServe.ts` builds a serve from dials, which proves the engine agrees
 * with the rig and nothing more: the rig's clean serve was posed to sit inside
 * the same bands it is then scored against. This module takes joint paths from
 * marker motion capture of real serves instead — the Bath set, see
 * `src/dev/mocap/bath.ts` — and turns them into exactly what the engine reads
 * off a video: MediaPipe-shaped image and world landmarks, sampled at a phone's
 * frame rate, seen through a pinhole camera standing where a player would prop
 * their phone.
 *
 * What it can prove: whether the engine's keyframe rules, measurements and
 * camera assumptions hold on motion a real body made, against truth taken from
 * the same joints in 3D at 180 Hz. What it cannot: anything about the pose
 * model, which is skipped entirely. Landmarks here are where the joints were,
 * plus whatever noise a test dials in, so a reading that is wrong here is
 * wrong for a reason that has nothing to do with MediaPipe.
 *
 * Court frame throughout: metres, +x towards the net, +y the server's left
 * when facing the net, +z up, z = 0 the floor.
 */
import { readingPlan } from '../pose/rate'
import { LM } from './geometry'
import { guardPose } from './wristGuard'
import { withTrackerNoise, type TrackerFit } from './trackerNoise'
import type { Frame, Landmark } from './types'

/** The points a converted serve carries, in storage order. */
export const MOCAP_POINTS = [
  'nose',
  'leftEar',
  'rightEar',
  'leftShoulder',
  'rightShoulder',
  'leftElbow',
  'rightElbow',
  'leftWrist',
  'rightWrist',
  'leftIndex',
  'rightIndex',
  'leftPinky',
  'rightPinky',
  'leftHip',
  'rightHip',
  'leftKnee',
  'rightKnee',
  'leftAnkle',
  'rightAnkle',
  'leftHeel',
  'rightHeel',
  'leftToe',
  'rightToe',
  /** The centre of the racket head's three markers — swaps between them cannot move it. */
  'racket',
] as const

export type MocapPoint = (typeof MOCAP_POINTS)[number]

export interface MocapServe {
  id: string
  /** Capture rate, Hz. */
  rate: number
  count: number
  /** `count × MOCAP_POINTS.length × 3`, court frame, metres. */
  xyz: Float32Array
  hand: 'left' | 'right'
  outcome?: 'in' | 'out' | 'net'
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

const INDEX = Object.fromEntries(MOCAP_POINTS.map((p, i) => [p, i])) as Record<MocapPoint, number>

/** One point at one capture frame. */
export function pointAt(serve: MocapServe, point: MocapPoint, frame: number): Vec3 {
  const o = (frame * MOCAP_POINTS.length + INDEX[point]) * 3
  return { x: serve.xyz[o], y: serve.xyz[o + 1], z: serve.xyz[o + 2] }
}

/**
 * One point at any time, by Catmull-Rom between capture frames.
 *
 * Cubic rather than linear because a phone sample lands between two 5.6 ms
 * captures, and the racket hand moves up to 5 cm in that gap: a straight line
 * cuts the corner of every arc, and the corner is the peak the engine reads.
 */
export function pointAtTime(serve: MocapServe, point: MocapPoint, t: number): Vec3 {
  const f = Math.min(Math.max(t * serve.rate, 0), serve.count - 1)
  const i = Math.min(Math.floor(f), serve.count - 2)
  const u = f - i
  const p0 = pointAt(serve, point, Math.max(0, i - 1))
  const p1 = pointAt(serve, point, i)
  const p2 = pointAt(serve, point, i + 1)
  const p3 = pointAt(serve, point, Math.min(serve.count - 1, i + 2))
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u)
  return { x: cr(p0.x, p1.x, p2.x, p3.x), y: cr(p0.y, p1.y, p2.y, p3.y), z: cr(p0.z, p1.z, p2.z, p3.z) }
}

export const durationOf = (serve: MocapServe) => (serve.count - 1) / serve.rate

/* ---------------------------------------------------------------- storage */

/**
 * A serve packed for a JSON fixture: millimetres as little-endian int16, base64.
 *
 * Int16 millimetres reach ±32 m, far past any court, and keep a position to a
 * millimetre — well inside the marker system's own accuracy.
 */
export interface PackedMocapServe {
  id: string
  rate: number
  count: number
  hand: 'left' | 'right'
  outcome?: 'in' | 'out' | 'net'
  points: readonly string[]
  mm: string
}

export function packMocap(serve: MocapServe, toBase64: (bytes: Uint8Array) => string): PackedMocapServe {
  const ints = new Int16Array(serve.xyz.length)
  for (let i = 0; i < ints.length; i++) ints[i] = Math.round(serve.xyz[i] * 1000)
  return {
    id: serve.id,
    rate: serve.rate,
    count: serve.count,
    hand: serve.hand,
    ...(serve.outcome ? { outcome: serve.outcome } : {}),
    points: MOCAP_POINTS,
    mm: toBase64(new Uint8Array(ints.buffer)),
  }
}

export function unpackMocap(packed: PackedMocapServe, fromBase64: (text: string) => Uint8Array): MocapServe {
  if (packed.points.join() !== MOCAP_POINTS.join()) throw new Error(`${packed.id}: stored with a different point list`)
  const bytes = fromBase64(packed.mm)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const xyz = new Float32Array(bytes.byteLength / 2)
  for (let i = 0; i < xyz.length; i++) xyz[i] = view.getInt16(i * 2, true) / 1000
  if (xyz.length !== packed.count * MOCAP_POINTS.length * 3) throw new Error(`${packed.id}: wrong number of values`)
  return { id: packed.id, rate: packed.rate, count: packed.count, hand: packed.hand, outcome: packed.outcome, xyz }
}

/* ----------------------------------------------------------------- camera */

/**
 * Where the phone stands, in court terms.
 *
 * `bearing` is the direction from the server to the phone, in degrees measured
 * round from the net: 0 is a phone at the net looking back, 90 the server's
 * left along the baseline — where `FilmingGuide.tsx` draws it — 180 the back
 * fence, 270 the server's right. The phone is level and aimed at the point
 * above the server's feet at its own height, as a phone propped on a bag is.
 */
export interface VirtualPhone {
  bearing: number
  /** Metres from the server's feet at the first frame. */
  distance: number
  /** Lens height, metres. */
  height: number
  /** Vertical field of view, degrees. A phone's main lens held upright is about 65. */
  fov: number
  /** Frame width over height. Upright 9:16 by default. */
  aspect: number
  fps: number
  /** Seconds of standing at the first captured pose before the motion — see `filmMocap`. */
  lead: number
  /**
   * Metres towards the net the phone looks past the server's feet: 0 aims at
   * them, as the guide does; the speed placement looks a metre and a half
   * past, so the struck ball has the far half of the picture (Summit S4.7).
   */
  aim: number
  /**
   * Landmark jitter, as a fraction of frame height, with the same shape as
   * `syntheticServe`'s `noise`, `depthNoise` and `depthBias` — so an ensemble
   * written against the rig runs unchanged on real motion.
   */
  noise: number
  depthNoise: number
  depthBias: number
  seed: number
}

export const GUIDE_PHONE: VirtualPhone = {
  bearing: 90,
  distance: 4.5,
  height: 1.0,
  fov: 65,
  aspect: 9 / 16,
  fps: 30,
  lead: 0.5,
  aim: 0,
  noise: 0,
  depthNoise: 1,
  depthBias: 0,
  seed: 20251014,
}

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z })
const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k })
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x })
const unit = (a: Vec3): Vec3 => scale(a, 1 / Math.max(1e-9, Math.hypot(a.x, a.y, a.z)))
const mid = (a: Vec3, b: Vec3): Vec3 => scale(add(a, b), 0.5)

/** Every MediaPipe landmark, from the stored points, at one instant. */
function bodyAt(serve: MocapServe, t: number): Vec3[] {
  const p = (name: MocapPoint) => pointAtTime(serve, name, t)
  const out: Vec3[] = new Array(33)
  const nose = p('nose')
  const lEar = p('leftEar')
  const rEar = p('rightEar')
  // Eyes and mouth, which the engine never measures, from the nose and ears:
  // a face is a nose in front of the line between the ears.
  const earMid = mid(lEar, rEar)
  const across = sub(lEar, rEar)
  const eyeBase = add(earMid, scale(sub(nose, earMid), 0.85))
  out[LM.nose] = nose
  out[1] = add(eyeBase, scale(across, 0.12))
  out[2] = add(eyeBase, scale(across, 0.2))
  out[3] = add(eyeBase, scale(across, 0.28))
  out[4] = sub(eyeBase, scale(across, 0.12))
  out[5] = sub(eyeBase, scale(across, 0.2))
  out[6] = sub(eyeBase, scale(across, 0.28))
  out[7] = lEar
  out[8] = rEar
  out[9] = add(nose, { x: 0, y: 0, z: -0.04 })
  out[10] = add(nose, { x: 0, y: 0, z: -0.04 })
  for (const [name, index] of [
    ['leftShoulder', LM.leftShoulder],
    ['rightShoulder', LM.rightShoulder],
    ['leftElbow', LM.leftElbow],
    ['rightElbow', LM.rightElbow],
    ['leftWrist', LM.leftWrist],
    ['rightWrist', LM.rightWrist],
    ['leftPinky', LM.leftPinky],
    ['rightPinky', LM.rightPinky],
    ['leftIndex', LM.leftIndex],
    ['rightIndex', LM.rightIndex],
    ['leftHip', LM.leftHip],
    ['rightHip', LM.rightHip],
    ['leftKnee', LM.leftKnee],
    ['rightKnee', LM.rightKnee],
    ['leftAnkle', LM.leftAnkle],
    ['rightAnkle', LM.rightAnkle],
    ['leftHeel', LM.leftHeel],
    ['rightHeel', LM.rightHeel],
    ['leftToe', LM.leftToe],
    ['rightToe', LM.rightToe],
  ] as const) {
    out[index] = p(name)
  }
  // Thumbs: beside the index knuckle, back towards the wrist — the motion
  // capture has no thumb marker, and nothing reads the thumb on its own.
  for (const side of ['left', 'right'] as const) {
    const wrist = out[side === 'left' ? LM.leftWrist : LM.rightWrist]
    const index = out[side === 'left' ? LM.leftIndex : LM.rightIndex]
    const pinky = out[side === 'left' ? LM.leftPinky : LM.rightPinky]
    out[side === 'left' ? LM.leftThumb : LM.rightThumb] = add(
      add(wrist, scale(sub(index, wrist), 0.55)),
      scale(sub(index, pinky), 0.6),
    )
  }
  return out
}

/** The server's feet at the first frame — where the phone is aimed. */
function feetAtStart(serve: MocapServe): Vec3 {
  const a = mid(pointAt(serve, 'leftAnkle', 0), pointAt(serve, 'rightAnkle', 0))
  return { x: a.x, y: a.y, z: 0 }
}

/**
 * The serve as a phone would have recorded it, landmarks and all.
 *
 * Image landmarks follow `pose/extract.ts`: x in units of frame height (aspect
 * already applied), y down from the top, visibility 1. World landmarks follow
 * MediaPipe: metres, origin at the hip centre, axes turned with the camera so
 * +x runs right across the picture, +y down and +z away from the lens.
 *
 * `lead` seconds of the first captured pose come first. The capture starts
 * with the racket already moving towards the toss, and the engine reads the
 * player's size and the camera's angle off the stance before the motion; a
 * clip filmed as `FilmingGuide.tsx` asks starts a second before the toss, so a
 * short stand at the first pose is what a phone would have caught.
 */
/** The phone's lens and axes in the court frame, aimed at the server's feet. */
function lensOf(serve: MocapServe, cam: VirtualPhone) {
  const feet = feetAtStart(serve)
  const target = { ...feet, x: feet.x + cam.aim }
  const b = (cam.bearing * Math.PI) / 180
  // Bearing 0 is towards the net (+x) and 90 the server's left (+y).
  const toPhone = { x: Math.cos(b), y: Math.sin(b), z: 0 }
  const eye = { x: target.x + toPhone.x * cam.distance, y: target.y + toPhone.y * cam.distance, z: cam.height }
  // Camera axes in the court frame: forward into the scene, right across the
  // picture, down the picture.
  const forward = unit({ x: -toPhone.x, y: -toPhone.y, z: 0 })
  const up = { x: 0, y: 0, z: 1 }
  const right = unit(cross(forward, up))
  const down = scale(up, -1)
  const focal = 0.5 / Math.tan(((cam.fov / 2) * Math.PI) / 180)
  return { eye, forward, right, down, focal }
}

/**
 * Where a point in the court frame lands in the picture `filmMocap` makes with
 * this phone: x and y as its image landmarks are, and how many frame heights a
 * metre spans there, for drawing what the capture did not mark at its true
 * size (the pipeline bench's ball, Summit S3.4).
 */
export function phoneProjection(serve: MocapServe, phone: Partial<VirtualPhone> = {}): (p: Vec3) => { x: number; y: number; perMetre: number } {
  const cam = { ...GUIDE_PHONE, ...phone }
  const { eye, forward, right, down, focal } = lensOf(serve, cam)
  return (p) => {
    const rel = sub(p, eye)
    const depth = Math.max(0.05, dot(rel, forward))
    return { x: cam.aspect / 2 + (focal * dot(rel, right)) / depth, y: 0.5 + (focal * dot(rel, down)) / depth, perMetre: focal / depth }
  }
}

export function filmMocap(serve: MocapServe, phone: Partial<VirtualPhone> = {}): Frame[] {
  const cam = { ...GUIDE_PHONE, ...phone }
  const rand = seeded(cam.seed)
  const jitter = () => (cam.noise ? ((rand() + rand()) / 2 - 0.5) * 2 * cam.noise : 0)
  const { eye, forward, right, down, focal } = lensOf(serve, cam)

  const duration = durationOf(serve)
  const total = cam.lead + duration
  const count = Math.floor(total * cam.fps) + 1
  const frames: Frame[] = []

  for (let i = 0; i < count; i++) {
    const t = i / cam.fps
    const body = bodyAt(serve, Math.max(0, t - cam.lead))
    const frameDepthBias = cam.depthBias ? ((rand() + rand()) / 2 - 0.5) * 2 * cam.depthBias : 0

    const image: Landmark[] = body.map((p) => {
      const rel = sub(p, eye)
      const depth = Math.max(0.05, dot(rel, forward))
      return {
        x: cam.aspect / 2 + (focal * dot(rel, right)) / depth + jitter(),
        y: 0.5 + (focal * dot(rel, down)) / depth + jitter(),
        z: 0,
        visibility: 1,
      }
    })

    const hips = mid(body[LM.leftHip], body[LM.rightHip])
    // Metres per frame-height unit at the player, so world jitter matches the
    // image jitter in size, as the rig's does.
    const toMetres = dot(sub(hips, eye), forward) / focal
    const world: Landmark[] = body.map((p) => {
      const rel = sub(p, hips)
      return {
        x: dot(rel, right) + jitter() * toMetres,
        y: dot(rel, down) + jitter() * toMetres,
        z: dot(rel, forward) + (jitter() * cam.depthNoise + frameDepthBias) * toMetres,
        visibility: 1,
      }
    })
    // MediaPipe's image z is depth relative to the hips in roughly x's units.
    for (let k = 0; k < image.length; k++) image[k].z = world[k].z / Math.max(1e-6, toMetres)

    // The racket as the capture marked it, for drawing a real serve holding one.
    // Nothing in the engine reads this: a clip's frame has none.
    const onPicture = (p: Vec3) => {
      const rel = sub(p, eye)
      const depth = Math.max(0.05, dot(rel, forward))
      return { x: cam.aspect / 2 + (focal * dot(rel, right)) / depth, y: 0.5 + (focal * dot(rel, down)) / depth }
    }
    const hand = serve.hand === 'left' ? [LM.leftIndex, LM.leftPinky] : [LM.rightIndex, LM.rightPinky]
    const racket = {
      grip: onPicture(mid(body[hand[0]], body[hand[1]])),
      head: onPicture(pointAtTime(serve, 'racket', Math.max(0, t - cam.lead))),
    }

    frames.push({ index: i, t, image, world, visibility: 1, racket })
  }
  return frames
}

/**
 * The app's own read of a whole filmed file (`readingPlan`): each sample is the
 * file frame on screen at the moment asked for, filed under that moment.
 *
 * `known` is whether the app knows the file's rate. Where it does, the read
 * walks the frames, so a 30 fps file comes back as itself, half a frame later.
 * Where it does not, this is the even grid, and it is not the same thing: a
 * 30 fps file has about one sample in 21 read twice and its stamps slide up to a
 * frame out of step, and a 60 fps file gets about ten 33 ms steps to one 17 ms step.
 * `seekTo` files a sample under `video.currentTime`, which reports the seek.
 *
 * `trim` takes that much off each end of the window. A clip's window opens and
 * closes anywhere against the file's frames, and an even grid is pinned to both,
 * so this is what walks its repeats through the swing. Trimmed at one end only,
 * the far end holds the grid nearly still around contact, which understates it.
 * It moves the window by one file frame, not one step, so at 60 fps and up the
 * even grid is still a little understated.
 */
export function appRead(file: Frame[], fileFps: number, known = true, trim: readonly [number, number] = [0, 0]): Frame[] {
  const end = file[file.length - 1].t + 1 / fileFps - trim[1]
  // Where the app's seek stops, as `extractFrames` tells the plan (H45).
  const seekableTo = file[file.length - 1].t + 1 / fileFps - 0.02
  return readingPlan(file[0].t + trim[0], end, known ? fileFps : undefined, { seekableTo }).times.map((t, i) => ({
    ...file[Math.min(file.length - 1, Math.floor(t * fileFps + 1e-6))],
    index: i,
    t,
  }))
}

/**
 * One take of a real serve as the engine would get it from a tracker: filmed
 * on a sampling phase of its own, with `fit`'s error on every frame, through
 * the swap guard, and through the app's read of the file when `read` says which.
 * No `fit` is the same take with the phase and nothing else.
 *
 * The phase matters and the older ensembles hold it fixed. A serve does not
 * start on a frame boundary, and at 30 fps where the frames fall against the
 * swing moves a peak time by as much as the tracker does, so a noise figure on
 * a timing with one phase in it is short by that much.
 */
export function trackedTake(
  serve: MocapServe,
  o: { fps: number; fit?: TrackerFit; seed: number; read?: 'frames' | 'even'; phone?: Partial<VirtualPhone> },
): Frame[] {
  const lead = (o.phone?.lead ?? GUIDE_PHONE.lead) + readPhase(o.seed) * stepOf(o.fps, o.read)
  const clean = filmMocap(serve, { ...o.phone, fps: o.fps, lead })
  // Through the app's guards after a pose model: the swap guard, then the wrist guard (S3.2).
  const frames = o.fit
    ? guardPose(
        withTrackerNoise(clean, {
          fit: o.fit,
          fps: o.fps,
          stature: statureOf(clean[0], 'image'),
          statureM: statureOf(clean[0], 'world'),
          seed: o.seed,
          // The suite's own depth error, as `realiseReal` and the tracker gates use.
          depthMultiplier: 4,
          depthBias: 0.006 * (statureOf(clean[0], 'image') / 0.54),
        }),
      )
    : clean
  return o.read ? appRead(frames, o.fps, o.read === 'frames', gridTrim(o.seed, o.fps, o.read)) : frames
}

/**
 * Where one take's frames fall against the serve, as a share of a step: drawn by
 * the seed alone and independently of its neighbours, because a basket's serves
 * land on the frames independently. A sequence through the step, golden ratio or
 * otherwise, spreads any six seeds evenly, which no basket does.
 */
export function readPhase(seed: number): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/** Where an even grid's window falls against the file's frames, for this take. A read on the frames has no such thing. */
export const gridTrim = (seed: number, fps: number, read?: 'frames' | 'even'): readonly [number, number] =>
  read === 'even' ? [readPhase(seed + 1) / fps, readPhase(seed + 2) / fps] : [0, 0]

/**
 * The time between two samples of a read, the span a take's phase has to cover.
 * On a 60 fps file one frame is half of it, and the other half is which frame the
 * window starts on.
 */
export function stepOf(fps: number, read?: 'frames' | 'even'): number {
  return read ? Math.max(1 / fps, 1 / readingPlan(0, 2.7, read === 'frames' ? fps : undefined).rate) : 1 / fps
}

function statureOf(f: Frame, space: 'image' | 'world'): number {
  return (Math.max(f[space][LM.leftAnkle].y, f[space][LM.rightAnkle].y) - f[space][LM.nose].y) / 0.93
}

/* -------------------------------------------------------- planted changes */

const easing = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u))

const LOWER_BODY: ReadonlySet<MocapPoint> = new Set<MocapPoint>([
  'leftHip',
  'rightHip',
  'leftKnee',
  'rightKnee',
  'leftAnkle',
  'rightAnkle',
  'leftHeel',
  'rightHeel',
  'leftToe',
  'rightToe',
])

/**
 * A real serve with the hips and legs running `delay` seconds behind the body
 * above them, from before the knee bend until past contact: the rig's
 * `lateLegDrive`, on motion a person made. Landmarks only, for testing what
 * reads the legs: no body could do this with a trunk that stayed where it was.
 */
export function lateLegs(serve: MocapServe, delay: number): MocapServe {
  const truth = mocapTruth(serve)
  const on = truth.kneeBottom - 0.25
  const off = truth.wristTop + 0.1
  const n = MOCAP_POINTS.length
  const xyz = new Float32Array(serve.xyz)
  for (let f = 0; f < serve.count; f++) {
    const t = f / serve.rate
    const weight = easing((t - on) / 0.2) * (1 - easing((t - off) / 0.25))
    if (weight <= 0) continue
    MOCAP_POINTS.forEach((point, k) => {
      if (!LOWER_BODY.has(point)) return
      const p = pointAtTime(serve, point, Math.max(0, t - delay * weight))
      const o = (f * n + k) * 3
      xyz[o] = p.x
      xyz[o + 1] = p.y
      xyz[o + 2] = p.z
    })
  }
  return { ...serve, id: `${serve.id}-late-${delay}`, xyz }
}

/**
 * A real serve with its swing run at `rate` of its speed, from the knee bend to
 * just past contact, easing in and out over a fifth of a second. The positions
 * are the real ones, passed through more slowly, so every speed in that stretch
 * scales by `rate` and every interval by its inverse.
 */
export function slowedServe(serve: MocapServe, rate: number): MocapServe {
  const truth = mocapTruth(serve)
  const ramp = 0.2
  const from = truth.kneeBottom - 0.1
  const to = truth.wristTop + 0.06
  const rateAt = (t: number) => {
    const w = t < from ? easing((t - (from - ramp)) / ramp) : t > to ? 1 - easing((t - to) / ramp) : 1
    return 1 - (1 - rate) * w
  }
  const times: number[] = []
  const end = durationOf(serve)
  for (let t = 0; t <= end; t += rateAt(t) / serve.rate) times.push(t)
  const n = MOCAP_POINTS.length
  const xyz = new Float32Array(times.length * n * 3)
  times.forEach((t, f) => {
    MOCAP_POINTS.forEach((point, k) => {
      const p = pointAtTime(serve, point, t)
      const o = (f * n + k) * 3
      xyz[o] = p.x
      xyz[o + 1] = p.y
      xyz[o + 2] = p.z
    })
  })
  return { ...serve, id: `${serve.id}-slowed-${rate}`, count: times.length, xyz }
}

/* ------------------------------------------------------------------ truth */

/**
 * The instants that define the serve, read from the capture itself.
 *
 * In seconds on the capture's clock — `filmMocap` adds its `lead`. Each is the
 * extremum on the 180 Hz path, sharpened by a parabola through it and its
 * neighbours, which at 5.6 ms spacing is well inside a millisecond.
 *
 * Two kinds, kept apart on purpose. Four follow the engine's own definitions
 * in `phases.ts`, in 3D — so the engine against these is the error a phone and
 * its frame rate add. The rest are the events those definitions stand in for —
 * so the gap between the two kinds is what each definition costs, and no
 * camera can close it.
 */
export interface MocapTruth {
  /** Engine's contact: the racket wrist at its highest. */
  wristTop: number
  /**
   * The toss the engine used before D7.3: the tossing wrist highest above its
   * own shoulder, which the trunk's tilt puts 90–210 ms after the hand peaks.
   */
  tossPosture: number
  /** Engine's trophy: deepest knee bend, mean of both knees, before the top. */
  kneeBottom: number
  /** Engine's drop: the racket wrist lowest against its own shoulder, knee bend to contact. */
  dropPosture: number
  /** The racket head at its highest. The ball was not marked; this is the nearest stand-in for impact. */
  racketTop: number
  /**
   * The tossing hand at its highest — just after the ball has left it, and the
   * engine's toss since D7.3 (`findRelease` in `phases.ts`).
   */
  tossTop: number
  /** The racket head at its lowest between the knee bend and the top: the racket drop itself. */
  racketBottom: number
}

export function heightOf(serve: MocapServe, point: MocapPoint): number[] {
  return Array.from({ length: serve.count }, (_, f) => pointAt(serve, point, f).z)
}

/** Angle at `b` in degrees, between the segments to `a` and `c`. */
export function angle3(a: Vec3, b: Vec3, c: Vec3): number {
  const u = unit(sub(a, b))
  const v = unit(sub(c, b))
  return (Math.acos(Math.max(-1, Math.min(1, dot(u, v)))) * 180) / Math.PI
}

export function kneeAngles(serve: MocapServe, frame: number): { left: number; right: number } {
  const at = (p: MocapPoint) => pointAt(serve, p, frame)
  return {
    left: angle3(at('leftHip'), at('leftKnee'), at('leftAnkle')),
    right: angle3(at('rightHip'), at('rightKnee'), at('rightAnkle')),
  }
}

/** Both knees' angles at `t` seconds into the capture, between its frames. */
export function kneeAnglesAt(serve: MocapServe, t: number): { left: number; right: number } {
  const at = (p: MocapPoint) => pointAtTime(serve, p, t)
  return {
    left: angle3(at('leftHip'), at('leftKnee'), at('leftAnkle')),
    right: angle3(at('rightHip'), at('rightKnee'), at('rightAnkle')),
  }
}

/**
 * The straightest the racket arm gets within `reach` seconds of `at`, on the
 * capture's own clock: what `armExtension` is after, with no phone in the way.
 * Walked at four times the capture rate, because `pointAtTime` can.
 */
export function straightestInCapture(serve: MocapServe, at: number, reach: number): number {
  const steps = Math.ceil((2 * reach * serve.rate) * 4)
  let best = 0
  for (let i = 0; i <= steps; i++) {
    const t = at - reach + (2 * reach * i) / steps
    const [shoulder, elbow, wrist] = (['Shoulder', 'Elbow', 'Wrist'] as const).map((joint) =>
      pointAtTime(serve, `${serve.hand}${joint}`, t),
    )
    best = Math.max(best, angle3(shoulder, elbow, wrist))
  }
  return best
}

function extremum(series: number[], lo: number, hi: number, sign: 1 | -1): number {
  let best = lo
  for (let i = lo; i <= hi; i++) if (sign * series[i] > sign * series[best]) best = i
  if (best <= 0 || best >= series.length - 1) return best
  const a = series[best - 1]
  const b = series[best]
  const c = series[best + 1]
  const den = a - 2 * b + c
  const shift = den === 0 ? 0 : (0.5 * (a - c)) / den
  return best + Math.max(-0.5, Math.min(0.5, shift))
}

export function mocapTruth(serve: MocapServe): MocapTruth {
  const racketArm = serve.hand
  const tossArm = racketArm === 'right' ? 'left' : 'right'
  const last = serve.count - 1
  const racket = heightOf(serve, 'racket')
  const wrist = heightOf(serve, `${racketArm}Wrist`)
  const toss = heightOf(serve, `${tossArm}Wrist`)
  const above = (w: number[], shoulder: number[]) => w.map((z, f) => z - shoulder[f])
  const wristPosture = above(wrist, heightOf(serve, `${racketArm}Shoulder`))
  const tossPosture = above(toss, heightOf(serve, `${tossArm}Shoulder`))
  const knee = Array.from({ length: serve.count }, (_, f) => {
    const k = kneeAngles(serve, f)
    return (k.left + k.right) / 2
  })
  const wristTop = extremum(wrist, 0, last, 1)
  const top = extremum(racket, 0, last, 1)
  const topFrame = Math.round(top)
  const kneeBottom = extremum(knee, 0, topFrame, -1)
  const from = Math.round(kneeBottom)
  return {
    wristTop: wristTop / serve.rate,
    tossPosture: extremum(tossPosture, 0, Math.round(wristTop), 1) / serve.rate,
    kneeBottom: kneeBottom / serve.rate,
    dropPosture: extremum(wristPosture, from, Math.round(wristTop), -1) / serve.rate,
    racketTop: top / serve.rate,
    tossTop: extremum(toss, 0, topFrame, 1) / serve.rate,
    racketBottom: extremum(racket, from, topFrame, -1) / serve.rate,
  }
}

/**
 * Whether the capture holds a finished swing.
 *
 * Two of the 42 Bath files stop before the racket comes over: its head never
 * gets half a metre above the player's nose, where every finished serve in the
 * set takes it 0.9 m or more. A serve that was never hit is no test of
 * anything the engine measures at contact.
 */
export function swingCompleted(serve: MocapServe): boolean {
  return Math.max(...heightOf(serve, 'racket')) > pointAt(serve, 'nose', 0).z + 0.5
}
