import {
  ER_LEAN_SENSITIVITY,
  LANDING_SQUARE_DEVIATION,
  LANDING_WIDE_DEVIATION,
  CHAIN_RATIO_DEVIATION,
  CHAIN_RATIO_PER_SECOND,
  ER_FRONT_BACK_DEVIATION_DEG,
} from './diagnose'
import { SOFT_MEASUREMENT } from './confidence'
import { clamp, mean, statusOf } from './geometry'
import { bestWorstGap, readAlike } from './realChange'
import { CARD_NOISE_SD, STEADY_ENOUGH } from './cardNoise'
import { REGISTER_RULE, type Analysis, type Metric, type PhaseId, type Status } from './types'
import { cue } from './voice'

/**
 * How far a basket's tallest and shortest reading may sit apart, as a
 * fraction of the smaller one, before the serves in it stop looking like one
 * body.
 *
 * `maxTrackingJump`/`IMPLAUSIBLE_JUMP` in `geometry.ts` catches a hand-off
 * *inside* one serve's own window — a mid-swing switch to somebody standing
 * nearby. It has nothing to say about the sweep: each serve is extracted and
 * tracked as its own window, ready to finish, so a coach who serves once in
 * the middle of a basket produces a serve that is internally consistent from
 * its own first frame to its own last — nothing jumps, because the wrong body
 * was there the whole time. R12 in `NEXT.md`.
 *
 * `scale.bodyHeight` is the signal: the same camera position and the same
 * person should read the same standing height, within measurement noise, from
 * one serve to the next in one filming session. A different person reads a
 * different one, roughly in proportion to how different they actually stand —
 * a coach 15 cm taller than the player is about 8% more of the frame.
 *
 * No real basket with a genuine hand-off in it exists to calibrate this
 * against — the same block the fixture shoot is waiting on. Set generously
 * rather than tightly for that reason: a threshold that flagged ordinary
 * session noise would train players to ignore the warning, which is worse
 * than missing a genuine switch to someone close to the player's own height.
 */
export const IMPLAUSIBLE_HEIGHT_SPREAD = 0.18

/**
 * Whether the serves being compared look like they came from more than one
 * body, judged the only way a sweep can: by how much their standing height
 * disagrees.
 *
 * Exported separately from `buildConsistency` so it can be driven on its own
 * — the height reading is the whole of what it looks at, and a caller
 * checking that should not have to build seventeen fundamentals to do it.
 *
 * ONE CLIP ONLY. NOT A CROSS-SESSION CHECK, AND THE SIGNATURE CANNOT SAY SO.
 * The whole reading rests on the sentence four paragraphs up — *the same
 * camera position* — because standing height here is a fraction of the frame
 * and nothing in this app converts that to a person. Move the phone closer and
 * the same body reads taller by the same ratio as the distance, so the 0.18
 * threshold is crossed by a camera move of a little under a metre on a six
 * metre shot: 6 / 1.18 is 5.08. Nobody re-props a phone on a fence a week
 * later to within ninety centimetres.
 *
 * Which makes this the wrong hook for a profile switch, and R55·2b proposed it
 * as exactly that. Fed two sessions of one player it would report a hand-off
 * on most of them, and offering to file somebody's serves under another player
 * on that evidence is the confident nonsense constraint 1 exists to stop.
 * `trackPair.ts` refuses `camera_moved` and `no_scale` for this same reason
 * and has a similarity transform at contact to lean on; this has nothing.
 *
 * The parameter type is `Pick<Analysis, 'scale'>[]`, which a stored `Session`
 * now satisfies structurally, so the compiler will not catch the mistake. The
 * checks below are the guard.
 */
export function possibleHandoff(analyses: readonly Pick<Analysis, 'scale'>[]): boolean {
  const read = analyses
    .map((a) => a.scale)
    .filter((s): s is NonNullable<typeof s> => !!s && s.bodyHeight > 1e-6 && Number.isFinite(s.groundY))
  if (read.length < 2) return false

  /*
   * A player on the other side of the centre mark is not somebody else (L2.3).
   *
   * From the guide's placement the deuce and ad sides lie about 1.75 m apart
   * along the lens — four metres and nearly six — so the same body reads 44%
   * taller on one side than the other, well past the threshold, and every
   * basket that changed sides was told "someone else served".
   *
   * One body further from the lens shrinks, and its feet rise towards the
   * horizon in step: both are proportional to one over the distance, so the
   * ground line moves by the camera's height over the player's stature for
   * every unit the standing height moves (`SAME_BODY_SLOPE`). Somebody else on
   * the same spot changes the height and leaves the feet where they were. So a
   * pair of serves whose heights disagree past the threshold is a hand-off only
   * when the feet did not move with them.
   */
  for (const a of read) {
    for (const b of read) {
      if (b.bodyHeight <= a.bodyHeight) continue
      if ((b.bodyHeight - a.bodyHeight) / a.bodyHeight <= IMPLAUSIBLE_HEIGHT_SPREAD) continue
      const slope = (b.groundY - a.groundY) / (b.bodyHeight - a.bodyHeight)
      if (!(slope >= SAME_BODY_SLOPE[0] && slope <= SAME_BODY_SLOPE[1])) return true
    }
  }
  return false
}

/**
 * How far the ground line moves per unit of standing height when one body
 * walks along the lens: the phone's height over the player's stature. A phone
 * on a bench at 0.3 m for a 2 m player is 0.15; one on the back fence at
 * 1.8 m for a 1.5 m player is 1.2. Outside that, the feet did not move the
 * way a change of distance moves them (L2.3).
 */
export const SAME_BODY_SLOPE: [number, number] = [0.15, 1.2]

