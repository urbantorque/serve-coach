/**
 * One shape for a fix (Teach T1.1).
 *
 * The report said what was wrong in one line and handed out one drill. A
 * coach says more, in short pieces: what I saw, why it matters, what to feel,
 * what to try first and what comes after, an easier way in when that is too
 * much, the mistake to watch for, and how the player will know it is working.
 * Each piece keeps the copy rules (`voice.ts`: 25 words, two sentences); the
 * depth comes from having all of them, not from longer lines.
 *
 * Every graded miss resolves to one plan, from one of two places: the named
 * fault it shares a number with (`faultForMetric`), whose ladder and lesson
 * are `progressions.ts`' and `lessons.ts`', or the miss's own coaching
 * (`missCoaching.ts`). A plan with no ladder yet keeps its one drill as its
 * only step, and says which parts it lacks, so `coachingCoverage.test.ts` can
 * count what is left to write.
 */
import { secondsSaid } from '../spokenTime'
import { METRICS } from './coaching'
import type { FlawId } from './flaws'
import { LESSONS, type Lesson } from './lessons'
import { MISS_ALIASES, MISS_COACHING, missKey, type MissKey } from './missCoaching'
import { drillForMetric, faultForMetric, missSide, progressionFor, registerMissLadders, rungFor, type MissSide, type Progression } from './progressions'
import type { Severity } from './tiers'
import { SOFT_MEASUREMENT } from './softness'
import type { Analysis, Drill, Fundamental, PhaseId } from './types'

export interface FixPlan {
  /** The named fault whose ladder this is, where the miss reaches one. */
  flaw?: FlawId
  /** The miss, where the plan is for a card row. */
  miss?: MissKey
  /** What I saw: what the body did. */
  saw: string
  /** The instruction. */
  fix: string
  /** The steps, most guided first; a plan with no ladder has its one drill. */
  steps: Drill[]
  /** The rest of a ladder: the feel, the easier way in, the mistake, the bar. */
  ladder?: Progression
  /** What it costs and what good looks like, cited or marked. */
  lesson?: Lesson
}

/** The parts a full fix has, by name, and whether this one has each. */
export function partsOf(plan: FixPlan): Record<'saw' | 'why' | 'feel' | 'steps' | 'easier' | 'mistake' | 'bar', boolean> {
  return {
    saw: Boolean(plan.saw),
    why: Boolean(plan.lesson?.costs.length),
    feel: Boolean(plan.ladder?.cue),
    steps: plan.steps.length >= 3,
    easier: Boolean(plan.ladder?.easier),
    mistake: Boolean(plan.ladder?.mistake),
    bar: (plan.ladder?.pass ?? 0) > 0,
  }
}

/*
 * The miss-aware lookups live here, not in `progressions.ts`: the first
 * screen's code takes that file for the faults' ladders, and the 21 misses'
 * coaching has no business there. The read (`pickFocus`) and the report do.
 */

/**
 * A miss's own ladder (Teach T1.2): written for it in `missCoaching.ts`, or the
 * fault's that its own line names (`MISS_ALIASES`). Borrowed, not shared: the
 * player's rung on it is the miss's, and its serves are judged by the miss's
 * own row (Summit S2.7), never by the fault, which the engine didn't name.
 */
export function ladderForMiss(miss: MissKey): Progression | undefined {
  const alias = MISS_ALIASES[miss]
  return alias ? progressionFor(alias) : MISS_COACHING[miss]?.ladder
}

// The first screen walks a miss's road through this lookup, once this module is in (Summit S2.7).
registerMissLadders(ladderForMiss)

/**
 * The ladder for a graded miss (Teach T1.1): the fault's, where the row shares
 * its number with one, or the miss's own. Undefined for a miss with neither,
 * which keeps its one drill.
 */
export function progressionForMiss(metric: string, side: MissSide): Progression | undefined {
  const flaw = faultForMetric(metric, side)
  return (flaw ? progressionFor(flaw) : undefined) ?? ladderForMiss(missKey(metric, side))
}

