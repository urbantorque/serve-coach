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
import { METRICS } from './coaching'
import type { FlawId } from './flaws'
import { LESSONS, type Lesson } from './lessons'
import { MISS_COACHING, missKey, type MissKey } from './missCoaching'
import { drillForMetric, faultForMetric, progressionFor, progressionForMiss, type MissSide, type Progression } from './progressions'
import type { Drill } from './types'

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

/** The plan for one graded miss: a card row, on the side of its band it fell outside. */
export function fixPlanForMiss(metric: string, side: MissSide): FixPlan | undefined {
  const copy = METRICS[metric]
  const fix = copy?.fix[side]
  if (!copy || !fix) return undefined
  const saw = copy.insight[side]
  const ladder = progressionForMiss(metric, side)
  const lesson = lessonForMiss(metric, side)
  const flaw = faultForMetric(metric, side)
  // Keyed by the fault where its ladder coaches the miss, so a rung moved on one is the other's.
  const keyed = flaw && progressionFor(flaw) ? { flaw } : { miss: missKey(metric, side) }
  if (ladder) return { ...keyed, saw, fix, steps: ladder.steps, ladder, lesson }
  return { ...keyed, saw, fix, steps: [drillForMetric(metric, copy.drill, undefined, undefined, side).drill], lesson }
}

/** What a miss costs and what good looks like: its fault's lesson, or its own. */
export function lessonForMiss(metric: string, side: MissSide): Lesson | undefined {
  const flaw = faultForMetric(metric, side)
  return (flaw ? LESSONS[flaw] : undefined) ?? MISS_COACHING[missKey(metric, side)]?.lesson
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