export interface MetricSpread {
  id: string
  label: string
  unit: string
  decimals: number
  /** One reading per serve, in the order they were hit. */
  values: number[]
  average: number
  min: number
  max: number
  /** max − min. The honest headline: how far this wandered across the basket. */
  spread: number
  /** Spread as a multiple of the target band's width. 1 means it wanders across the whole band. */
  volatility: number
  score: number
  status: Status
  ideal: [number, number]
  range: [number, number]
  /**
   * Every serve read outside the target band (L1.8). A row this steady scores
   * high for repeating itself, and repeating a fault is not praise, so the
   * panel says "steady, but outside the target" rather than leaving a 100
   * beside "Legs straight". Absent on reports from before it existed.
   */
  offTarget?: boolean
}

/**
 * One measurement, on the best serve and on the worst one.
 *
 * `size` is the gap divided by the width of the metric's own target band, which
 * is what makes a joint angle in degrees and a height in body-heights sortable
 * against each other — the same normalisation `volatility` already uses, for the
 * same reason.
 */
export interface ServeDifference {
  id: string
  label: string
  bestValue: number
  worstValue: number
  /** How far apart they were, as a multiple of the target band's width. */
  size: number
}

/**
 * The best serve in the basket against the worst one.
 *
 * The spread rows say how far each element travelled and say it anonymously:
 * "struck below full reach → struck at full racket reach" is true of the basket
 * and names neither serve. A player standing on a court can count their serves,
 * and the question they actually have is which one was the good one and what
 * they did differently on it. Both ends of every row are already known per
 * serve; nothing here is a new measurement, only an attribution.
 *
 * Absent when there is nothing to attribute — every serve scoring the same means
 * there is no better one to point at.
 */
export interface ServeGap {
  /** One-based serve numbers, matching the chips. */
  best: number
  worst: number
  bestScore: number
  worstScore: number
  /** Every measurement, ranked by how far apart the two serves were. */
  differences: ServeDifference[]
}

/**
 * The best serve's six keyframes beside the worst serve's, position by position.
 *
 * Held apart from `Consistency` on purpose, and never stored. A stored report is
 * mostly its keyframe stills, which is why `db.ts` drops them from older reports
 * before it drops anything else; putting twelve more into every basket report
 * would be filing the largest thing in the record under the heading of a
 * comparison. So this rides on the screen for as long as the clip is open and is
 * simply absent afterwards — see `ServeGap`, which is the durable half and says
 * the same thing in words.
 */
export interface ServePairFrames {
  best: number
  worst: number
  /** One entry per keyframe both serves reached. Either still may be missing. */
  positions: { id: PhaseId; label: string; best?: string; worst?: string }[]
}

/**
 * Pull the two named serves' stills out of the analyses the sweep produced.
 *
 * Matched on the serve's own number in the clip rather than on position in the
 * array, for the same reason `serveNumbers` exists: a sweep skips serves it
 * could not read and covers only the last few of a long basket, so the third
 * entry is routinely not the third serve.
 *
 * Positions are paired by keyframe id, not by index. Both serves have all six
 * under any ordinary reading, and pairing by index would silently put one
 * serve's trophy beside the other's racket drop on the day that stops being
 * true.
 */
/**
 * The two serves a gap names, best first, or nothing when either is missing.
 *
 * Split out of `pairStills` because a second caller needs the same lookup for a
 * different reason: the sweep no longer captures keyframe stills for every
 * serve it measures — it captured thirty-six and showed twelve — so something
 * has to say *which* two are worth going back to the video for, before the
 * pictures exist. That question and "pair up the pictures" have to agree about
 * which serves they mean, and they agree by being one function.
 *
 * Matched on the serve's own number in the clip rather than on position in the
 * array, for the same reason `serveNumbers` exists: a sweep skips serves it
 * could not read and covers only the last few of a long basket, so the third
 * entry is routinely not the third serve.
 */
export function servesInGap(analyses: Analysis[], gap: ServeGap): [Analysis, Analysis] | undefined {
  const at = (serveNumber: number) =>
    analyses.find((a, i) => ((a.serves?.index ?? i) + 1) === serveNumber)

  const best = at(gap.best)
  const worst = at(gap.worst)
  return best && worst ? [best, worst] : undefined
}

export function pairStills(analyses: Analysis[], gap: ServeGap): ServePairFrames | undefined {
  const found = servesInGap(analyses, gap)
  if (!found) return undefined
  const [best, worst] = found

  const positions = best.phases
    .map((p) => ({
      id: p.id,
      label: p.label,
      best: p.thumbnail,
      worst: worst.phases.find((q) => q.id === p.id)?.thumbnail,
    }))
    // A position with no picture on either side is a row of two empty boxes.
    .filter((p) => p.best || p.worst)

  return positions.length ? { best: gap.best, worst: gap.worst, positions } : undefined
}

