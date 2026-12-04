import { useEffect, useState } from 'react'
import { missLaddersReady } from '../lib/analysis/progressions'

/**
 * Whether the misses' ladders are in (Summit S2.7), asking for them once.
 *
 * Their coaching is the report's chunk, which the first screen's budget can't
 * carry, so Today shows a miss's stored step at once and its whole road once
 * this lands. A screen puts the flag in its memos so the road is worked out
 * again when it does.
 */
export function useMissLadders(): boolean {
  const [ready, setReady] = useState(missLaddersReady)
  useEffect(() => {
    if (ready) return
    let live = true
    import('../lib/analysis/fixPlan')
      .then(() => live && setReady(true))
      // Offline before it was ever fetched: the stored steps stand.
      .catch(() => {})
    return () => {
      live = false
    }
  }, [ready])
  return ready
}
