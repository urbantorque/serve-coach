/**
 * A practice session as evidence for the ladder (N1.5).
 *
 * A whole practice's worth of judged serves never reached the ladder,
 * graduation or the week plan: those read saved reports, and a session keeps
 * one small line per serve instead. Two bridges, both pure:
 *
 *   - `sessionEvidence` turns each read line into the judgement-only shape
 *     `judgeServe` reads, timed where the serve was in the session. All of a
 *     session's lines sit inside one trip by the app's own rule, so a session
 *     counts as one trip towards graduation, never as twelve.
 *   - `sessionDrillCheck` holds the session's newest judged serves against the
 *     bar of the fault the player came in drilling, as a trip's check does,
 *     and like it counts nothing for a step serves can't show (Summit S2.5).
 */
import { CHECK_SERVES, isMiss, lastSeverity, progressionFor, rungFor } from '../analysis/progressions'
import type { FlawId } from '../analysis/flaws'
import { SCORING_VERSION } from '../analysis/types'
import type { Session } from '../storage/db'
import { countedStep, type Mark, type TripCheck } from '../tripCheck'
import { drilledFault } from '../weekPlan'
import type { PracticeSession } from './session'

export function sessionEvidence(practice: readonly PracticeSession[]): Session[] {
  return practice.flatMap((p) =>
    p.lines
      .filter((l) => l.status === 'read' && l.judged?.length)
      .map(
        (l) =>
          ({
            id: `${p.id}-serve-${l.number}`,
            createdAt: p.createdAt + Math.round(l.t * 1000),
            // The engine version that read it, so the rubric era is not cut at
            // every session: an unstamped row reads as the legacy version.
            scoringVersion: p.scoringVersion ?? SCORING_VERSION,
            triage: { schema: 1, status: 'ok', injury_risk: [], suppressed_count: 0 },
            diagnosis: {
              flaws: l.judged!.map((flaw) => ({ flaw, detected: l.named?.includes(flaw) ?? false, confidence: 1 })),
            },
          }) as unknown as Session,
      ),
  )
}

export function sessionDrillCheck(
  practice: PracticeSession,
  reports: readonly Session[],
  rungs?: Partial<Record<string, number>>,
  movedAt?: Partial<Record<string, number>>,
): TripCheck | undefined {
  const drilled = drilledFault([...reports], practice.createdAt, rungs)
  // A practice video keeps each serve's faults, not its card rows, so a miss
  // has nothing here to count on (Summit S2.7): its check is on court.
  if (!drilled || isMiss(drilled)) return undefined
  const flaw: FlawId = drilled
  const ladder = progressionFor(flaw)
  if (!ladder) return undefined
  const since = movedAt?.[flaw] ?? -Infinity
  const at = countedStep(flaw, ladder, rungFor(flaw, ladder, rungs, lastSeverity([...reports], flaw)))
  const where = { rung: at.rung, steps: ladder.steps.length, step: ladder.steps[at.rung].name, since: practice.createdAt }
  if (at.self) return { flaw, read: 0, clean: 0, need: ladder.pass, outcome: 'unread', marks: [], self: at.self, ...where }
  const judged = practice.lines
    .filter((l) => l.status === 'read' && l.judged?.includes(flaw) && practice.createdAt + l.t * 1000 >= since)
    .sort((a, b) => a.t - b.t)
    .slice(-CHECK_SERVES)
  if (!judged.length) return undefined
  const named = judged.filter((l) => l.named?.includes(flaw)).length
  const clean = judged.length - named
  const need = ladder.pass
  const outcome: TripCheck['outcome'] =
    clean >= need ? 'passed' : named > CHECK_SERVES - need || judged.length >= CHECK_SERVES ? 'not_yet' : 'unread'
  const marks: Mark[] = judged.map((l) => (l.named?.includes(flaw) ? 'named' : 'clean'))
  return { flaw, read: judged.length, clean, need, outcome, marks, ...where }
}
