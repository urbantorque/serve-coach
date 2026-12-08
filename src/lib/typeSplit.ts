/**
 * Each serve type the player hits, side by side (Summit S4.2): its score, how
 * often it went in, and how fast it goes.
 *
 * A serve's type is told, never read from the video (the review measured flat
 * against kick inside the body's noise), so this is a split of the player's own
 * telling: the type each report was judged as, which is their usual unless they
 * changed it in one tap. Each column keeps its own rules:
 * - the score is the latest session's typical score on that type's own bands
 *   (`buildProgress` for the type), never set against another type's;
 * - the in-rate is from the player's taps, once there are enough
 *   (`inRateByType`);
 * - the speed is the latest session's typical first serve of that type
 *   (`speedByType`), with "about" wherever it is said.
 *
 * Only with two types or more: with one, the rest of Progress is already it.
 */
import { SERVE_TYPE_SPECS } from './analysis/coachingCore'
import { buildProgress, inRateByType, typeOf, type InRate } from './progress'
import { speedByType, type SpeedSummary } from './speedTrend'
import type { ServeTag, Session } from './storage/db'
import type { TripRecord } from './storage/ledger'
import type { ServeType } from './storage/prefs'

export interface TypeRow {
  type: ServeType
  /** Saved serves judged as this type. */
  serves: number
  /** The latest session's typical score, on this type's bands. */
  score?: number
  /** Where they landed, from the player's taps, once there are enough. */
  inRate?: InRate
  /** The latest session's typical first serve of this type, when it was read. */
  speed?: SpeedSummary
}

export function typeSplit(sessions: Session[], tags: readonly ServeTag[], ledger: readonly TripRecord[] = []): TypeRow[] {
  const kept = sessions.filter((s) => s.triage?.status !== 'rejected')
  const types = [...new Set(kept.map(typeOf))]
  if (types.length < 2) return []
  const rates = inRateByType(kept, tags)
  const speeds = speedByType(kept, tags)
  return types
    .map((type) => {
      const own = kept.filter((s) => typeOf(s) === type)
      const form = buildProgress(own, type, ledger.filter((r) => r.serveType === type))
      const inRate = rates.find((r) => r.serveType === type)
      const speed = speeds.find((t) => t.type === type)?.trips.at(-1)
      return { type, serves: own.length, ...(form ? { score: form.latestTrip.overall } : {}), ...(inRate ? { inRate } : {}), ...(speed ? { speed } : {}) }
    })
    .sort((a, b) => b.serves - a.serves)
}

/** A serve type as a title, such as Kick. */
export function typeTitle(t: ServeType): string {
  const word = SERVE_TYPE_SPECS[t].word
  return word.charAt(0).toUpperCase() + word.slice(1)
}