export interface Consistency {
  /** Number of serves that were successfully measured. */
  serves: number
  overallScores: number[]
  /**
   * Which serve in the clip each of those scores belongs to, one-based.
   *
   * Carried rather than left to the panel to number `1..n` by position. A sweep
   * skips a serve it could not read and covers only the last few of a long
   * basket, so a chip numbered by array index labels the wrong serve — and the
   * player is looking at a clip in which they can count them.
   */
  serveNumbers: number[]
  metrics: MetricSpread[]
  /**
   * The element that varies most — what to groove before anything else. Absent
   * when no row moved past the camera, because then nothing does.
   */
  weakest?: MetricSpread
  /** The steadiest element, so the report has something to stand on. Absent with `weakest`. */
  steadiest?: MetricSpread
  /** The best serve against the worst one. Absent when they scored the same. */
  gap?: ServeGap
  score: number
  status: Status
  /**
   * Serves the sweep tried to measure and could not.
   *
   * `attempted` is what was actually attempted, which is not the number of
   * serves in the clip: the sweep is capped at `MAX_CONSISTENCY_SERVES`. Passing
   * the clip's own count instead reported the serves beyond the cap as unreadable
   * — a clip of ten came back as "four serves were too unclear to measure", about
   * four serves nothing ever looked at.
   *
   * The same rule decides what a stopped sweep reports. `Sweep.attempted` counts
   * only the serves read to a conclusion, so a player who stops after four of six
   * is told about four serves and nothing else. The two they interrupted were not
   * unclear; nothing finished looking at them either.
   */
  skipped: number
  /**
   * How many of the serves compared were named for a racket drop the engine could
   * not find, and whether the drop's own rows were left out for it (H45). Absent
   * when none was, and on a basket stored before.
   */
  missingDrop?: { serves: number; leftOut: boolean }
  /** Which rule bounded the register lines: see `REGISTER_RULE`. */
  registerRule?: number
  /**
   * The standing heights measured across these serves disagree by more than
   * one body, filmed from one camera, plausibly does — see `possibleHandoff`.
   * A caveat on the whole comparison rather than a refusal: the measurements
   * are not wrong about whichever serves they came from, and the spread below
   * may still be real. What it may not be is a comparison of the same person
   * against themselves.
   */
  possibleHandoff: boolean
  /**
   * Readings the engine measures and no band grades, said as a change between
   * two of this player's own serves. Absent when nothing cleared its confounder.
   */
  uncalibrated?: UncalibratedDelta[]
}

/**
 * A change between two of the player's own serves, from a reading in
 * `UNCALIBRATED`.
 *
 * WHY THIS IS THE ONLY HONEST USE OF THAT REGISTER. Every entry in it is a
 * measurement with no band behind it — repeatable enough to compare, with
 * nothing to compare it *to*. `external_rotation_deg` is the sharp case: the
 * same arm reads 57.1° against the trunk and 93.5° against the shoulder line,
 * so there is no zero to hang a target on, and both frames nonetheless agree
 * exactly about the size of a change (14.4° per 15° dialled). A delta between two of one
 * player's serves is a fact. The same number against a target is four invented
 * numbers, and this type exists so the first can ship without the second.
 *
 * NUMBERS, NEVER A SENTENCE, for the reason `diagnose.ts` composes none. What is
 * printed from this is decided by whatever is doing the printing.
 */
export interface UncalibratedDelta {
  /**
   * The `UNCALIBRATED` key in `tiers.ts` this came from.
   *
   * The key rather than a label, so a reading withdrawn from that register and a
   * surface still printing it cannot drift apart silently.
   */
  id: string
  /** One-based serve number in the clip that read lowest. */
  from: number
  /** One-based serve number that read highest. Never the same serve as `from`. */
  to: number
  /** `to` minus `from`, in the reading's own unit. Positive by construction. */
  delta: number
  /**
   * How much of `delta` the reading's named confounder could account for, in the
   * same unit.
   *
   * Carried rather than consumed here, because it is the whole reason the delta
   * may be shown at all: an entry only exists when `delta` exceeds this, and a
   * consumer that wants to know by how much can subtract. A future round that
   * softens the rule has to move a number a test is watching.
   */
  bound: number
}

/**
 * Fewer serves than this and there is no comparison to draw.
 *
 * One serve has no spread — `max − min` over a single reading is zero, which
 * would score a perfect 100 for repeatability off a sample that contains no
 * repetition. Exported because the screens have to know when a part-finished
 * sweep has become worth showing, and a second hard-coded 2 somewhere else is
 * how a screen ends up offering a comparison this function then refuses to make.
 */
export const MIN_COMPARABLE_SERVES = 2

// Moved to its own module so the home screen can read it without the diagnosis
// behind this file (L3.8). Re-exported, so every reader keeps its import.
export { CARD_NOISE_SD }

/**
 * The expected range of six draws from a normal distribution, in standard
 * deviations. The spread used to be max − min, and a range grows with how many
 * serves are in it — 1.1σ for two, 2.5σ for six, 4.5σ for fifty — so the same
 * player looked less steady in a bigger basket. A standard deviation does not
 * grow with the count, and multiplying it by this keeps every score on the
 * scale six serves were read on, which is the scale the bands were written for.
 */
export const RANGE_OF_SIX = 2.534

/** Sample standard deviation; zero for fewer than two readings. */
function stdev(xs: number[]): number {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1))
}

/** Rows read at the drop, which a serve with no drop has no moment for. */
const READ_AT_THE_DROP = new Set(['dropDepth', 'elbowAtDrop', 'dropToContact'])

/** Fewer rows compared than this, and the panel does not call the serve steady or not. */
const FEW_ROWS = 5

/**
 * How far apart the highest and lowest of `n` readings of one thing can sit from
 * noise alone, ninety-nine times in a hundred, in that noise's own deviations:
 * the upper 1% points of the studentized range.
 *
 * The register's three lines compare a basket's extremes, and they were bounded
 * as if the two had been picked in advance: one deviation of a difference. Six
 * takes of one serve, nothing changed, printed a line on 184 baskets of 238.
 */
const RANGE_REACH = [0, 0, 3.64, 4.12, 4.4, 4.6, 4.76, 4.88, 4.99, 5.08, 5.16, 5.23, 5.29, 5.35, 5.4, 5.45, 5.49, 5.54, 5.57, 5.61, 5.65]
export const rangeReach = (n: number) => RANGE_REACH[Math.min(Math.max(2, Math.round(n)), RANGE_REACH.length - 1)]

/**
 * How far a sample variance of `n` draws of pure camera noise can reach, as a
 * multiple of the noise's own variance, ninety-nine times in a hundred:
 * χ²₀.₉₉(n − 1) / (n − 1), by Wilson and Hilferty's approximation (within 1%
 * of the tables from n = 2). At six serves it is 3.0 — six draws of noise
 * alone give a standard deviation up to 1.7 times the camera's, so taking out
 * only the camera's average still called a still serve wandering on about one
 * basket in fifty. Ninety-nine in a hundred per reading, because the panel
 * reads fourteen of them and names the worst: the engine may miss a wander and
 * may not invent one.
 */
