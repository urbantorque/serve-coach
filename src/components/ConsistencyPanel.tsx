import FramePair from './FramePair'
import { Icon } from './primitives'
import { uncalibratedLine } from './statusLabels'
import { FAILED_LINE, useShareState } from './useShareState'
import { readoutOf } from '../lib/analysis/anatomy'
import { STEADY_ENOUGH } from '../lib/analysis/cardNoise'
import {
  consistencyHeadline,
  coverageLine,
  type Consistency,
  type MetricSpread,
  type ServeGap,
  type ServePairFrames,
} from '../lib/analysis/consistency'
import { shareBasketCard } from '../lib/share/reportCard'
import { bestGapLine, gapDeltaLine, type BestGap } from '../lib/progress'

/**
 * How far each measurement travelled across the basket.
 *
 * The bar shows the spread positioned inside the metric's own axis, with the
 * target band behind it — so a wide bar sitting inside the band reads
 * differently from a narrow one sitting outside it, which is exactly the
 * distinction a player needs.
 */
function SpreadRow({ m }: { m: MetricSpread }) {
  const span = m.range[1] - m.range[0] || 1
  const pct = (v: number) => ((Math.max(m.range[0], Math.min(m.range[1], v)) - m.range[0]) / span) * 100
  const left = pct(m.min)
  const width = Math.max(1.5, pct(m.max) - left)
  const bandLeft = pct(m.ideal[0])
  const bandWidth = Math.max(2, pct(m.ideal[1]) - bandLeft)
  const low = readoutOf(m.id, m.min)
  const high = readoutOf(m.id, m.max)
  // Steady, and outside the target on every serve (L1.8). The score is still
  // about repeating, so it stays; its colour does not say "good" about a fault.
  const tone = m.offTarget ? 'fair' : m.status

  return (
    <li className="spread">
      <div className="spread-top">
        <span className="spread-label">{m.label}</span>
        <span className={`spread-score tnum spread-score--${tone}`}>{m.score}</span>
      </div>

      <div className="bar">
        <div className="bar-track" />
        <div className="bar-band" style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }} />
        <div
          className={`spread-fill spread-fill--${tone}`}
          style={{ left: `${left}%`, width: `${width}%` }}
        />
      </div>

      {/* The two ends of the basket, in body language. A player cannot act on
          "varies by 0.14×"; they can act on being told their contact ran from
          head height to full reach across six serves. */}
      <p className="spread-detail">
        {low === high ? (
          <>
            Every serve: {low}
            {m.offTarget && ' · steady, but outside the target'}
          </>
        ) : m.offTarget ? (
          <>
            {low}
            <span className="spread-sep">→</span>
            {high} · outside the target every time
          </>
        ) : (
          <>
            {low}
            <span className="spread-sep">→</span>
            {high}
          </>
        )}
      </p>
    </li>
  )
}

/**
 * How many differences between the best and worst serve are worth printing.
 *
 * Three. The list is here to answer "what did I do differently on the good one",
 * and a player who has just come off court can hold three things. Ranked
 * worst-first by `size`, so the three are the three biggest.
 */
const MAX_DIFFERENCES = 3

/**
 * The best serve against the worst one, in body language.
 *
 * Only differences big enough to be said in different words survive. Two serves
 * can differ by a real number of degrees and still both read "arm dead straight"
 * — printing that pair would be the panel pointing at a difference the player
 * cannot see, act on, or verify by watching their own clip. `readoutOf` is the
 * same vocabulary the spread rows above use, so the two halves of the panel
 * cannot describe one serve in two different ways.
 */
