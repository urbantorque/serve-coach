import type { ReactNode } from 'react'
import type { Refusal } from '../../lib/analysis/verdict'
import { refusalPicture } from '../../lib/refusalPicture'
import RefusalDiagram from '../../components/RefusalDiagram'
import { Icon } from '../../components/primitives'

/**
 * A clip too hard to read, as its own screen (Summit S1.7).
 *
 * It was the report with its numbers held back and this serve's figure at
 * contact on top, a figure drawn from the very numbers it said not to trust.
 * Now the picture is the fix: where the phone goes, all of you in the
 * picture, or why slow motion and light (`RefusalDiagram`), the same picture
 * the court screen draws. Then why, in words, and one action: film it again.
 * On a laptop, the picture on the left and the words and the action on the
 * right. The numbers stay one quiet tap away, as before.
 */
export default function Refused({
  refusal,
  topbar,
  onOverride,
  onFilmAgain,
}: {
  refusal: Refusal
  topbar: ReactNode
  onOverride: () => void
  onFilmAgain: () => void
}) {
  const kind = refusalPicture(refusal.reason)
  return (
    <div className="screen report" data-screen="refused">
      {topbar}
      <section className="refusal">
        {kind && (
          <figure className="refusal-picture">
            <RefusalDiagram kind={kind} />
          </figure>
        )}
        <div className="refusal-body">
          <span className="t-overline refusal-label">No score for this clip</span>
          <h1 className="t-display">{refusal.title}</h1>
          <ul className="refusal-hints">
            {refusal.hints.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <p className="refusal-note">I measured this video, but the footage was too hard to see for me to trust the numbers.</p>
          <button className="link-btn link-btn--quiet" onClick={onOverride}>
            Show me the numbers anyway
          </button>
        </div>
      </section>
      <div className="report-bar">
        <button className="btn btn--primary btn--big report-bar-main" onClick={onFilmAgain}>
          <Icon name="camera" size={20} />
          Film it again
        </button>
      </div>
    </div>
  )
}