function noiseReach(n: number): number {
  const k = Math.max(1, n - 1)
  const z = 2.326
  const h = 2 / (9 * k)
  return (1 - h + z * Math.sqrt(h)) ** 3
}

/**
 * How much of a basket's spread is the serve rather than the camera (L1.8): the
 * standard deviation with as much camera noise taken out as six (or however
 * many) takes of one serve could show by chance (`noiseReach`), on the
 * six-serve range's scale. A conservative reading of the wander, on purpose.
 */
export function servedSpread(id: string, values: number[]): number {
  const sd = stdev(values)
  const noise = CARD_NOISE_SD[id] ?? 0
  return Math.sqrt(Math.max(0, sd * sd - noiseReach(values.length) * noise * noise)) * RANGE_OF_SIX
}

/**
 * How consistent is this element, given how much it moved?
 *
 * Judged against the width of its own target band rather than an absolute
 * number, because "varies by 15" means something completely different for a
 * joint angle in degrees than for a contact height in body-heights. Wandering
 * across the entire band scores 50; holding perfectly still scores 100.
 */
function consistencyScore(spread: number, ideal: [number, number]): number {
  const band = Math.abs(ideal[1] - ideal[0])
  if (band < 1e-9) return spread < 1e-9 ? 100 : 50
  const volatility = spread / band
  return Math.round(clamp(100 * (1 - volatility / 2), 4, 100))
}

/**
 * Compare the same measurements across several serves from one clip.
 *
 * A single serve tells you about that serve. Five tell you about the technique —
 * and for a club player the gap between their best and worst serve is usually a
 * bigger problem than the average itself. Only metrics present in every serve
 * are compared, since a measurement dropped for one serve (contact depth needs a
 * side-on view) would otherwise skew its own spread.
 */
export function buildConsistency(all: Analysis[], attempted: number): Consistency | undefined {
  const analyses = withoutTheDimmest(all)
  if (analyses.length < MIN_COMPARABLE_SERVES) return undefined

  const byId = new Map<string, { metric: Metric; values: number[] }>()

  // A drop the serve never made has no depth to wander in. Where the serves are
  // named for it, the drop is read at whichever moment the search lands on, toss
  // or trophy, and on the commonest club serve that alone told 38 steady baskets
  // of 40 their racket drop drifts. Left out when half the serves or more are
  // named, and the headline says so whatever else it says. A majority left out
  // in silence told two serves that dropped the racket and four that did not
  // "Almost nothing moved" (H45); kept in under "I found no racket drop on 4 of
  // them", the drop's own row was graded steady beneath it (H46).
  const named = analyses.filter((a) => a.diagnosis?.flaws?.some((f) => f.flaw === 'shallow_drop' && f.detected)).length
  const noDrop = named > 0 && named * 2 >= analyses.length

  for (const id of analyses[0].fundamentals.flatMap((f) => f.metrics.map((m) => m.id))) {
    if (noDrop && READ_AT_THE_DROP.has(id)) continue
    const readings: number[] = []
    let template: Metric | undefined

    for (const a of analyses) {
      const m = a.fundamentals.flatMap((f) => f.metrics).find((x) => x.id === id)
      // A reading the card marked approximate on any serve is not compared
      // (L1.8): its spread would be the hedge as much as the serve.
      if (!m || (m.confidence ?? 1) < SOFT_MEASUREMENT) break
      // Timed from another moment than the first serve's (H46): legs that half
      // bend are timed from the legs on one serve and the arms on the next,
      // about fifteen points of load ratio apart. That is the clock, not the serve.
      if (template && m.clock !== template.clock) break
      template = template ?? m
      readings.push(m.value)
    }

    if (template && readings.length === analyses.length) {
      byId.set(id, { metric: template, values: readings })
    }
  }

  const metrics: MetricSpread[] = [...byId.values()].map(({ metric, values }) => {
    const min = Math.min(...values)
    const max = Math.max(...values)
    // Kept for the bar, which draws where the serves actually landed.
    const spread = max - min
    // Scored on what the serve moved, not the camera, and not on how many
    // serves were filmed (L1.8, `servedSpread`).
    const served = servedSpread(metric.id, values)
    const score = consistencyScore(served, metric.ideal)
    return {
      id: metric.id,
      label: metric.label,
      unit: metric.unit,
      decimals: metric.decimals,
      values,
      average: mean(values),
      min,
      max,
      spread,
      volatility: served / Math.max(1e-9, Math.abs(metric.ideal[1] - metric.ideal[0])),
      score,
      status: statusOf(score),
      ideal: metric.ideal,
      range: metric.range,
      ...(values.every((v) => v < metric.ideal[0] || v > metric.ideal[1]) ? { offTarget: true } : {}),
    }
  })

  // Nothing compared is nothing to score: a mean of no rows is 0, which read as a
  // basket that wandered everywhere.
  if (!metrics.length) return undefined

  const ranked = [...metrics].sort((a, b) => a.score - b.score)

  // A tie has no end. With the camera's noise taken out, most baskets of a steady
  // serve read 100 on every row (470 of 480 from the guide on the table's own
  // takes), and a sort then hands back whichever row came first. The share card printed it
  // under "wanders most", and Progress could call it the one to practise. The top
  // is the same: in a basket that moved, nine or ten rows still read 100, and the
  // last of them in card order was printed under "holds steadiest".
  const moved = ranked.length > 0 && ranked[0].score < 100
  const top = ranked[ranked.length - 1]
  const aloneAtTop = ranked.length > 1 && top.score > ranked[ranked.length - 2].score

  // Lean on the least repeatable elements rather than the flat average. A serve
  // is a chain: one toss that wanders ruins the serve no matter how steady the
  // other sixteen measurements are. A plain mean over seventeen metrics buries a
  // single bad one — it scored 97 "great" next to a headline calling out an
  // element drifting across its entire target band, which is the report arguing
  // with itself.
  const worstTwo = ranked.slice(0, 2).map((m) => m.score)
  const score = Math.round(0.4 * mean(metrics.map((m) => m.score)) + 0.6 * mean(worstTwo))

  const overallScores = analyses.map((a) => a.overall)
  const serveNumbers = analyses.map((a, i) => (a.serves?.index ?? i) + 1)

  return {
    serves: analyses.length,
    overallScores,
    // Falls back to the position when a caller hands over analyses assembled by
    // hand — the tests do — rather than reading through a `serves` that is not there.
    serveNumbers,
    metrics: ranked,
    weakest: moved ? ranked[0] : undefined,
    steadiest: moved && aloneAtTop ? top : undefined,
    gap: buildGap(
      metrics,
      overallScores,
      serveNumbers,
      analyses.map((a) => a.fundamentals),
    ),
    score,
    status: statusOf(score),
    skipped: Math.max(0, attempted - analyses.length),
    ...(named ? { missingDrop: { serves: named, leftOut: noDrop } } : {}),
    registerRule: REGISTER_RULE,
    possibleHandoff: possibleHandoff(analyses),
    uncalibrated: uncalibratedDeltas(analyses, serveNumbers),
  }
}

