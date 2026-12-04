import { CHECK_SERVES } from '../lib/analysis/progressions'
import { marksLabel, type Mark } from '../lib/tripCheck'

/**
 * A drill check's serves as six dots (Summit S2.5), oldest first, as Progress
 * reads them: green where the fault was gone, filled grey where it was still
 * there, and rings for the ones still to film. They replaced "Film 5 more
 * serves", a count to work out between serves from the fence.
 */
export default function CheckDots({ marks }: { marks: readonly Mark[] }) {
  return (
    <span className="check-dots" role="img" aria-label={marksLabel(marks)}>
      {Array.from({ length: CHECK_SERVES }, (_, i) => (
        <i key={i} className={marks[i] === 'clean' ? 'is-clean' : marks[i] === 'named' ? 'is-named' : undefined} />
      ))}
    </span>
  )
}
