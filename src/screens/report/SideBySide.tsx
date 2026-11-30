import { useEffect, useMemo, useRef, useState } from 'react'
import AthleteCanvas from '../../components/AthleteCanvas'
import { Icon } from '../../components/primitives'
import Term from '../../components/Term'
import type { GlossaryId } from '../../lib/glossary'
import type { Analysis, PhaseId } from '../../lib/analysis/types'
import { pictureBody } from '../../lib/figure/pictureBody'
import RevealStage from './RevealStage'
import type { MeasuredSpan } from '../../lib/analysis/fixPlan'
import { frameAfter, spanOf } from '../../lib/figure/realTime'
import { rowParts, swingOf, type Swing } from '../../lib/figure/swing'
import { scrollToShow } from '../../components/usePillInView'
import { PHASE_ORDER, syncedFrame } from '../../lib/figure/syncPhases'
import type { MomentCheck } from '../../lib/lookFor'
import { shortDate } from '../../lib/progress'
import type { Session } from '../../lib/storage/db'

interface Props {
  swing: Swing
  /** The moment the first fix shows at. */
  moment: PhaseId
  /** That moment's name, as the report prints it. */
  label: string
  work: string[]
  racket: 'left' | 'right'
  /** Readouts from this moment, each ticked or crossed by its band. */
  checks: MomentCheck[]
  /** The player's best earlier serve, and the one before this. */
  best?: Session
  last?: Session
  /** The latest earlier serve judged clean of this fault: the target, on their own body (E4.1). */
  good?: Session
  /**
   * The fix's own row at this moment, said in words (Teach T2.1): what this
   * serve did beside what a good one does, from this read's own measurement.
   */
  look?: { label: string; readout: string; target: string }
  /**
   * The read and its clip, live or kept (Teach T2.2): with both, the left
   * picture is the player's own frame at the moment, cropped and painted as
   * the top of the report is. Without, the tracked body, and it says so.
   */
  analysis?: Analysis | Session
  clip?: string
  /**
   * The fix is about time (Teach T2.5): the span it is about, on the serve's
   * clock. The pair then plays in real time from its start, each serve on its
   * own clock, and two bars say each serve's time.
   */
  timing?: MeasuredSpan
  /** A moment chosen elsewhere on the page, to move to (Teach T2.6): the laptop's clip chips. */
  follow?: PhaseId
  /** This pair's own moment chips. Off where the page has one row of them already. */
  chips?: boolean
  /** The serve is someone else's: the sample, or the simulated example. Its footage isn't the player's. */
  sample?: boolean
}

type Beside = 'good' | 'model' | 'best' | 'last'

const PHASE_NAME: Record<PhaseId, string> = {
  ready: 'Ready',
  toss: 'Toss',
  trophy: 'Trophy',
  drop: 'Racket drop',
  contact: 'Contact',
  finish: 'Finish',
}

/** The moments with a meaning a tap away, named where the heading uses them (E3.4). */
const TERM_OF: Partial<Record<PhaseId, GlossaryId>> = { trophy: 'trophy', drop: 'racketDrop' }

const noop = () => {}

/** A label or readout inside a sentence: "Hitting elbow at drop" reads "hitting elbow at drop". */
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** How wide the row's faded edge is (`controls.css`, T3.2). */
const FADE = 32

/** A check row as a button, laid out as the row was, at a thumb's height. */
const CHECK_ROW = { display: 'flex', alignItems: 'flex-start', gap: 9, width: '100%', minHeight: 44, textAlign: 'left' } as const

/** A timing play runs both serves this much slower than life, alike, and holds this long at the end. */
const TIME_RATE = 0.35
const HOLD_SECONDS = 0.3

/** How long one synced play-through takes: slow enough to watch two bodies at once. */
const PLAY_SECONDS = 4

const reducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The player's body beside something to compare it with, at the moment that
 * matters: a real model serve, their own best, or their last. One picture and
 * one choice, and the same scale either side so the difference is the serve.
 */