/** The rows a serve's card is firm on: the only rows it can be compared on. */
const firmRows = (a: Analysis) =>
  new Set(a.fundamentals.flatMap((f) => f.metrics).filter((m) => (m.confidence ?? 1) >= SOFT_MEASUREMENT).map((m) => m.id))

/** How many rows every serve here is firm on. */
function sharedRows(analyses: Analysis[]): number {
  if (!analyses.length) return 0
  const sets = analyses.map(firmRows)
  return [...sets[0]].filter((id) => sets.every((s) => s.has(id))).length
}

/**
 * The basket without the serves that empty it (H45).
 *
 * A row is compared only where every serve is firm on it, so one serve triage
 * let through but hedged on nearly every row emptied the basket, and the sweep
 * then said it could not read the other serves. Five clear serves and one dim
 * one gave no basket on 4 of 20 sweeps and a basket of a few rows on the rest.
 * So where the basket would compare under `FEW_ROWS`, the dimmest serves are left
 * out, as few as reach it and never under `MIN_COMPARABLE_SERVES`: they join
 * `skipped`, which the panel calls too unclear to compare. A take the engine
 * hedged on most of its rows can be left out of an otherwise ordinary basket:
 * on the commonest club serve, about one basket in a hundred.
 */
function withoutTheDimmest(analyses: Analysis[]): Analysis[] {
  if (sharedRows(analyses) >= FEW_ROWS) return analyses
  const order = analyses
    .map((a, i) => [firmRows(a).size, i] as const)
    .sort((x, y) => x[0] - y[0] || x[1] - y[1])
    .map(([, i]) => i)
  for (let k = 1; analyses.length - k >= MIN_COMPARABLE_SERVES; k++) {
    const out = new Set(order.slice(0, k))
    const rest = analyses.filter((_, i) => !out.has(i))
    if (sharedRows(rest) >= FEW_ROWS) return rest
  }
  return analyses
}

/* ------------------------------------------------------ uncalibrated deltas */

/**
 * Every ungraded reading that changed across this basket by more than its own
 * confounder could explain.
 *
 * `undefined` rather than an empty array when nothing survives, so a stored
 * report carries no field at all in the ordinary case — which is the ordinary
 * case, because these refuse readily and are meant to.
 */
function uncalibratedDeltas(
  analyses: Analysis[],
  serveNumbers: number[],
): UncalibratedDelta[] | undefined {
  const found = [
    externalRotationDelta(analyses, serveNumbers),
    landingBalanceDelta(analyses, serveNumbers),
    chainRatioDelta(analyses, serveNumbers),
  ].filter((d): d is UncalibratedDelta => !!d)
  return found.length ? found : undefined
}

/**
 * The noise on the *difference* between two landing readings.
 *
 * NOT THE FLOOR, AND THE DISTINCTION IS THE ROUND. R50 asked for this delta
 * "calibrated against the written-down 0.0035 floor", and 0.0035 is the wrong
 * number to bound a difference with: it is where a square landing *sits*, not
 * how far a reading of it wanders. Two independent readings differ with the
 * deviations added in quadrature, and the honest bound uses both measured
 * deviations rather than the smaller one — 0.0028 for a square landing, 0.0045
 * for a wide one, so a comparison spanning the range gets the wider figure on
 * one side of it.
 *
 * Worked, that is about 0.0053 body heights, against a 0.0035-to-0.0657 range.
 * So the smallest change this can report is roughly a twelfth of the full span
 * it is drawn from — which is a real limit and is why the entry refuses often.
 *
 * Computed rather than written down, so the day either deviation is re-measured
 * this follows instead of disagreeing with its own source.
 *
 * AND IT IS NOT THE BOUND ANY MORE (H44). The line compares the basket's two
 * extremes, which noise sets further apart than two serves picked in advance, so
 * the bound is the wider deviation times `rangeReach`: 0.0164 between two serves,
 * 0.0214 across six.
 */
const LANDING_DELTA_NOISE = Math.hypot(LANDING_SQUARE_DEVIATION, LANDING_WIDE_DEVIATION)
const landingBound = (n: number) => rangeReach(n) * Math.max(LANDING_SQUARE_DEVIATION, LANDING_WIDE_DEVIATION)

