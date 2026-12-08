/**
 * A ball painted on a known arc into the pipeline bench's drawn serves (Summit
 * S3.4), so the ball rows can be scored the way the body's are: the app's read
 * of the painted pixels against the same engine on the ball's exact places.
 *
 * The Bath capture marks no ball. So the arc is made from what it does mark:
 * the ball leaves the tossing hand's fingers when that hand is highest
 * (`mocapTruth.tossTop`, the engine's own toss), falls under gravity, and
 * meets the racket head's centre when the head is highest (`racketTop`, the
 * capture's stand-in for impact). Across the court it moves at an even pace
 * between the two. Before release it rides in the fingers; after contact it
 * leaves towards the net at 40 m/s, so the app sees it go as it would.
 *
 * On the six fixture serves that gives an apex of 3.1 to 3.5 m and a fall of
 * 0.50 to 0.95 m before contact: the published drops of skilled servers are
 * 0.56 to 0.94 m (`coachingCore.ts`, `contactBelowPeak`).
 *
 * WHAT IT IS NOT. An optic-yellow disc with no fuzz, no shading worth the
 * name and no motion blur, drawn over the figure, against the bench's plain
 * court. A real ball smears at release and in the hand, and is lost against a
 * bright sky. So this measures what the encoder, the detector and the fit
 * make of a clean ball, not the ball on every court.
 */
import { mocapTruth, phoneProjection, pointAtTime, type MocapServe, type Vec3, type VirtualPhone } from '../../lib/analysis/mocapServe'
import type { BallCandidate } from '../../lib/vision/ballTrack'

/** A tennis ball's radius, metres. */
const BALL_RADIUS = 0.0335
/** Gravity, metres per second squared. */
const G = 9.81
/** How fast the struck ball leaves towards the net, metres per second: a club first serve. */
const STRUCK = 40

export interface BallArc {
  /** Release and contact, seconds on the capture's clock. */
  release: number
  contact: number
  /** Where the ball is, court metres, at a moment on the capture's clock. */
  at: (t: number) => Vec3
  /** The top of the flight: when, and how high, metres. */
  apex: { t: number; z: number }
}

const mid = (a: Vec3, b: Vec3): Vec3 => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 })

export function ballArc(serve: MocapServe): BallArc {
  const truth = mocapTruth(serve)
  const toss = serve.hand === 'right' ? 'left' : 'right'
  const fingers = (t: number) => mid(pointAtTime(serve, `${toss}Index`, t), pointAtTime(serve, `${toss}Pinky`, t))
  const release = truth.tossTop
  const contact = truth.racketTop
  const from = fingers(release)
  const to = pointAtTime(serve, 'racket', contact)
  const flight = contact - release
  // Up at release so that, falling at g, it is at the racket head when it gets there.
  const up = (to.z - from.z + (G / 2) * flight * flight) / flight
  const at = (t: number): Vec3 => {
    if (t <= release) return fingers(t)
    if (t <= contact) {
      const s = t - release
      const k = s / flight
      return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: from.z + up * s - (G / 2) * s * s }
    }
    // Struck: towards the net (+x) and a little down.
    const s = t - contact
    return { x: to.x + STRUCK * s, y: to.y, z: to.z - 3 * s }
  }
  return { release, contact, at, apex: { t: release + up / G, z: from.z + (up * up) / (2 * G) } }
}

/** The ball in one film frame: centre in frame heights (x times the aspect, as the landmarks), radius in frame heights. */
export interface BallInFrame {
  x: number
  y: number
  r: number
}

/**
 * Where the arc puts the ball in each frame of `filmMocap(serve, phone)`, whose
 * frame times include `lead` seconds before the capture starts.
 */
export function ballOnFilm(serve: MocapServe, phone: Partial<VirtualPhone>, lead: number): (t: number) => BallInFrame {
  const arc = ballArc(serve)
  const picture = phoneProjection(serve, phone)
  return (t) => {
    const p = picture(arc.at(Math.max(0, t - lead)))
    return { x: p.x, y: p.y, r: p.perMetre * BALL_RADIUS }
  }
}

/** Optic yellow, as `findCandidates`' colour test wants it, with a darker rim for the felt's edge. */
export function paintBall(ctx: CanvasRenderingContext2D, ball: BallInFrame, height: number) {
  const x = ball.x * height
  const y = ball.y * height
  const r = Math.max(1, ball.r * height)
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
  g.addColorStop(0, '#e4fb5a')
  g.addColorStop(1, '#b9d62c')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * The detector's answer where it is never wrong: the ball's exact centre in
 * each frame, one candidate a frame, in `findCandidates`' units (0–1 across
 * and down the frame), kept only where `ballCandidates` would look (inside the
 * frame, above `belowY`).
 */
export function exactCandidates(
  ball: (t: number) => BallInFrame,
  times: number[],
  aspect: number,
  belowY: number,
): { t: number; candidates: BallCandidate[] }[] {
  return times.map((t) => {
    const b = ball(t)
    const x = b.x / aspect
    const inside = x >= 0 && x <= 1 && b.y >= 0 && b.y < belowY
    return { t, candidates: inside ? [{ x, y: b.y, r: b.r, score: 1 }] : [] }
  })
}