function BestAgainstWorst({ gap }: { gap: ServeGap }) {
  const said = gap.differences
    .map((d) => ({ ...d, best: readoutOf(d.id, d.bestValue), worst: readoutOf(d.id, d.worstValue) }))
    .filter((d) => d.best && d.worst && d.best !== d.worst)
    .slice(0, MAX_DIFFERENCES)

  return (
    <div className="best-worst">
      <span className="t-overline consistency-label">Your best serve compared with your worst</span>

      <p className="best-worst-lead">
        Serve <strong>#{gap.best}</strong> scored <strong className="tnum">{gap.bestScore}</strong>.
        Serve <strong>#{gap.worst}</strong> scored <strong className="tnum">{gap.worstScore}</strong>.
      </p>

      {said.length > 0 ? (
        <ul className="best-worst-list">
          {said.map((d) => (
            <li key={d.id}>
              <span className="best-worst-metric">{d.label}</span>
              <span className="best-worst-pair">
                <span className="best-worst-good">#{gap.best}: {d.best}</span>
                <span className="best-worst-bad">#{gap.worst}: {d.worst}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        /* Worth saying rather than leaving blank. Two serves that score
           differently and do the same measurable things did something this app
           does not measure — where the ball went, most likely — and a player
           who can see the scores differ deserves to be told that rather than
           left to assume the list failed to load. */
        <p className="best-worst-none">
          As far as I can see, those two serves moved the same way. The difference is
          in something I don’t measure.
        </p>
      )}
    </div>
  )
}

/**
 * The two serves, position by position.
 *
 * The stills already carry the tracked skeleton and the angle each position is
 * judged on, drawn on at capture time — so a pair of them is the whole argument
 * without a word of copy. This is the one place in the report where a player can
 * see their own good trophy position next to their own bad one, which is what a
 * coach does with a phone at the net.
 *
 * Absent on any re-opened report, and that is by design rather than an oversight
 * — see `ServePairFrames`. The words above it say the same thing and do survive.
 */
function PairedFrames({ pair }: { pair: ServePairFrames }) {
  return (
    <FramePair
      heading="The same moments, both serves"
      leftCaption={`#${pair.best}`}
      rightCaption={`#${pair.worst}`}
      leftIsBetter
      positions={pair.positions.map((p) => ({
        id: p.id,
        label: p.label,
        left: p.best,
        right: p.worst,
      }))}
    />
  )
}

interface Props {
  consistency: Consistency
  onDismiss: () => void
  /** The two serves as pictures, when the clip they came from is still open. */
  pair?: ServePairFrames
  /** When the clip this basket came from was filmed — stamped on the shared card. */
  createdAt: number
  /**
   * The tightest best-vs-worst gap swept across every basket — see
   * `bestConsistencyGap`. Absent below two baskets, same as every other
   * cross-session record this app states. Whether *this* basket is the one
   * that set it is decided by `bestGapLine` against `createdAt` below, not
   * carried on this value.
   */
  bestGap?: BestGap
  /**
   * How this basket's own gap compared to the one right before it — see
   * `gapDeltaFor`. A different question from `bestGap`: that is the
   * all-time record, this is "since last time". `undefined` for the first
   * basket in the current run, the same floor every cross-basket
   * comparison in this app holds.
   */
  gapDelta?: number
  /** Serves in the clip, when the comparison covered fewer (`coverageLine`, L2.2). */
  clipServes?: number
}

export default function ConsistencyPanel({ consistency: c, onDismiss, pair, createdAt, bestGap, gapDelta, clipServes }: Props) {
  const coverage = clipServes ? coverageLine(c, clipServes) : undefined
  const gapDeltaText = gapDeltaLine(gapDelta)
  const { sharing, trigger: share } = useShareState(() =>
    shareBasketCard(c, createdAt, bestGap && bestGapLine(bestGap, createdAt), gapDeltaText),
  )

  return (
    /*
     * Rung four. The tier rides on the ink colour of the score rather than on a
     * ring or a coloured rule: the report already spends its one big number on
     * the serve score, and a second gauge of the same shape halfway down the
     * page competed with it. A card of context with a heavier edge than the one
     * instruction on the page is the ladder upside down.
     */
    <section className={`consistency consistency--${c.status}`}>
      <div className="consistency-head">
        <span className="t-overline consistency-kicker">How consistent</span>
        <span className="consistency-score">
          <span className="tnum">{c.score}</span>
          <span className="consistency-out-of">/100</span>
        </span>
        <h2 className="t-subhead">Across {c.serves} serves</h2>
        <p>{consistencyHeadline(c)}</p>
      </div>

      {coverage && <p className="note">{coverage}</p>}

      {c.skipped > 0 && (
        <p className="note">
          {c.skipped} {c.skipped === 1 ? 'serve was' : 'serves were'} too unclear to compare and
          {c.skipped === 1 ? ' was' : ' were'} left out.
        </p>
      )}

      {/* The standing heights across these serves disagree by more than one
          camera position and one body plausibly does — someone else may have
          served in this clip. Not a refusal: each serve's own numbers still
          stand, only the comparison between them is in doubt. */}
      {c.possibleHandoff && (
        <p className="note">
          These serves look like they came from people of different heights. If someone else served in this video,
          the comparison below mixes two players.
        </p>
      )}

      <div className="consistency-scores">
        <span className="t-overline consistency-label">Score for each serve</span>
        <div className="consistency-chips">
          {c.overallScores.map((s, i) => (
            <span key={i} className="cchip">
              <em className="tnum">{s}</em>
              {/* The serve's own number in the clip, not its position in this
                  list. A sweep drops a serve it could not read and covers only
                  the last few of a long basket, so numbering by position points
                  the player at the wrong serve in a clip they can count. */}
              <span>#{c.serveNumbers[i] ?? i + 1}</span>
            </span>
          ))}
        </div>
      </div>

      {c.gap && <BestAgainstWorst gap={c.gap} />}

      {/* Readings the engine measures and nothing grades, said only as a change
          between two of these serves — never against a target, because there is
          no target to say them against. `uncalibratedDeltas` has already refused
          any whose confounder could account for the change, so a line here is a
          difference the phone could see and posture cannot explain. */}
      {c.uncalibrated?.map((d) => {
        const line = uncalibratedLine(d.id, d.from, d.to)
        return line ? (
          <p key={d.id} className="consistency-foot">
            {line}
          </p>
        ) : null
      })}

      {/* Since last time, not the all-time record below — see `gapDeltaFor`.
          Absent for the first basket in the current run. */}
      {gapDeltaText && <p className="consistency-foot">{gapDeltaText}</p>}

      {/* A fact about the whole history, not this basket alone — see
          `bestConsistencyGap`. Ungameable the same way the home screen's
          trip streak is: the only way to move this number is to sweep an
          actually tighter basket. */}
      {bestGap && <p className="consistency-foot">{bestGapLine(bestGap, createdAt)}</p>}

      {/* Only when the pictures describe the two serves the words just named.
          A pair left over from a comparison whose gap has since been recomputed
          would put the wrong serve numbers under the wrong images, and the
          numbers are the whole point of showing them. */}
      {pair && c.gap && pair.best === c.gap.best && pair.worst === c.gap.worst ? (
        <PairedFrames pair={pair} />
      ) : (
        c.gap && (
          /*
           * Why the pictures are not here.
           *
           * A player who watched the strip yesterday and opens the same report
           * today finds the words and no images, and silence about it reads as
           * a bug rather than as the trade it is: twelve stills is the largest
           * thing a stored report could carry, in an app that already drops
           * stills from old reports before it drops anything else.
           *
           * Only under a gap, so it appears exactly where something is missing
           * rather than on every report that never had one.
           */
          <p className="pair-absent">
            The pictures need the video, and videos are never saved. The words above
            say what they showed.
          </p>
        )
      )}

      <ul className="spreads">
        {c.metrics.map((m) => (
          <SpreadRow key={m.id} m={m} />
        ))}
      </ul>

      {c.metrics.length > 0 && (
        <p className="consistency-foot">
          {c.weakest && c.weakest.score < STEADY_ENOUGH ? (
            <>A low score means that part of the serve changes every time. Worst first, so the top row is the one to start on.</>
          ) : c.weakest ? (
            <>Every part stayed steady. The least steady part is at the top.</>
          ) : (
            <>Every change here is small enough to be the camera, not you.</>
          )}
        </p>
      )}

      {/* Everything above survives a reopened report with no clip behind it —
          the chips, the best-against-worst words, the wanders-most/holds-
          steadiest lines are all read straight off `Consistency`, never off
          a still. So the card this renders needs nothing this screen might
          not have, which is the whole reason it exists: a coach at the net
          reads what this basket did without opening the app. */}
      {/* `aria-live` so "Preparing…"/"Saved" reaches a screen reader as the
          button's own text changes under it — a plain button gives no such
          announcement on its own, and this state is exactly the kind of
          thing a sighted player already sees change without re-reading the
          whole button. */}
      <button
        className="btn btn--ghost btn--full"
        onClick={() => void share()}
        disabled={sharing === 'working'}
        aria-live="polite"
      >
        <Icon name={sharing === 'done' ? 'check' : 'share'} size={17} />
        {sharing === 'working' ? 'Preparing…' : sharing === 'done' ? 'Saved' : sharing === 'failed' ? FAILED_LINE : 'Share these results'}
      </button>

      <button className="btn btn--ghost btn--full" onClick={onDismiss}>
        Back to this serve
      </button>
    </section>
  )
}