export default function SideBySide({ swing, moment, label, work, racket, checks, best, last, good, look, analysis, clip, timing, follow, chips = true, sample = false }: Props) {
  // Their own serve that had it right leads, where there is one (E4.1); the model otherwise.
  const [beside, setBeside] = useState<Beside>(good ? 'good' : 'model')
  const [model, setModel] = useState<Swing | null>()
  /** Where the good serve is seen from, matched to the player's own picture. */
  const [view, setView] = useState<string>()
  /*
   * Which moment both bodies stand at, and, while playing, where the two are on
   * one shared timeline (N4.1, `syncPhases.ts`): each serve reaches every phase
   * at the same instant, so what differs is the serve, not its tempo.
   */
  const [at, setAt] = useState<PhaseId>(moment)
  const [playU, setPlayU] = useState<number | null>(null)
  const raf = useRef(0)

  useEffect(() => setAt(moment), [moment])
  /*
   * The lit moment's chip kept clear of the row's faded edge (Teach T3.2): the
   * row scrolls, the page doesn't, and a chip already in view stays put.
   */
  const phasesRow = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = phasesRow.current
    if (!row) return
    const show = () => {
      const pill = row.querySelector<HTMLElement>('.seg-item.is-on')
      if (!pill) return
      const left = pill.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft
      const to = scrollToShow({ scrollLeft: row.scrollLeft, width: row.clientWidth - FADE, scrollWidth: row.scrollWidth }, { left, width: pill.offsetWidth })
      if (to !== undefined) row.scrollTo({ left: to })
    }
    show()
    // Again once the row is laid out: the report's stylesheet loads after it mounts.
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(show) : undefined
    watch?.observe(row)
    return () => watch?.disconnect()
  }, [at])
  /** The check row the player tapped, whose part is lit in place of the fix's (T2.7). */
  const [lit, setLit] = useState<string>()
  useEffect(() => {
    if (!follow) return
    setPlayU(null)
    setAt(follow)
  }, [follow])

  useEffect(() => {
    if (playU === null) return
    const started = performance.now() - playU * playSeconds * 1000
    const tick = (now: number) => {
      const u = (now - started) / (playSeconds * 1000)
      if (u >= 1) {
        setPlayU(null)
        setAt(timed ? timing!.to : 'contact')
        return
      }
      setPlayU(u)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
    // Started once per play; the frame loop owns `playU` from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playU === null])

  useEffect(() => {
    let live = true
    Promise.all([import('../../lib/figure/modelMotion'), import('../../lib/figure/modelView')])
      .then(([{ modelMotion, modelBearingFor }, { viewName }]) => {
        if (!live) return
        // Filmed from where the player's phone stood (Teach T2.3): their body standing ready says where.
        const ready = swing.frames[swing.moments.ready ?? 0]?.image
        const { bearing } = modelBearingFor(racket, ready)
        setView(viewName(bearing))
        const m = modelMotion(racket, bearing)
        setModel(
          m
            ? {
                frames: m.frames,
                moments: Object.fromEntries(m.phases.map((p) => [p.id, p.frame])),
                racket,
              }
            : null,
        )
      })
      .catch(() => live && setModel(null))
    return () => {
      live = false
    }
  }, [racket, swing])

  const goodSwing = useMemo(() => (good ? swingOf(good) : undefined), [good])
  const bestSwing = useMemo(() => (best ? swingOf(best) : undefined), [best])
  const lastSwing = useMemo(() => (last ? swingOf(last) : undefined), [last])

  // Short labels, so four fit on one line of a phone (E4.5); the caption under the figure says the rest.
  // Each says what it is (Teach T2.1): the model is a good serve, and its caption says it is a lab's.
  const options: { id: Beside; label: string; swing?: Swing | null; caption?: string; heading: string }[] = [
    ...(goodSwing && good
      ? [{ id: 'good' as const, label: 'Done right', swing: goodSwing, caption: `Yours, ${shortDate(good.createdAt)}, without this fault`, heading: 'when you had it right' }]
      : []),
    { id: 'model', label: 'A good serve', swing: model, caption: `A good serve, from a lab${view ? `, ${view}` : ''}`, heading: 'a good serve' },
    ...(bestSwing ? [{ id: 'best' as const, label: 'Your best', swing: bestSwing, caption: best ? `Your best, ${shortDate(best.createdAt)}` : undefined, heading: 'your best serve' }] : []),
    ...(lastSwing && last?.id !== best?.id
      ? [{ id: 'last' as const, label: 'Your last', swing: lastSwing, caption: last ? `Your last, ${shortDate(last.createdAt)}` : undefined, heading: 'your last serve' }]
      : []),
  ]
  const chosen = options.find((o) => o.id === beside) ?? options[0]
  // A fix about time (T2.5): the other serve's time over the same span, on its own clock.
  const otherSpan = timing && chosen.swing ? spanOf(chosen.swing, timing.from, timing.to) : undefined
  const otherErr = chosen.swing && chosen.swing.frames.length > 1 ? chosen.swing.frames[1].t - chosen.swing.frames[0].t : undefined
  const timed = Boolean(timing && otherSpan)
  const playSeconds = timed ? (Math.max(timing!.seconds, otherSpan!) + HOLD_SECONDS) / TIME_RATE : PLAY_SECONDS
  const name = at === moment ? label.toLowerCase() : PHASE_NAME[at].toLowerCase()
  const frameOf = (s: Swing, factor = 1) =>
    playU === null
      ? (s.moments[at] ?? 0)
      : timed
        ? frameAfter(s, timing!.from, timing!.to, playU * playSeconds * TIME_RATE, factor)
        : Math.round(syncedFrame(s.moments, playU))
  const phases = PHASE_ORDER.filter((p) => swing.moments[p] !== undefined)
  const canPlay = !reducedMotion() && !!chosen.swing
  /*
   * The player's own footage on the left, held at the moment (T2.2): where the
   * clip is on the device and the read places the body on it. While both
   * serves play together, the tracked body moves with the other one.
   */
  const footage = Boolean(clip && analysis && playU === null && pictureBody(analysis, at))
  const fit = { height: 0.66, feet: 0.93, across: 0.5 }
  /*
   * One picture, one idea (E2.5): at the fix's moment, the part is coral on
   * you, what I saw, and lime on the model, where to get to (DESIGN.md: coral
   * and lime as "from this, to that", on two bodies, never both on one). The
   * model only: a best or last serve of the player's own may still have the
   * fault, and lime on it would say otherwise. And only when both bodies are
   * drawn for the same racket hand, so the part lit is the same part.
   */
  // And on the player's own serve judged clean of this very fault (E4.1): there, lime is true.
  // The part lit: a tapped check row's, or the fix's (T2.7).
  const shown = lit ? rowParts(lit, swing.racket) : work
  const pair = at === moment && playU === null && shown.length > 0 && (chosen.id === 'model' || chosen.id === 'good') && chosen.swing?.racket === swing.racket

  return (
    <section className="side" aria-labelledby="side-title">
      <h2 className="t-headline" id="side-title">
        Your {TERM_OF[at] ? <Term id={TERM_OF[at]!}>{name}</Term> : name} next to {chosen.heading}
      </h2>
      {/* What to look at, from this serve's own reading, beside a serve that has it right (T2.1). */}
      {look && at === moment && playU === null && (chosen.id === 'model' || chosen.id === 'good') && (
        <p className="side-note">
          <strong>Look at {lower(look.label)}.</strong> Yours: {lower(look.readout)}. A good serve: {lower(look.target)}.
        </p>
      )}
      <div className="side-pair">
        <figure className="side-cell">
          <div className="side-stage">
            {footage ? (
              <RevealStage
                key={`${at}-${lit ?? ''}`}
                analysis={analysis!}
                swing={swing}
                videoUrl={clip}
                moment={at}
                work={at === moment ? shown : []}
                reveal={false}
                onSettled={noop}
                label={`Your ${name}, from your own video`}
              />
            ) : (
              <AthleteCanvas swing={swing} mode="pose" at={frameOf(swing, timing?.factor)} work={at === moment ? shown : undefined} fit={fit} label={`Your ${name}, as the tracked body`} />
            )}
          </div>
          <figcaption>{footage ? (sample ? 'This serve, from its video' : 'You, from your video') : clip ? 'You, as tracked' : 'You'}</figcaption>
        </figure>
        <figure className="side-cell">
          <div className="side-stage">
            {chosen.swing ? (
              <AthleteCanvas
                swing={chosen.swing}
                mode="pose"
                at={frameOf(chosen.swing)}
                work={pair ? shown : undefined}
                teach={pair}
                fit={fit}
                label={`${chosen.caption ?? 'The other serve'}, at the ${name}`}
              />
            ) : (
              <div className="side-wait" aria-busy={chosen.swing === undefined} />
            )}
          </div>
          <figcaption>{chosen.caption}</figcaption>
        </figure>
      </div>
      {/* Each serve's time over the span the fix is about, on its own clock (T2.5). */}
      {timed && (
        <div className="side-times" aria-label={`${timing!.said}: you about ${timing!.seconds.toFixed(2)} s, ${chosen.label.toLowerCase()} about ${otherSpan!.toFixed(2)} s`}>
          <p className="side-note">
            <strong>{timing!.said}</strong>
          </p>
          {[
            { who: 'You', seconds: timing!.seconds, err: timing!.err, colour: 'var(--work)' },
            { who: chosen.label, seconds: otherSpan!, err: otherErr, colour: 'var(--lime)' },
          ].map((row) => (
            <p className="side-note" key={row.who}>
              <span
                aria-hidden="true"
                style={{ display: 'block', height: 8, marginBottom: 4, borderRadius: 4, background: row.colour, width: `${(100 * row.seconds) / Math.max(timing!.seconds, otherSpan!)}%` }}
              />
              {row.who}: about {row.seconds.toFixed(2)} s{row.err ? `, give or take ${row.err.toFixed(2)} s` : ''}
            </p>
          ))}
        </div>
      )}
      {pair && (
        <p className="side-note">
          {chosen.id === 'good' ? 'Coral is what I saw on this serve. Lime is the same part on your own serve that had it right.' : 'Coral is what I saw on you. Lime is where to get to.'}
        </p>
      )}

      <div className="side-play">
        {canPlay && (
          <button
            type="button"
            className="side-play-btn"
            aria-label={playU !== null ? 'Pause both serves' : timed ? 'Play both serves in real time' : 'Play both serves together'}
            onClick={() => setPlayU(playU !== null ? null : 0)}
          >
            <Icon name={playU !== null ? 'pause' : 'play'} size={18} />
          </button>
        )}
        {chips && (
          <div className="seg side-phases" role="group" aria-label="Moment to compare" ref={phasesRow}>
            {phases.map((p) => (
              <button
                key={p}
                type="button"
                className={`seg-item${playU === null && p === at ? ' is-on' : ''}`}
                aria-pressed={playU === null && p === at}
                onClick={() => {
                  setPlayU(null)
                  setAt(p)
                }}
              >
                {PHASE_NAME[p]}
              </button>
            ))}
          </div>
        )}
      </div>

      {options.length > 1 && <p className="side-note">Compare it with:</p>}
      {options.length > 1 && (
        <div className="seg side-choice" role="group" aria-label="Compare your serve with">
          {options.map((o) => (
            <button key={o.id} type="button" className={`seg-item${o.id === chosen.id ? ' is-on' : ''}`} aria-pressed={o.id === chosen.id} onClick={() => setBeside(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
      )}

      {checks.length > 0 && at === moment && playU === null && (
        <ul className="side-checks">
          {checks.map((c) => (
            <li key={c.id} className={c.inBand ? 'is-in' : 'is-out'}>
              {/* A check shows its part on both bodies (Teach T2.7): a tap lights it, a second puts the fix's back. */}
              <button type="button" style={CHECK_ROW} aria-pressed={lit === c.id} onClick={() => setLit(lit === c.id ? undefined : c.id)}>
                <span className="side-mark">
                  <Icon name={c.inBand ? 'check' : 'close'} size={13} />
                </span>
                <span className="sr-only">{c.inBand ? 'On target:' : 'Off target:'}</span>
                <span>
                  <strong>{c.label}</strong> {c.readout}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {chosen.id === 'model' && <p className="side-note">The good serve is a real one, captured in a lab: one to learn from, not the only right one.</p>}
    </section>
  )
}
