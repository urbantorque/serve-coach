import { clipIdOf } from './storage/sessionKey'
import type { Session } from './storage/db'

/**
 * The serve the Studio opens (Summit S1.6): the newest with a picture to work
 * on, a clip kept on this device or a stored swing, so the studio's tools
 * have something under them. With neither anywhere, the newest serve, as
 * before.
 */
export function studioServe(sessions: readonly Session[], kept: (s: Session) => boolean): Session | undefined {
  const newest = [...sessions].sort((a, b) => b.createdAt - a.createdAt)
  return newest.find((s) => kept(s) || Boolean(s.track)) ?? newest[0]
}

/** The same, with the clips kept on this device read first. Loaded with the tap, not the app. */
export async function openStudio(sessions: readonly Session[]): Promise<Session | undefined> {
  const store = await import('./storage/clipStore').catch(() => undefined)
  const kept = (await store?.keptClips().catch(() => [])) ?? []
  const have = new Set(kept.map((c) => c.id))
  return studioServe(sessions, (s) => have.has(clipIdOf(s.id)))
}
