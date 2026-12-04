import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Phase, PhaseId } from '../lib/analysis/types'
import type { Swing } from '../lib/figure/swing'
import type { StudioMark } from '../lib/storage/db'
import { LOOK_FOR } from '../lib/lookFor'
import { canRecordClip, exportStill, recordStudioClip } from '../lib/studioStill'
import AthleteCanvas from './AthleteCanvas'
import PlayerControls, { type WatchRate } from './PlayerControls'
import { Icon } from './primitives'
import { STUDIO_KEYS, STUDIO_SHORTCUTS, useStudio } from './useStudio'
import { StudioMarks, StudioRow } from './Studio'

/** An earlier serve's kept clip, to play beside this one. */
export interface KeptPane {
  /** What the caption says: "Your best", "Your last, 3 Nov". */
  label: string
  url: string
  phases: Phase[]
  aspect?: number
}

interface Props {
  /** A moment chosen on this player's own chips, for the page to follow (Teach T2.6). */
  onMoment?: (id: PhaseId) => void
  /** This serve's kept clip, as an object URL. */
  url: string
  phases: Phase[]
  /** Width over height, so the box holds its shape before the video's first frame arrives. */
  aspect?: number
  /** Earlier serves whose clips were kept too, best first (`compareSet`). */
  others?: KeptPane[]
  /** Four up is offered: a Plus player with at least two earlier clips kept. */
  four?: boolean
  /** The player's racket side, for the model serve that fills an empty fourth pane. */
  racket?: 'left' | 'right'
  /** What was drawn on this serve in the studio (E1.2), shown over the clip. */
  marks?: StudioMark[]
  /** Where a new mark is kept: with `tools`, this clip takes drawing too (Summit S1.6). */
  onMarks?: (marks: StudioMark[]) => void
  /** The studio's tools, zoom and keys: a laptop's studio. */
  tools?: boolean
  /** When the serve was filed, for a saved still's name. */
  filedAt?: number
}

/**
 * The model's pane, framed as a kept clip is. Inline, because the report's
 * stylesheets are at their budget and this shows only in four up.
 */
const MODEL_PANE = {
  position: 'relative',
  overflow: 'hidden',
  width: '100%',
  borderRadius: 'var(--r-md)',
  border: '1px solid var(--hairline)',
  background: 'var(--stage)',
} as const

/** Where every clip starts when played together: just before the toss. */
const LEAD_SECONDS = 0.3
/** One step of the arrow keys: a frame at thirty a second, as most phones film. */
const FRAME = 1 / 30

/**
 * A reopened report's own video, kept on this device (D6.4).
 *
 * The real clip, not the tracked body: a kept video carries what a skeleton
 * cannot — the ball, the racket, the court. The moments seek to where the
 * report read them, on the file's own clock, which is the clock the report's
 * keyframes are stored on.
 *
 * Played with the app's own controls, not the browser's (Summit S1.6): the
 * same play, speed, frame step, track and moments as the live read, and on a
 * laptop the studio's tools over it, so a serve reopened later has what it
 * had the day it was read.
 *
 * Beside earlier serves whose clips were kept too: two up, this and the best,
 * or four up in the studio (Apex E), this beside the best, the last and one
 * from about a month before. Every clip moves together: play, the speed, a
 * frame step and a moment move all of them, and "Play all from the toss"
 * starts each just before its own toss, so the same moment of every serve is
 * on screen at once. A fourth pane with no clip to fill it holds the model
 * serve at the chosen moment.
 */
