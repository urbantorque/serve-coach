/**
 * What the viewfinder's record button and the line under it say, in each state
 * (Summit S5.3): pure, so every state is read in a test without a camera.
 */
import { deviceNoun } from '../device'
import { MAX_PRACTICE_SECONDS } from './practice'

/** What the record button says to a screen reader. */
export function recordLabel({ recording, counting, practice, handsFree }: { recording: boolean; counting: boolean; practice: boolean; handsFree: boolean }): string {
  if (recording) return practice ? 'Stop and check this practice' : 'Stop and check this serve'
  if (counting) return 'Cancel the countdown'
  return practice ? 'Record a whole practice' : handsFree ? 'Start hands-free' : 'Record the serve'
}

/** The line under the viewfinder's buttons. */
export function filmFoot({
  warming,
  recording,
  practice,
  handsFree,
  serveCount,
}: {
  warming: boolean
  recording: boolean
  practice: boolean
  handsFree: boolean
  serveCount: number
}): string {
  if (warming) return 'The coach needs this to check any video. It only downloads once.'
  if (recording && practice) return `Recording your practice. Serve as many as you like, then stop (up to ${MAX_PRACTICE_SECONDS / 60} minutes).`
  if (recording && handsFree) return `Recording. Serve, and I stop by myself once ${serveCount === 1 ? 'the serve is' : `${serveCount} serves are`} over.`
  if (recording) return 'Recording. Serve, then stop.'
  return `Nothing records until you press record. Your video stays on this ${deviceNoun()}.`
}