/**
 * The drill for a card row's miss (Teach T1.2): the fault's ladder step where
 * the row shares its number with one (`drillForMetric`), else the miss's own
 * ladder step on the player's rung for that miss, else the row's own drill.
 */
export function drillForRow(
  metric: string,
  own: Drill,
  rungs?: Partial<Record<string, number>>,
  severity?: Severity,
  side?: MissSide,
): { drill: Drill; flaw?: FlawId; miss?: MissKey } {
  const fault = drillForMetric(metric, own, rungs, severity, side)
  if (fault.flaw) return fault
  const miss = side ? missKey(metric, side) : undefined
  const mine = miss ? ladderForMiss(miss) : undefined
  if (!miss || !mine) return { drill: own }
  return { drill: mine.steps[rungFor(miss, mine, rungs, severity)], miss }
}

/** The plan for one graded miss: a card row, on the side of its band it fell outside. */
export function fixPlanForMiss(metric: string, side: MissSide): FixPlan | undefined {
  const copy = METRICS[metric]
  const fix = copy?.fix[side]
  if (!copy || !fix) return undefined
  const saw = copy.insight[side]
  const ladder = progressionForMiss(metric, side)
  const lesson = lessonForMiss(metric, side)
  const flaw = faultForMetric(metric, side)
  // Keyed by the fault where the row shares its number, so a rung moved on one is the other's.
  const keyed = flaw && progressionFor(flaw) ? { flaw } : { miss: missKey(metric, side) }
  if (ladder) return { ...keyed, saw, fix, steps: ladder.steps, ladder, lesson }
  return { ...keyed, saw, fix, steps: [drillForRow(metric, copy.drill, undefined, undefined, side).drill], lesson }
}

/** What a miss costs and what good looks like: the fault's it shares a number with, or its own. */
export function lessonForMiss(metric: string, side: MissSide): Lesson | undefined {
  const flaw = faultForMetric(metric, side)
  return (flaw ? LESSONS[flaw] : undefined) ?? lessonForMissKey(missKey(metric, side))
}

/** A miss's own lesson: written for it, or the fault's its own line names (`MISS_ALIASES`). */
export function lessonForMissKey(miss: MissKey): Lesson | undefined {
  const alias = MISS_ALIASES[miss]
  return alias ? LESSONS[alias] : MISS_COACHING[miss]?.lesson
}

/**
 * The card row a fix from a row is about: by its id (Voice V1.2), or, for a
 * report saved before fixes carried one, the row its title is the label of.
 * Undefined for a fix from a named fault.
 */
export function focusRowOf(focus: Pick<Analysis['focus'], 'flaw' | 'title' | 'row'>, fundamentals: readonly Fundamental[]): Fundamental['metrics'][number] | undefined {
  if (focus.flaw) return undefined
  const rows = fundamentals.flatMap((f) => f.metrics)
  return (focus.row ? rows.find((m) => m.id === focus.row) : undefined) ?? rows.find((m) => m.label === focus.title)
}

/**
 * Which miss a report's fix is about (Teach T1.2): the one it names, or, for a
 * report saved before fixes named one, the row its title is the label of, on
 * the side its value fell. Undefined for a fix from a named fault.
 */
export function missOfFocus(focus: Analysis['focus'], fundamentals: readonly Fundamental[]): MissKey | undefined {
  if (focus.flaw) return undefined
  if (focus.miss) return focus.miss
  const row = focusRowOf(focus, fundamentals)
  const side = row ? missSide(row) : undefined
  return row && side ? missKey(row.id, side) : undefined
}

/** A fix's ladder: its fault's, or its miss's own. */
export const ladderOfFix = (item: Analysis['focus'], miss?: MissKey): Progression | undefined =>
  item.flaw ? progressionFor(item.flaw, item.axis) : miss ? ladderForMiss(miss) : undefined

/** A fix's lesson: its fault's, or its miss's own. */
export const lessonOfFix = (item: Analysis['focus'], miss?: MissKey): Lesson | undefined =>
  item.flaw ? LESSONS[item.flaw] : miss ? lessonForMissKey(miss) : undefined