export default function KeptVideo({ url, phases, aspect, others = [], four = false, racket = 'right', marks, onMarks, tools = false, filedAt = 0, onMoment }: Props) {
  const shape = (a?: number) => (a && Number.isFinite(a) ? { aspectRatio: String(a) } : undefined)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const fourUp = four && others.length >= 2
  const [layout, setLayout] = useState<'two' | 'four'>('two')
  const wide = fourUp && layout === 'four'
  const panes: KeptPane[] = [{ label: 'This serve', url, phases, aspect }, ...(wide ? others.slice(0, 3) : others.slice(0, 1))]
  const single = panes.length === 1
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState<WatchRate>(0.5)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [natural, setNatural] = useState<number>()
  const picture = aspect && Number.isFinite(aspect) ? aspect : (natural ?? 16 / 9)
  // The moment nearest the clip's place, as the live player shows it: it follows play, a step and the track.
  const held: PhaseId = phases.length ? phases.reduce((a, p) => (Math.abs(p.t - time) < Math.abs(a.t - time) ? p : a)).id : 'contact'
  const studio = useStudio({ aspect: picture, marks, onMarks, time, on: tools && single, surface: root })

  // The model serve, only when a fourth pane needs it, and only then loaded.
  const needsModel = wide && panes.length < 4
  const [model, setModel] = useState<Swing>()
  useEffect(() => {
    if (!needsModel || model) return
    let gone = false
    void import('../lib/figure/modelMotion').then(({ modelMotion }) => {
      const m = modelMotion(racket)
      if (m && !gone) setModel({ frames: m.frames, moments: Object.fromEntries(m.phases.map((p) => [p.id, p.frame])), racket })
    })
    return () => {
      gone = true
    }
  }, [needsModel, model, racket])

  // Every clip at the chosen speed, a pane that arrives later included.
  useEffect(() => {
    for (const v of videos.current) if (v) v.playbackRate = rate
  }, [rate, panes.length])

  const each = (fn: (v: HTMLVideoElement, p: KeptPane) => void) =>
    panes.forEach((p, i) => {
      const v = videos.current[i]
      if (v) fn(v, p)
    })

  const choose = (id: PhaseId) => {
    each((v, p) => {
      const t = p.phases.find((x) => x.id === id)?.t
      if (t === undefined) return
      v.pause()
      v.currentTime = t
    })
    onMoment?.(id)
  }
  const toggle = () => {
    if (playing) each((v) => v.pause())
    else each((v) => void v.play().catch(() => undefined))
  }
  const step = (by: 1 | -1) =>
    each((v) => {
      v.pause()
      v.currentTime = Math.max(0, v.currentTime + by * FRAME)
    })

  const tossOf = (ps: Phase[]) => ps.find((p) => p.id === 'toss')?.t ?? ps[0]?.t ?? 0
  const playTogether = () => {
    each((v, p) => {
      v.pause()
      v.currentTime = Math.max(0, tossOf(p.phases) - LEAD_SECONDS)
    })
    each((v) => void v.play().catch(() => undefined))
  }

  /** The lead clip's place, on its track: through `--played`, as the other players draw it. */
  const showTime = (v: HTMLVideoElement) => {
    setTime(v.currentTime)
    if (length) track.current?.style.setProperty('--played', String(Math.min(1, v.currentTime / length)))
  }
  const scrubAt = (clientX: number) => {
    const el = track.current
    const v = videos.current[0]
    if (!el || !v || !length) return
    const r = el.getBoundingClientRect()
    v.pause()
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * length
  }

  const onKeyDown = (e: KeyboardEvent) => {
    // Space belongs to a focused button, as on the other players.
    if (e.key === ' ' && (e.target as HTMLElement).closest('button')) return
    if (studio.onKey(e)) return
    const digit = Number(e.key)
    if (digit >= 1 && digit <= phases.length) {
      e.preventDefault()
      choose(phases[digit - 1].id)
      return
    }
    const keys: Record<string, () => void> = {
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      ' ': toggle,
      j: () => step(-1),
      k: toggle,
      l: () => step(1),
    }
    const act = keys[e.key]
    if (act) {
      e.preventDefault()
      act()
    }
  }

  /** The lead clip reports for all of them: playing, where it is, how long. */
  const lead = (i: number) =>
    i === 0
      ? {
          onPlay: () => setPlaying(true),
          onPause: () => setPlaying(false),
          onTimeUpdate: (e: React.SyntheticEvent<HTMLVideoElement>) => showTime(e.currentTarget),
          onSeeked: (e: React.SyntheticEvent<HTMLVideoElement>) => showTime(e.currentTarget),
          onLoadedMetadata: (e: React.SyntheticEvent<HTMLVideoElement>) => {
            const v = e.currentTarget
            v.playbackRate = rate
            if (Number.isFinite(v.duration)) setLength(v.duration)
            if (v.videoWidth && v.videoHeight) setNatural(v.videoWidth / v.videoHeight)
          },
        }
      : {
          onLoadedMetadata: (e: React.SyntheticEvent<HTMLVideoElement>) => {
            e.currentTarget.playbackRate = rate
          },
        }

  // Four clips one above the other two would run off a laptop's screen.
  const fit = wide ? { maxHeight: '36svh' } : undefined
  const heldLabel = phases.find((p) => p.id === held)?.label ?? 'contact'

  return (
    <div
      className="kept player"
      ref={root}
      tabIndex={0}
      onKeyDown={onKeyDown}
      role="group"
      aria-keyshortcuts={`ArrowLeft ArrowRight J K L Space 1 2 3 4 5 6${tools && single ? ` ${STUDIO_SHORTCUTS}` : ''}`}
      aria-label={`Your serve’s video. Left and right arrows step one frame, space plays, number keys jump to each key position.${tools && single ? ` ${STUDIO_KEYS}` : ''}`}
    >
      {fourUp && (
        <div className="kept-actions kept-layout" role="group" aria-label="How many serves to show">
          <button className="chip chip--button" aria-pressed={layout === 'two'} onClick={() => setLayout('two')}>
            Two up
          </button>
          <button className="chip chip--button" aria-pressed={layout === 'four'} onClick={() => setLayout('four')}>
            Four up
          </button>
        </div>
      )}
      {!single ? (
        <div className="kept-pair">
          {panes.map((p, i) => (
            <figure className="kept-one" key={`${i}-${p.url}`}>
              <video
                ref={(el) => {
                  videos.current[i] = el
                }}
                src={p.url}
                playsInline
                preload="metadata"
                muted={i > 0}
                onClick={toggle}
                style={{ ...shape(p.aspect), ...fit }}
                {...lead(i)}
              />
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
          {needsModel && (
            <figure className="kept-one">
              <div style={{ ...MODEL_PANE, ...(shape(aspect) ?? { aspectRatio: '4 / 3' }), ...fit }}>
                {model && (
                  <AthleteCanvas
                    swing={model}
                    mode="pose"
                    at={model.moments[held] ?? model.moments.contact ?? 0}
                    fit={{ height: 0.74, feet: 0.9, across: 0.5 }}
                    label={`The model serve at ${heldLabel.toLowerCase()}.`}
                    className="stage-canvas"
                  />
                )}
              </div>
              <figcaption>Model serve, at {heldLabel.toLowerCase()}</figcaption>
            </figure>
          )}
        </div>
      ) : (
        <>
          <div className="player-stage" style={{ aspectRatio: String(picture) }}>
            <div style={studio.frame}>
              <video
                ref={(el) => {
                  videos.current[0] = el
                }}
                src={url}
                playsInline
                preload="metadata"
                onClick={toggle}
                {...lead(0)}
              />
              <StudioMarks studio={studio} onTap={toggle} />
            </div>
            {studio.idle && (
              <button className="player-scrim" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} tabIndex={-1}>
                {!playing && (
                  <span className="player-play">
                    <Icon name="play" size={26} />
                  </span>
                )}
              </button>
            )}
          </div>
          <div
            className="player-track"
            ref={track}
            onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
              e.currentTarget.setPointerCapture?.(e.pointerId)
              scrubAt(e.clientX)
            }}
            onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
              if (e.buttons) scrubAt(e.clientX)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault()
                e.stopPropagation()
                step(e.key === 'ArrowRight' ? 1 : -1)
              }
            }}
            role="slider"
            tabIndex={0}
            aria-label="Position in the serve"
            aria-valuemin={0}
            aria-valuemax={Math.round(length * 10) / 10}
            aria-valuenow={Math.round(time * 10) / 10}
            aria-valuetext={`${time.toFixed(1)} of ${length.toFixed(1)} seconds`}
          >
            <div className="player-played" />
            {length > 0 &&
              phases.map((p) => (
                <span key={p.id} className={`player-tick${held === p.id ? ' is-active' : ''}`} style={{ left: `${Math.min(100, (p.t / length) * 100)}%` }} />
              ))}
          </div>
        </>
      )}
      <PlayerControls
        playing={playing}
        onToggle={toggle}
        rate={rate}
        onRate={setRate}
        onStep={step}
        moments={phases.map((p) => ({ id: p.id, label: p.label }))}
        active={held}
        onMoment={choose}
        caption={LOOK_FOR[held]}
        extra={
          !single && (
            <button className="watch-lines" onClick={playTogether}>
              {panes.length > 2 ? 'Play all from the toss' : 'Play both from the toss'}
            </button>
          )
        }
        tools={
          studio.on && (
            <StudioRow
              studio={studio}
              after={
                <>
                  <button
                    className="watch-lines"
                    onClick={() => videos.current[0] && void exportStill(videos.current[0], null, marks ?? [], picture, filedAt)}
                    title="Save this frame as a picture, with your lines on it"
                  >
                    Save still
                  </button>
                  {canRecordClip() && (
                    <SaveClip
                      video={() => videos.current[0]}
                      marks={marks ?? []}
                      aspect={picture}
                      from={Math.max(0, (phases[0]?.t ?? 0) - LEAD_SECONDS)}
                      to={Math.min(length || Infinity, (phases[phases.length - 1]?.t ?? length) + 0.5)}
                      filedAt={filedAt}
                      rate={rate}
                    />
                  )}
                </>
              }
            />
          )
        }
      />
    </div>
  )
}

/** The serve saved as a video with the lines on it: from just before its first moment to just after its last. */
function SaveClip(o: { video: () => HTMLVideoElement | null; marks: StudioMark[]; aspect: number; from: number; to: number; filedAt: number; rate: number }) {
  const [busy, setBusy] = useState(false)
  const save = async () => {
    const v = o.video()
    if (!v || busy || !Number.isFinite(o.to) || o.to <= o.from) return
    setBusy(true)
    v.pause()
    v.currentTime = o.from
    await new Promise((r) => v.addEventListener('seeked', r, { once: true }))
    await recordStudioClip(v, null, o.marks, o.aspect, o.to, o.filedAt, () => void v.play(), ((o.to - o.from) / o.rate) * 1000 + 3000).catch(() => false)
    setBusy(false)
  }
  return (
    <button className="watch-lines" onClick={() => void save()} disabled={busy} aria-busy={busy} title="Save the clip as a video, with your lines on it">
      {busy ? 'Saving the clip' : 'Save clip'}
    </button>
  )
}
