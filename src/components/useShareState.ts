import { useEffect, useRef, useState } from 'react'

export type SharingState = 'idle' | 'working' | 'done' | 'failed'

/** How a share, save or export came out, as every share function in this app says it. */
export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled' | 'failed'

/** What a share, save or export that failed says, in the place of the button's own words (Summit S1.7). */
export const FAILED_LINE = 'That didn’t work. Try again'

/**
 * The idle/working/done cycle every share button in this app goes through,
 * and the 2.5s "Saved" confirmation window before it reverts to idle.
 *
 * Extracted after three call sites — `Report`, `ConsistencyPanel`,
 * `SeasonShareButton` — turned out to carry this verbatim, not just a
 * similar shape: the same state, the same cleanup-timer dance, the same
 * "only shared/downloaded count as done" rule. A cancel reads as nothing
 * happened; a failure says so (Summit S1.7), and stays said until the next
 * try, where it used to read as nothing happened too. A different question from the `*EverLine` family
 * (declined a shared helper): those three functions shared a sentence
 * *shape* with genuinely different verbs and clauses underneath; these
 * three shared the exact same *logic*, with only which card gets rendered
 * differing between them.
 *
 * The timer is held rather than left to fire blind, for the same reason
 * each call site already held it: a share is often the last thing a player
 * does before leaving the screen it was rendered from, and a `setState`
 * firing after that screen is gone is exactly the kind of warning this
 * pattern exists to avoid.
 */
export function useShareState(share: () => Promise<ShareOutcome>) {
  const [sharing, setSharing] = useState<SharingState>('idle')
  const sharedTimer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(sharedTimer.current), [])

  const trigger = async () => {
    if ((await runShare(share, setSharing)) === 'done') {
      clearTimeout(sharedTimer.current)
      sharedTimer.current = setTimeout(() => setSharing('idle'), 2500)
    }
  }

  return { sharing, trigger }
}

/**
 * One run of the cycle: working, then how it went. A share that throws or
 * rejects is a failure said on the button, never a button left disabled on
 * "Preparing…" (Summit S5.4). Picture cards draw on a canvas, the coach page
 * loads its own chunk, and either can throw before the share sheet opens;
 * before this, the button stayed on "Preparing…" until the screen closed.
 */
export async function runShare(share: () => Promise<ShareOutcome>, set: (state: SharingState) => void): Promise<SharingState> {
  set('working')
  let outcome: ShareOutcome
  try {
    outcome = await share()
  } catch {
    outcome = 'failed'
  }
  const state: SharingState = outcome === 'shared' || outcome === 'downloaded' ? 'done' : outcome === 'failed' ? 'failed' : 'idle'
  set(state)
  return state
}
