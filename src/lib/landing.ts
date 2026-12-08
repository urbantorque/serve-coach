/**
 * Where in the box the player's serves land, from their own taps (Summit
 * S4.6): down the T, at the body, or wide, by serve number and type.
 *
 * Never seen: the camera films the server, not the bounce, so every count
 * here is a tap, said so once on the screen. A tap of where in the box is
 * kept only on a serve tapped in (`withServeTag`), and a refused report's tap
 * counts nowhere, as its outcome doesn't.
 *
 * A group is drawn once it has `MIN_OUTCOMES_FOR_RATE` taps, the floor every
 * in-rate keeps: below it, three serves to the T is an anecdote.
 */
import { SERVE_TYPE_SPECS } from './analysis/coachingCore'
import { MIN_OUTCOMES_FOR_RATE, typeOf } from './progress'
import { SERVE_NUMBER_LABEL } from './serveTagCopy'
import type { ServePlacement, ServeTag, Session } from './storage/db'
import type { ServeType } from './storage/prefs'

export interface LandingGroup {
  /** First or second, when the player said; otherwise every serve of the type. */
  serveNumber?: 1 | 2
  type: ServeType
  counts: Record<ServePlacement, number>
  total: number
}

export function landingSplit(sessions: readonly Session[], tags: readonly ServeTag[]): LandingGroup[] {
  const typeOfId = new Map(sessions.filter((s) => s.triage?.status !== 'rejected').map((s) => [s.id, typeOf(s)]))
  const groups = new Map<string, LandingGroup>()
  for (const t of tags) {
    const type = typeOfId.get(t.id)
    if (!t.placement || t.outcome !== 'in' || !type) continue
    const key = `${t.serveNumber ?? 0}/${type}`
    const g = groups.get(key) ?? { ...(t.serveNumber ? { serveNumber: t.serveNumber } : {}), type, counts: { wide: 0, body: 0, t: 0 }, total: 0 }
    g.counts[t.placement] += 1
    g.total += 1
    groups.set(key, g)
  }
  const order = (g: LandingGroup) => g.serveNumber ?? 3
  return [...groups.values()].filter((g) => g.total >= MIN_OUTCOMES_FOR_RATE).sort((a, b) => order(a) - order(b) || b.total - a.total)
}

/** A box's caption: "First serves, flat · 12 taps". */
export function landingLabel(g: LandingGroup): string {
  return `${g.serveNumber ? `${SERVE_NUMBER_LABEL[g.serveNumber]}s` : 'All serves'}, ${SERVE_TYPE_SPECS[g.type].word} · ${g.total} taps`
}
