import type { TripPoint } from './progress'

/**
 * A season, for an empty Progress to draw (Summit S1.7): six visits two weeks
 * apart, the typical score climbing from 66 to 76 with a wobble, each visit's
 * serves spread as a club player's are. Always said to be an example, on the
 * chart and to a screen reader, and never mixed with a player's own serves.
 */
export function exampleSeason(now: number): TripPoint[] {
  const day = 86_400_000
  return [66, 68, 67, 71, 73, 76].map((overall, i) => ({
    id: `example-${i}`,
    createdAt: now - (5 - i) * 14 * day,
    to: now - (5 - i) * 14 * day,
    overall,
    status: 'fair',
    byArea: {},
    scoringVersion: 0,
    serves: 6,
    low: overall - 7 + (i % 2),
    high: overall + 5 - (i % 3),
  }))
}
