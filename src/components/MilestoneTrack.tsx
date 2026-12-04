import { Icon } from './primitives'
import { trackCount, type MilestoneTrack } from '../lib/milestones'

/**
 * The milestone track (Summit S1.3, S4.3): each thing the player can reach, as
 * a stop on one line, the reached ones filled and ticked, the closest one
 * ringed in lime, and its own line under the track saying how close it is.
 * Every stop is a test the app already runs (`milestones.ts`); none is
 * reached by a tap.
 */
export default function MilestoneTrackView({ track }: { track: MilestoneTrack }) {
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
          <span className="milestone-line-label">Closest:</span> {track.closest.line}
        </p>
      )}
      {!track.closest && track.latest && <p className="milestone-line">{track.latest.line}</p>}
    </section>
  )
}