/**
 * How much further across their own feet the player finished on one serve than
 * on another.
 *
 * THE CONFOUNDER IS THE READING ITSELF, which is what makes this different in
 * kind from the external-rotation delta above. There the change could be faked
 * by a posture the app can also see, so the bound is arithmetic on a second
 * measurement. Here nothing fakes it — the reading is off image x, which is what
 * the camera actually measured rather than depth a network inferred, and it is
 * the best-conditioned thing in this register. What can fake it is noise, so the
 * bound is the noise.
 *
 * AND IT MAY NOT SAY WHICH WAY. `LandingBalance.offset` is unsigned on purpose,
 * because which way image x points depends on which side of the player the
 * camera stood, so a sign would be a fact about the filming. That carries
 * straight through: this reports that one landing was further across the feet
 * than another, and never which direction either fell.
 *
 * NO EXTRA REFUSALS. `readLandingBalance` already returns `null` on all three of
 * its own — landmarks unseen, feet out of shot, and a clip that ended before the
 * landing happened — so a serve nobody could read never reaches this list, the
 * same inheritance `externalRotationDelta` makes from the lever.
 */
function landingBalanceDelta(
  analyses: Analysis[],
  serveNumbers: number[],
): UncalibratedDelta | undefined {
  const read: { serve: number; offset: number }[] = []
  analyses.forEach((a, i) => {
    const offset = a.diagnosis?.landing?.offset
    if (typeof offset === 'number' && Number.isFinite(offset)) {
      read.push({ serve: serveNumbers[i] ?? i + 1, offset })
    }
  })
  if (read.length < MIN_COMPARABLE_SERVES) return undefined

  let low = read[0]
  let high = read[0]
  for (const r of read) {
    if (r.offset < low.offset) low = r
    if (r.offset > high.offset) high = r
  }
  if (low.serve === high.serve) return undefined

  const delta = high.offset - low.offset
  const bound = landingBound(read.length)
  if (!(delta > bound)) return undefined
  void LANDING_DELTA_NOISE

  return {
    id: 'landing_offset_ratio',
    from: low.serve,
    to: high.serve,
    delta,
    bound,
  }
}

/**
 * How much further the racket laid back on one serve than on another.
 *
 * THE CONFOUNDER IS POSTURE, AND IT IS ARITHMETIC. The angle is read against the
 * trunk's up vector, so leaning the trunk moves the reference and the reading
 * follows without the shoulder having rotated at all. `ER_LEAN_SENSITIVITY`
 * bounds that at 0.5° per degree of lean — the worse of the two arms it was
 * measured on — and, which is what makes a bound possible rather than a model,
 * it is *additive*: swept across four rotations by four leans the shift is the
 * same at every rotation to within a degree. So two serves whose lean differs
 * by L carry up to 0.5 × L degrees of false change between them, and anything at or under that is posture
 * wearing a shoulder's clothes.
 *
 * REFUSED, NOT HEDGED, when the bound eats the delta. This is an extra line on a
 * panel that is complete without it; a comparison qualified into meaninglessness
 * is worse than no comparison, and the register it comes from exists precisely
 * to stop numbers being asserted past what is behind them.
 *
 * NO LEVER RULE HERE, deliberately: `readExternalRotation` already returns a null
 * `deg` below `MIN_ROTATION_LEVER`, so a serve whose trophy arm was too folded to
 * read never reaches this list. A second copy of that threshold would be one more
 * thing to keep in step.
 */
function externalRotationDelta(
  analyses: Analysis[],
  serveNumbers: number[],
): UncalibratedDelta | undefined {
  const read: { serve: number; deg: number; lean: number }[] = []
  analyses.forEach((a, i) => {
    const deg = a.diagnosis?.externalRotation?.deg
    const lean = a.diagnosis?.signals?.spine_lean_deg
    /*
     * Both halves or neither: without the lean there is no bound, and without a
     * bound the delta is a number nobody can say is not posture.
     *
     * `signals` is already gated on `MIN_EVIDENCE`, so a lean the tracker could
     * not see well enough is absent here rather than present and wrong — which
     * means this refusal inherits that bar instead of setting a second one.
     */
    // Front-back only (H45). The lean is read on every view but side-on, and an
    // angled phone reads the arm 6.5° to 10.4° between takes of one serve: there a
    // still serve was told its shoulder laid back further on up to one basket in five.
    if (a.quality?.view !== 'front-back') return
    if (typeof deg === 'number' && Number.isFinite(deg) &&
        typeof lean === 'number' && Number.isFinite(lean)) {
      read.push({ serve: serveNumbers[i] ?? i + 1, deg, lean })
    }
  })
  if (read.length < MIN_COMPARABLE_SERVES) return undefined

  let low = read[0]
  let high = read[0]
  for (const r of read) {
    if (r.deg < low.deg) low = r
    if (r.deg > high.deg) high = r
  }
  if (low.serve === high.serve) return undefined

  const delta = high.deg - low.deg
  // The posture, and the reading's own noise across the basket (H44), as it is on
  // the front-back view this runs on (`ER_FRONT_BACK_DEVIATION_DEG`, H45).
  const bound = Math.hypot(ER_LEAN_SENSITIVITY * Math.abs(high.lean - low.lean), rangeReach(read.length) * ER_FRONT_BACK_DEVIATION_DEG)
  if (!(delta > bound)) return undefined

  return { id: 'external_rotation_deg', from: low.serve, to: high.serve, delta, bound }
}

/**
 * Which serve was the good one, and what was different about it.
 *
 * Picked on `overall`, which is the number already on the chips — a "best serve"
 * chosen on some other footing than the one the player can read off the screen
 * is the panel disagreeing with itself.
 *
 * Ties go to the earlier serve for best and the later one for worst, so the pair
 * is stable rather than depending on which way the array happened to be walked.
 * Identical scores throughout produce nothing at all: there is no better serve
 * to point at, and inventing one out of a rounding difference would send the
 * player looking for a difference that is not there.
 *
 * The differences are ranked and not cut. Which of them is worth printing
 * depends on whether the two readings are far enough apart to be said in
 * different words, and the vocabulary that decides that belongs to whatever is
 * doing the saying.
 */
