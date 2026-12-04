/**
 * A drill's ladder as numbered rungs (Summit S1.2, where S2.2 starts): the
 * steps done, the one the player is on, lit, and the ones to come. It is a
 * picture of where they are, so it is hidden from a screen reader: the words
 * beside it already say "step 2 of 5".
 */
export default function LadderStrip({ count, at }: { count: number; at: number }) {
  return (
    <span className="rungs" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`rung${i < at ? ' is-done' : i === at ? ' is-now' : ''}`}>
          {i + 1}
        </span>
      ))}
    </span>
  )
}
