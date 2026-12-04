import { FAILED_LINE, type SharingState } from '../../components/useShareState'
import { Icon } from '../../components/primitives'
import { deviceNoun } from '../../lib/device'

interface Props {
  card: SharingState
  onCard: () => void
  coach: SharingState
  onCoach: () => void
  /** Offered where the browser can record, and there is a body to play. */
  clip?: SharingState
  onClip?: () => void
  /** The coach's page is part of Plus, and this player does not have it (N6.4). */
  coachPlus?: boolean
}

/**
 * Sharing as one choice, behind one button.
 *
 * The report used to end on three stacked exits. This is what each of the other
 * two became: pick who it is for, and only then does anything get made. Nothing
 * leaves the phone until the player picks where it goes in their own share sheet.
 */
export default function ShareChoice({ card, onCard, coach, onCoach, clip, onClip, coachPlus }: Props) {
  return (
    <div className="share-choice">
      <button className="share-option" onClick={onCard} disabled={card === 'working'}>
        <span className="share-option-mark">
          <Icon name={card === 'done' ? 'check' : 'trophy'} size={22} />
        </span>
        <span>
          <strong>{card === 'working' ? 'Preparing…' : card === 'done' ? 'Saved' : card === 'failed' ? FAILED_LINE : 'A picture of this serve'}</strong>
          <span>To send to a friend.</span>
        </span>
      </button>
      {onClip && (
        <button className="share-option" onClick={onClip} disabled={clip === 'working'}>
          <span className="share-option-mark">
            <Icon name={clip === 'done' ? 'check' : 'film'} size={22} />
          </span>
          <span>
            <strong>{clip === 'working' ? 'Making your clip…' : clip === 'done' ? 'Saved' : clip === 'failed' ? FAILED_LINE : 'A slow-motion clip'}</strong>
            <span>{clip === 'working' ? 'It records as it plays, about ten seconds.' : 'An animated drawing of your swing, so your video stays private.'}</span>
          </span>
        </button>
      )}
      <button className="share-option" onClick={onCoach} disabled={coach === 'working'}>
        <span className="share-option-mark">
          <Icon name={coach === 'done' ? 'check' : 'target'} size={22} />
        </span>
        <span>
          <strong>{coach === 'working' ? 'Preparing…' : coach === 'done' ? 'Ready to send' : coach === 'failed' ? FAILED_LINE : 'A page for my coach'}</strong>
          <span>{coachPlus ? 'Part of Plus: every measurement, the plan, and what to look at.' : 'Every measurement, the plan, and what to look at.'}</span>
        </span>
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {[card, clip, coach].includes('working') ? 'Preparing' : [card, clip, coach].includes('done') ? 'Ready' : [card, clip, coach].includes('failed') ? FAILED_LINE : ''}
      </p>
      <p className="sheet-note">Nothing leaves your {deviceNoun()} until you choose where it goes.</p>
    </div>
  )
}
