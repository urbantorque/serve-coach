/**
 * The words beside a fault row on Progress (E2.2), apart from the chart so a
 * test can hold them to the voice lint and to what they may claim.
 */
import { CHECK_SERVES } from './analysis/progressions'
import type { FaultTrend } from './progress'

/**
 * A fault row's one line: how often the fault was gone lately, and what a
 * check needs to move the player up (E2.2), in a player's own words (Teach
 * T3.8). "Gone on 0 of your last 6. A drill check needs 4." read as a code;
 * it says "Still there on all of your last 6 serves. Gone on 4 of 6 in a
 * check moves you up a step." A row never claims a pass: only a check moves
 * a step.
 */
export function faultRowLine(
  gone: number,
  of: number,
  need: number | undefined,
  direction: FaultTrend['direction'],
  step?: FaultTrend['step'],
): string {
  const base =
    gone === 0
      ? of === 1
        ? 'Still there on your last serve'
        : `Still there on all of your last ${of} serves`
      : gone === of
        ? of === 1
          ? 'Gone on your last serve'
          : `Gone on all of your last ${of} serves`
        : `Gone on ${gone} of your last ${of} serves`
  const lately = direction === 'fewer' ? ', and it’s showing up less' : direction === 'more' ? ', and it’s showing up more' : ''
  const up = step ? `moves you up from step ${step.at} of ${step.of}` : 'moves you up a step'
  // Against the check's mark where there is one; else whether it is going.
  if (need === undefined || of < CHECK_SERVES) return `${base}${lately}.${step ? ` You’re on step ${step.at} of ${step.of}.` : ''}`
  return gone >= need ? `${base}. Film a check: ${need} of ${of} like this ${up}.` : `${base}. Gone on ${need} of ${of} in a check ${up}.`
}