/**
 * The lines the report prints about its first fix (Summit S2.8), for the lesson that
 * opens over it to leave out: its title, what your body does, the feel, how you'll know,
 * what the next video checks, and the first reason it matters. The six answers are on the
 * page only where the ladder has them (Voice V2.4), so only then are they left out.
 */
export function printedOnPage(item: Analysis['focus'], miss?: MissKey): Set<string> {
  const ladder = ladderOfFix(item, miss)
  const six = ladder?.now ? ladder : undefined
  const lines = [item.title, six?.now, six?.cue, six?.know, six?.confirm, lessonOfFix(item, miss)?.costs[0]?.text]
  return new Set(lines.filter((l): l is string => Boolean(l)))
}

/** The timings a miss is about, from one moment to another, and how a player says the span. */
const SPANS: Partial<Record<string, { from: PhaseId; to: PhaseId; said: string }>> = {
  loadRatio: { from: 'trophy', to: 'contact', said: 'From the trophy to the hit' },
  dropToContact: { from: 'drop', to: 'contact', said: 'From the racket drop to the hit' },
}

/**
 * What I saw, in the player's own seconds (Teach T1.2): "From the trophy to
 * the hit took you about 0.62 s, give or take 0.03 s."
 *
 * On the serve's clock, not the file's: a slow-motion clip's stretch is taken
 * out. "Give or take" is one sampled frame, the most the two moments can be
 * placed apart by when each is placed to the nearest frame. Nothing when the
 * row itself is soft, which is also how a clip that looked slowed down with no
 * stretch to undo it is hedged (`confidence.ts`, `realTime`).
 */
export function measuredLine(miss: MissKey, a: Pick<Analysis, 'phases' | 'quality' | 'fundamentals' | 'stretch'>): string | undefined {
  const s = measuredSpan(miss, a)
  // Said as a player would (Voice V1.3): "about four tenths of a second" rounds past the read's own
  // error, a frame, so "about" carries it; the span's exact time and error stay in `measuredSpan`.
  return s ? `${s.said}, you took ${secondsSaid(s.seconds)}.` : undefined
}

/** A timing miss's span on the serve's clock: what `measuredLine` says, and the timing picture draws (T2.5). */
export interface MeasuredSpan {
  from: PhaseId
  to: PhaseId
  /** "From the trophy to the hit". */
  said: string
  seconds: number
  /** One sampled frame, on the serve's clock. */
  err: number
  /** Seconds of file per second of serve. */
  factor: number
}

export function measuredSpan(miss: MissKey, a: Pick<Analysis, 'phases' | 'quality' | 'fundamentals' | 'stretch'>): MeasuredSpan | undefined {
  const metric = miss.slice(0, miss.lastIndexOf('/'))
  const span = SPANS[metric]
  if (!span) return undefined
  const row = a.fundamentals.flatMap((f) => f.metrics).find((m) => m.id === metric)
  if (!row || (row.confidence ?? 1) < SOFT_MEASUREMENT) return undefined
  const from = a.phases.find((p) => p.id === span.from)
  const to = a.phases.find((p) => p.id === span.to)
  const fps = a.quality?.sampledFps
  if (!from || !to || !fps || fps <= 0) return undefined
  const factor = a.stretch?.factor && a.stretch.factor > 0 ? a.stretch.factor : 1
  const seconds = (to.t - from.t) / factor
  if (!(seconds > 0 && seconds < 3)) return undefined
  return { from: span.from, to: span.to, said: span.said, seconds, err: 1 / fps / factor, factor }
}

/** Every graded miss's plan, in card order: the 29 the coverage test counts. */
export function everyMissPlan(): (FixPlan & { metric: string; side: MissSide })[] {
  return Object.keys(METRICS).flatMap((metric) =>
    (['low', 'high'] as const).flatMap((side) => {
      const plan = fixPlanForMiss(metric, side)
      return plan ? [{ ...plan, metric, side }] : []
    }),
  )
}
