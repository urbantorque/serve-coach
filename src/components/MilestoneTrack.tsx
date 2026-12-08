import { Icon } from './primitives'
import { trackCount, trackSummary, type MilestoneTrack } from '../lib/milestones'

/**
 * The milestone track (Summit S1.3, S4.3): each thing the player can reach, as
 * a stop on one line, the reached ones filled and ticked, the closest one
 * ringed in lime, and its own line under the track saying how close it is.
 * Every stop is a test the app already runs (`milestones.ts`); none is
 * reached by a tap.
 *
 * `compact` is the phone's Today (S4.3): the stops as dots and the track in
 * one line, "2 of 4 reached; next: Typical serve 85", where a row of named
 * stops would push the day's plan down a screen.
 */
export default function MilestoneTrackView({ track, compact }: { track: MilestoneTrack; compact?: boolean }) {
  if (compact) {
    return (
      <section className="milestones milestones--compact" aria-label="Milestones">
        <ol className="milestone-dots" aria-hidden="true">
          {track.items.map((m) => (
            <li key={m.id} className={`milestone-dot${m.reached ? ' is-reached' : ''}${m === track.closest ? ' is-next' : ''}`} />
          ))}
        </ol>
        <p className="milestone-line">
          <span className="milestone-line-label">Milestones:</span> {trackSummary(track)}
        </p>
      </section>
    )
  }
  return (
    <section className="milestones" aria-labelledby="milestones-title">
      <div className="milestones-head">
        <h2 className="block-title" id="milestones-title">
          Milestones
        </h2>
        <span className="milestones-count">{trackCount(track)}</span>
      </div>
      <ol className="milestone-track">
        {track.items.map((m) => (
          <li key={m.id} className={`milestone${m.reached ? ' is-reached' : ''}${m === track.closest ? ' is-next' : ''}`}>
            <span className="milestone-stop" aria-hidden="true">
              {m.reached && <Icon name="check" size={14} />}
            </span>
            <span className="milestone-name">
              {m.name}
              <span className="sr-only">{m.reached ? ', reached' : m === track.closest ? ', the closest' : ', ahead'}</span>
            </span>
          </li>
        ))}
      </ol>
      {track.closest && (
        <p className="milestone-line">
          <span className="milestone-line-label">Next:</span> {track.closest.line}
        </p>
      )}
      {!track.closest && track.latest && <p className="milestone-line">{track.latest.line}</p>}
    </section>
  )
}