function buildGap(
  metrics: MetricSpread[],
  overallScores: number[],
  serveNumbers: number[],
  cards: Analysis['fundamentals'][],
): ServeGap | undefined {
  if (overallScores.length < MIN_COMPARABLE_SERVES) return undefined

  let bestAt = 0
  let worstAt = 0
  for (let i = 1; i < overallScores.length; i++) {
    if (overallScores[i] > overallScores[bestAt]) bestAt = i
    if (overallScores[i] <= overallScores[worstAt]) worstAt = i
  }
  // On the scores, not on the indices. Every serve scoring the same still walks
  // out of that loop with two different positions — best stays at the first and
  // worst slides to the last — so an index comparison called serve one better
  // than serve three on identical numbers, and the panel would then have printed
  // whichever measurements happened to differ under a heading claiming one of
  // them was the good serve.
  if (overallScores[bestAt] === overallScores[worstAt]) return undefined
  // Two serves the overall score cannot tell apart are not a best and a worst
  // (L3.1). The bar is how far the camera alone spreads that many takes of one
  // serve, which grows with the basket: the highest and lowest of six are
  // further apart than any two picked in advance. And the two have to have
  // been graded on the same rows — a drop found on one and not the other moves
  // the score by itself, and the panel would then point at a difference in the
  // measuring as the difference between the serves.
  if (overallScores[bestAt] - overallScores[worstAt] < bestWorstGap(overallScores.length)) return undefined
  if (cards[bestAt] && cards[worstAt] && !readAlike(cards[bestAt], cards[worstAt])) return undefined

  const differences: ServeDifference[] = metrics
    .map((m) => ({
      id: m.id,
      label: m.label,
      bestValue: m.values[bestAt],
      worstValue: m.values[worstAt],
      size:
        Math.abs(m.values[bestAt] - m.values[worstAt]) /
        Math.max(1e-9, Math.abs(m.ideal[1] - m.ideal[0])),
    }))
    .sort((a, b) => b.size - a.size)

  return {
    best: serveNumbers[bestAt] ?? bestAt + 1,
    worst: serveNumbers[worstAt] ?? worstAt + 1,
    bestScore: overallScores[bestAt],
    worstScore: overallScores[worstAt],
    differences,
  }
}

/**
 * Which serves a comparison covered, when it did not cover the clip (L2.2).
 *
 * The sweep reads the last `MAX_CONSISTENCY_SERVES` serves of a clip, and the
 * panel said only "Across 6 serves" — so a player who filmed ten read the
 * comparison as being about all ten, and the chips numbered five to ten
 * without saying why one to four were missing. Undefined when every serve in
 * the clip was at least attempted: the panel's own count and its "too unclear"
 * note already say everything then.
 */
export function coverageLine(c: Pick<Consistency, 'serves' | 'skipped' | 'serveNumbers'>, clipServes: number): string | undefined {
  if (!(clipServes > c.serves + c.skipped) || !c.serveNumbers?.length) return undefined
  const from = Math.min(...c.serveNumbers)
  const to = Math.max(...c.serveNumbers)
  return cue(`This clip holds ${clipServes} serves. I compared ${c.serves} of them, serves ${from} to ${to}.`)
}

/** A sentence for the top of the consistency panel. */
export function consistencyHeadline(c: Consistency): string {
  if (!c.metrics.length) return ''
  // The drop's rows left out are said on every line, not only the steady one: a
  // basket whose drop came and went was told its motion "repeats well" over a
  // table with no drop in it (H46). Two sentences and 25 words is all a cue
  // keeps (`voice.ts`), so each line makes room for it: the longest label,
  // with "changes most", comes to 24 words.
  const m = c.missingDrop
  const dropOut = m?.leftOut ? ` I found no racket drop on ${m.serves >= c.serves ? 'any' : m.serves} of them, so I left it out.` : ''
  // A verdict on two or three rows is not a verdict on the serve.
  if (c.metrics.length < FEW_ROWS) {
    return cue(dropOut ? `I could compare only a few readings across these serves.${dropOut}` : 'I could compare only a few of your readings across these serves.')
  }
  if (!c.weakest || c.weakest.score >= STEADY_ENOUGH) {
    // Not while a drop was left out: the drop did not hold steady, the engine
    // could not find it (H45).
    if (dropOut) return cue(`Almost nothing else moved across ${c.serves} serves.${dropOut}`)
    return cue(`Almost nothing moved across ${c.serves} serves. That repeatability holds up under pressure.`)
  }
  if (c.weakest.score >= 70) {
    if (dropOut) return cue(`${c.weakest.label} drifts across ${c.serves} serves.${dropOut}`)
    return cue(`Your motion repeats well across ${c.serves} serves. ${c.weakest.label} drifts.`)
  }
  /*
   * After the first fix, not before it (L1.6). This line sits beside the serve
   * chips, directly above "Work on this next", and it used to say "groove that
   * one thing before anything else" about a different thing — two first
   * instructions on one screen. The plan's order is causal; a spread is worth
   * working on once the cause above it holds. The label leads, never after
   * "Your", for the reason `repeatabilityNote` gives.
   */
  if (dropOut) return cue(`${c.weakest.label} changes most across ${c.serves} serves.${dropOut}`)
  return cue(`${c.weakest.label} changes most from serve to serve. Make it steady once your first fix holds.`)
}

/**
 * How long the serve took, from a stored report.
 *
 * `motionSeconds` is computed inside `diagnose` and never kept — but `phases`
 * carries `t` on every keyframe and is stored, so the tempo is recoverable
 * without a new field on the row. Worth doing rather than adding one: R67
 * measured what a stored report costs and R58·1 checked what survives the prune
 * ladder, and the cheapest field is the one nobody stores.
 *
 * `undefined` when either keyframe is missing, which a pruned or hand-edited
 * report can be.
 */
function motionSecondsOf(a: Analysis): number | undefined {
  const ready = a.phases?.find((p) => p.id === 'ready')?.t
  const contact = a.phases?.find((p) => p.id === 'contact')?.t
  if (typeof ready !== 'number' || typeof contact !== 'number') return undefined
  const span = contact - ready
  return span > 0 ? span : undefined
}

/**
 * How much later the arm followed the legs on one serve than on another.
 *
 * THE CONFOUNDER IS TEMPO, AND ONLY PARTLY. `chain_span_ratio` exists because
 * the raw span grades tempo — the same serve served slowly has a longer chain —
 * and dividing by the motion's own duration removes most of that dependence and
 * not all of it. What is left is 0.0228 per second of tempo difference, measured
 * in R50·3's premise cycle and again after the rig's swing was re-posed on real
 * motion, which doubled it; the larger is the one kept.
 *
 * **THE ROUND'S OWN 21% IS THE WRONG NUMBER AND THIS IS WHY.** That figure is
 * the register's (33% on one seed of the app's read now), and it is the *total* spread of the reading across a tempo
 * sweep with seed noise folded in — the right answer to "is this bandable" and
 * the wrong one for a difference. Bounding with it would refuse every comparison
 * there is, and refuse it mostly for a reason that is not tempo. The two terms
 * add in quadrature, growing as the two serves diverge; at equal tempo the bound
 * is `rangeReach` of the basket times 0.0075 (H44).
 *
 * REFUSED WITHOUT BOTH TEMPOS. The bound cannot be computed without them, and a
 * delta with no bound is a number nobody can say is not the clock.
 *
 * ACROSS THE BASKET, AND FROM THE SIDE (H44). The line names the basket's extremes,
 * so the noise term is `rangeReach` deviations, not one deviation of a difference.
 * And it is read from the side only, as the leg lead is: from behind the elbow's
 * speed is half depth, and the same serve's ratio moved up to nine times further.
 */
const chainRatioBound = (deltaSeconds: number, n: number) =>
  Math.hypot(rangeReach(n) * CHAIN_RATIO_DEVIATION, CHAIN_RATIO_PER_SECOND * Math.abs(deltaSeconds))

function chainRatioDelta(
  analyses: Analysis[],
  serveNumbers: number[],
): UncalibratedDelta | undefined {
  const read: { serve: number; ratio: number; seconds: number }[] = []
  analyses.forEach((a, i) => {
    const ratio = a.diagnosis?.chain?.span_ratio
    const seconds = motionSecondsOf(a)
    if (a.quality?.view !== 'side') return
    if (typeof ratio === 'number' && Number.isFinite(ratio) && seconds !== undefined) {
      read.push({ serve: serveNumbers[i] ?? i + 1, ratio, seconds })
    }
  })
  if (read.length < MIN_COMPARABLE_SERVES) return undefined

  let low = read[0]
  let high = read[0]
  for (const r of read) {
    if (r.ratio < low.ratio) low = r
    if (r.ratio > high.ratio) high = r
  }
  if (low.serve === high.serve) return undefined

  const delta = high.ratio - low.ratio
  const bound = chainRatioBound(high.seconds - low.seconds, read.length)
  if (!(delta > bound)) return undefined

  return { id: 'chain_span_ratio', from: low.serve, to: high.serve, delta, bound }
}

/* ------------------------------------------- first serves against second ---- */

/**
 * A basket's spreads, split by what the player said each serve was.
 *
 * WHY THIS IS WORTH HAVING. A club player's second serve is a different motion,
 * not a slower first — and a basket of both, averaged together, reports a spread
 * that is mostly the difference between two intentions. The player who patty-cakes
 * their second is doing something the app currently averages away.
 *
 * **IT PARTITIONS, IT DOES NOT INFER.** R53·1 refused inference by two
 * independent routes, and this only ever reads a tag somebody typed. A serve
 * nobody tagged is in neither bucket rather than guessed into one, which is why
 * the counts below routinely fail to add up to the basket — and that is the
 * honest state, not a rounding error.
 *
 * **REFUSED BELOW `MIN_COMPARABLE_SERVES` ON EITHER SIDE.** One serve has no
 * spread — `max − min` over a single reading is zero, which would score a
 * perfect 100 off a sample containing no repetition. That is
 * `buildConsistency`'s own floor, applied per bucket rather than to the basket,
 * because a basket of six with five firsts and one second has a comparison on
 * one side and none on the other.
 */
export interface SplitConsistency {
  first?: Consistency
  second?: Consistency
  /** Serves in the basket the player never said anything about. */
  untagged: number
}

/**
 * Split a basket by tag.
 *
 * Takes the analyses again rather than a built `Consistency`, because a spread
 * cannot be re-split after the fact: `max`, `min` and the score are computed
 * across whatever went in, and there is no way back from an average to the
 * readings under it. So each side is built by the same function on its own
 * subset, and the two are `Consistency` objects every existing reader already
 * knows how to draw.
 */
export function splitByServeNumber(
  analyses: Analysis[],
  serveNumberOf: (a: Analysis) => 1 | 2 | undefined,
): SplitConsistency {
  const firsts: Analysis[] = []
  const seconds: Analysis[] = []
  let untagged = 0
  for (const a of analyses) {
    const n = serveNumberOf(a)
    if (n === 1) firsts.push(a)
    else if (n === 2) seconds.push(a)
    else untagged++
  }
  return {
    first: firsts.length >= MIN_COMPARABLE_SERVES ? buildConsistency(firsts, firsts.length) : undefined,
    second: seconds.length >= MIN_COMPARABLE_SERVES ? buildConsistency(seconds, seconds.length) : undefined,
    untagged,
  }
}
