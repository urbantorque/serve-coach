import { Fragment, Suspense, lazy, useMemo, useState, type ReactNode } from 'react'
import '../styles/blocks.css'
import '../styles/depth.css'
import '../styles/report.css'
import '../styles/progress.css'
import PracticeCard from '../components/PracticeCard'
import ProgressShare from '../components/ProgressShare'
import { DeltaChip, DeltaBars, GapTrend, TrendTable } from '../components/Trend'
import { Cue, Icon, Sheet } from '../components/primitives'
import { SERVE_TYPE_SPECS } from '../lib/analysis/coachingCore'
import { nextBand, scoreIfFixed } from '../lib/analysis/scoreWorth'
import { faultMetric, faultMoment } from '../lib/lookFor'
import { VERDICT } from '../components/statusLabels'
import { strainClearedLine, strainLine } from '../lib/analysis/verdict'
import type { PracticeFocus } from '../lib/practice'
import {
  MIN_OUTCOMES_FOR_RATE,
  byServeNumber,
  missesInCommon,
  secondServeSlower,
  faultTrends,
  inRateByType,
  bestConsistencyGap,
  bestGapEverLine,
  bestTrip,
  bestTripEverLine,
  buildConsistencyTrend,
  buildProgress,
  clearedStrainOf,
  gapDeltaLine,
  longestStreakLine,
  recurringStrainOf,
  streakLine,
  tripDay,
  tripRangeLine,
  tripsOf,
  thenAndNow,
  deltaStatus,
  typeOf,
} from '../lib/progress'
import { tagsById, type ServeTag, type Session } from '../lib/storage/db'
import type { TripRecord } from '../lib/storage/ledger'
import type { Cadence } from '../lib/storage/prefs'
import { partLabel, servePath, type PartState } from '../lib/servePath'
import SixMomentsFold from '../components/SixMomentsFold'
import { bodyBestLine, bodyBests } from '../lib/bests'
import { fastestServe, speedByTrip, speedByType } from '../lib/speedTrend'
import { typeSplit, typeTitle } from '../lib/typeSplit'
import { firstSecond, numberGapLine } from '../lib/firstSecond'
import { sessionPoints, sessionPointsLines } from '../lib/sessionPoints'
import { landingLabel, landingSplit } from '../lib/landing'
import { launchByType, launchTypeLine } from '../lib/launch'
import SpeedTrips from '../components/SpeedTrips'
import { UNIT_LABEL, aboutSpeedShort, defaultSpeedUnit, fastestLine, sinceStartLine, speedFigures, speedTrendLine } from '../lib/speedCopy'
import { readPrefs } from '../lib/storage/prefs'
import { bestSetLines, type SetResult } from '../lib/sets'
import { serveProfile } from '../lib/serveProfile'
import { graduation } from '../lib/graduation'
import { graduationCard } from '../lib/graduationCard'
import FixedPair from '../components/FixedPair'
import HistoryList from '../components/HistoryList'
import Locked from '../components/Locked'
import { useCan } from '../components/usePlan'
import { FREE_HISTORY } from '../lib/plans'
import { playerBaseline } from '../lib/baseline'
import { serveLinks } from '../lib/serveLinks'
import { FaultGrid, InRateBars, LoadBars, PointsBars, ScoreRibbon, ServiceBox } from '../components/ProgressCharts'
import { exampleSeason } from '../lib/exampleSeason'
import MilestoneTrackView from '../components/MilestoneTrack'
import { milestoneTrack, momentumLine } from '../lib/milestones'
import { fixOf, weekPlan } from '../lib/weekPlan'
import { useMissLadders } from '../components/useMissLadders'
import type { PracticeSession } from '../lib/session/session'
import { SERVE_NUMBER_LABEL } from '../lib/serveTagCopy'
import { serveLoad } from '../lib/serveLoad'
import { replayFrom } from '../lib/storage/poseTrack'
import { usePendingDelete } from '../components/usePendingDelete'

const ThenNow = lazy(() => import('../components/ThenNow'))
/** One empty ledger for every render, so a memo keyed on it holds. */
const NO_TRIPS: TripRecord[] = []
/** Enough second serves to draw a line through. */
const MIN_SECONDS = 4

/** A band's name inside a sentence. */
const lowered = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** A part's state as the status tags colour it: a part being worked on is not a failing grade. */
const PART_TAG: Record<PartState, string> = {
  locked: 'great',
  holding: 'good',
  working: 'fair',
  not_seen: 'none',
}

interface Props {
  sessions: Session[]
  /** The season ledger: trips whose reports were pruned, folded into the trend. */
  ledger?: TripRecord[]
  /** How often the player gets to a court, when they have said. */
  cadence?: Cadence
  /** Practice sessions, whose serves count in the weekly tally. */
  practiceSessions?: PracticeSession[]
  /** What the player said about each serve. */
  tags?: ServeTag[]
  /** Finished sets of ten, for the records. */
  sets?: SetResult[]
  /** Which rung of each fault's ladder the player is on. */
  ladder?: Partial<Record<string, number>>
  practice?: PracticeFocus
  onLogDrill: () => void
  onUndoDrill: () => void
  /** The history is the dev seed, not storage. */
  seeded: boolean
  onBack: () => void
  /** Open a report from the list of every serve. */
  onOpen?: (s: Session) => void
  /** Open straight on the list, from "All your serves" on Today. */
  showServes?: boolean
  /** Reload after a serve is deleted. */
  refreshSessions?: () => void
}

/**
 * Is it working? The shape of the player's improvement, as pictures first:
 * the score over time, the speed, the faults going dark, the records, the body
 * then and now, and every serve underneath.
 *
 * It was a document: sixteen sections of sentences around a chart that was
 * mostly empty space. The sentences are still here where a picture needs its
 * reading, and everything derived is still derived from `sessions`.
 */
export default function Progress(props: Props) {
  const [which, setWhich] = useState<1 | 2 | undefined>()
  const byId = useMemo(() => tagsById(props.tags ?? []), [props.tags])
  const shown = useMemo(
    () => (which ? props.sessions.filter((s) => byId.get(s.id)?.serveNumber === which) : props.sessions),
    [props.sessions, byId, which],
  )
  const seconds = useMemo(() => props.sessions.filter((s) => byId.get(s.id)?.serveNumber === 2).length, [props.sessions, byId])
  // Second serves get their own view as soon as there are enough to chart. The
  // whole screen follows, so the record, the speed and the faults are theirs too.
  const views = seconds >= MIN_SECONDS && (
    <div className="seg progress-views" role="group" aria-label="Which serves">
      {([undefined, 1, 2] as const).map((n) => (
        <button key={String(n)} type="button" className={`seg-item${which === n ? ' is-on' : ''}`} aria-pressed={which === n} onClick={() => setWhich(n)}>
          {n ? `${SERVE_NUMBER_LABEL[n]}s` : 'All serves'}
        </button>
      ))}
    </div>
  )
  return <ProgressBody {...props} sessions={shown} views={views} />
}

function ProgressBody({
  sessions,
  ledger = NO_TRIPS,
  cadence,
  practiceSessions,
  tags = [],
  sets = [],
  ladder,
  practice,
  onLogDrill,
  onUndoDrill,
  onBack,
  onOpen,
  showServes = false,
  refreshSessions,
  views,
}: Props & { views?: ReactNode }) {
  const form = useMemo(() => buildProgress(sessions, undefined, ledger), [sessions, ledger])
  // A miss's place on the path is worked out again once its ladder is in (Summit S2.7).
  const ladders = useMissLadders()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `ladders` changes what `servePath` reads
  const path = useMemo(() => servePath(sessions, ladder), [sessions, ladder, ladders])
  const bests = useMemo(() => bodyBests(sessions, form?.serveType), [sessions, form])
  const profile = useMemo(() => {
    if (!form) return undefined
    const trips = tripsOf(sessions.filter((s) => (s.serveType ?? 'flat') === form.serveType))
    const trip = trips[trips.length - 1]
    return trip ? { at: trip[0].createdAt, lines: serveProfile(trip) } : undefined
  }, [sessions, form])
  const fixedCards = useMemo(() => {
    const week = weekPlan(sessions, ladder)
    return (week?.graduated ?? [])
      .map((x) => {
        const g = graduation(sessions, x.flaw)
        return g ? graduationCard(sessions, g, fixOf(week?.items[0])) : undefined
      })
      .filter((c): c is NonNullable<typeof c> => c !== undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as `path`
  }, [sessions, ladder, ladders])
  const track = useMemo(() => milestoneTrack(sessions, tags, ledger), [sessions, tags, ledger])
  // Where the points go over the latest session, and the plan's two fixes' worth across it (S4.5).
  const points = useMemo(
    () => (form ? sessionPoints(sessions, form, weekPlan(sessions, ladder)) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as `path`
    [sessions, form, ladder, ladders],
  )
  const moved = useMemo(() => (form ? momentumLine(form, track) : undefined), [form, track])
  const streak = useMemo(() => streakLine(sessions, Date.now(), { ledger, cadence, practice: practiceSessions }), [sessions, ledger, cadence, practiceSessions])
  const tagMap = useMemo(() => tagsById(tags), [tags])
  const numbers = useMemo(() => byServeNumber(sessions, tags, form?.serveType), [sessions, tags, form])
  const misses = useMemo(() => missesInCommon(sessions, tags, form?.serveType), [sessions, tags, form])
  const setLines = useMemo(() => bestSetLines(sets), [sets])
  const inRates = useMemo(() => inRateByType(sessions, tags), [sessions, tags])
  const slowSecond = useMemo(() => secondServeSlower(sessions, tags), [sessions, tags])
  const fastest = useMemo(() => fastestServe(sessions), [sessions])
  // Each serve type's speeds on its own (S4.1, S4.2): its bars, and what moved since the start or last time.
  const speedTypes = useMemo(() => speedByType(sessions, tags), [sessions, tags])
  const charted = speedTypes.filter((t) => t.trips.length >= 2)
  // Each serve type side by side, when there are two or more (S4.2).
  const types = useMemo(() => typeSplit(sessions, tags, ledger), [sessions, tags, ledger])
  // First serves against second, out of the fold, when both are tagged (S4.4).
  const pair = useMemo(() => firstSecond(sessions, tags), [sessions, tags])
  // Where in the box, from the player's taps, by serve number and type (S4.6).
  const landing = useMemo(() => landingSplit(sessions, tags), [sessions, tags])
  const pairGap = pair && numberGapLine(pair)
  // How each type leaves the racket, said only when two types' ranges sit apart (S4.8).
  const launchPair = useMemo(() => launchByType(sessions), [sessions])
  // Only counted, for the locked block: sessions with a speed, any type.
  const readTrips = useMemo(() => speedByTrip(sessions, tags).length, [sessions, tags])
  const unit = readPrefs().speedUnit ?? defaultSpeedUnit()
  const load = useMemo(() => serveLoad(sessions, Date.now(), practiceSessions), [sessions, practiceSessions])
  const faults = useMemo(() => faultTrends(sessions, ladder, form?.serveType), [sessions, ladder, form])
  const longestStreakText = useMemo(() => longestStreakLine(sessions, Date.now(), { ledger, cadence, practice: practiceSessions }), [sessions, ledger, cadence, practiceSessions])
  const links = useMemo(() => serveLinks(sessions, tags), [sessions, tags])
  const usualReady = useMemo(() => playerBaseline(sessions, { tags }) !== undefined, [sessions, tags])
  const strain = useMemo(() => recurringStrainOf(sessions), [sessions])
  const strainCleared = useMemo(() => clearedStrainOf(sessions), [sessions])
  const spread = useMemo(() => (form ? buildConsistencyTrend(sessions, form.serveType) : undefined), [sessions, form])
  const sheetBestGap = useMemo(() => bestConsistencyGap(spread), [spread])
  const sheetBestScore = useMemo(() => (form ? bestTrip(sessions, form.serveType, ledger) : undefined), [sessions, form, ledger])
  const sheetGapDelta = useMemo(() => (spread ? gapDeltaLine(spread.gapDelta) : undefined), [spread])
  const seasonRecords = useMemo(
    () => ({
      streak,
      longestStreak: longestStreakText,
      bestScore: sheetBestScore && bestTripEverLine(sheetBestScore),
      bestGap: sheetBestGap && bestGapEverLine(sheetBestGap),
    }),
    [streak, longestStreakText, sheetBestScore, sheetBestGap],
  )

  // The widest honest pair among serves that still carry a swing. The rules are
  // `thenAndNow`'s: one serve type, one rubric, never one trip.
  const thenNow = useMemo(() => {
    const swung = sessions.filter((s) => replayFrom(s.track))
    return form ? thenAndNow(swung, swung.length, form.serveType) : undefined
  }, [sessions, form])

  /*
   * Since you started (E4.3): the faults gone and the speed that moved, under
   * the two bodies, from lines this screen already holds to the player's own
   * noise. "Started" only when the earlier serve is their first of its type
   * at all, under any scoring; otherwise it is said by its date.
   */
  const since = useMemo(() => {
    if (!thenNow) return undefined
    const { then } = thenNow
    const first = sessions.every((s) => typeOf(s) !== typeOf(then) || s.createdAt >= then.createdAt)
    // The speed of the type the two bodies are (S4.2).
    const own = speedTypes.find((t) => t.type === typeOf(then))
    const speed = own?.since ? sinceStartLine(own.since, unit) : own?.last ? speedTrendLine(own.last, unit) : undefined
    return { first, gone: fixedCards.map((c) => c.name), speed }
  }, [thenNow, sessions, fixedCards, speedTypes, unit])

  const [changed, setChanged] = useState(0)
  const { pendingDelete, commitDelete, remove, undoDelete } = usePendingDelete({
    refreshSessions: () => {
      refreshSessions?.()
      setChanged(changed + 1)
    },
  })
  const listed = sessions.filter((s) => s.id !== pendingDelete)
  // Free reopens the newest few; the rest stay on the device behind Plus (N6.4).
  const allow = useCan()
  const open = allow('history') ? listed : listed.slice(0, FREE_HISTORY)
  const closed = listed.length - open.length
  const closedRow = closed > 0 && (
    <Locked feature="history">
      <p>
        <strong className="tnum">{closed}</strong> older {closed === 1 ? 'serve' : 'serves'}, still on this device.
      </p>
    </Locked>
  )
  const [servesOpen, setServesOpen] = useState(showServes)

  if (!form || form.points.length < 2) {
    /*
     * The chart this screen starts with (Summit S1.7): a first serve is its first point, with
     * the next band drawn above it; with none, a season drawn as an example and said to be one.
     */
    const first = form?.trips.length ? form.trips : undefined
    const above = first && nextBand(first[first.length - 1].overall)
    return (
      <div className="screen progress-screen">
        <header className="today-top">
          <h1 className="t-display">Progress</h1>
        </header>
        {views}
        <div className="progress-empty">
          <p className="t-headline">
            {first ? 'Film one more serve' : 'Film two serves'} and this shows whether your changes are working.
          </p>
          <ScoreRibbon
            points={first ?? exampleSeason(Date.now())}
            example={!first}
            next={above && { at: above.from, label: `${above.from}: ${lowered(VERDICT[above.status])}` }}
            note={first ? 'Your first serve. The next one starts the line.' : 'An example of a season, not yours.'}
          />
          {/* What a second serve unlocks, plainly (N5.2). Each line is a section
              the full screen has: the ribbon, Fixed lately, then and now. */}
          <ul className="progress-promise">
            <li>Your usual score each time you play, as a range across your serves.</li>
            <li>The faults you have fixed, and any that keep coming back.</li>
            <li>Your serve then and now, set at the same moment.</li>
          </ul>
          <button className="btn btn--primary btn--big btn--full" onClick={onBack}>
            <Icon name="camera" size={20} />
            Film a serve
          </button>
        </div>
        {sessions.length > 0 && onOpen && <HistoryList sessions={open} tags={tagMap} onOpen={onOpen} onDelete={remove} />}
        {sessions.length > 0 && onOpen && closedRow}
      </div>
    )
  }

  const trip = form.latestTrip
  const range = tripRangeLine(trip)
  /*
   * The next step up (Voice V3.4): the next band above the typical score, how far it is,
   * and what the latest report's first fix is worth on that serve's own arithmetic.
   */
  const next = nextBand(trip.overall)
  const latest = [...sessions].sort((a, b) => b.createdAt - a.createdAt).find((s) => s.focus && s.fundamentals?.length)
  const latestRow = latest ? (latest.focus.row ?? faultMetric(latest.fundamentals, latest.focus.flaw)?.id) : undefined
  const latestWorth = latest && latestRow ? scoreIfFixed(latest.fundamentals, latestRow) : undefined
  const latestPhase = latest?.fundamentals.flatMap((f) => f.metrics).find((m) => m.id === latestRow)?.phase
  const gap = next ? next.from - trip.overall : 0
  const pointLines = points ? sessionPointsLines(points) : []
  const fig = fastest ? speedFigures(fastest, unit) : undefined

  return (
    <div className="screen progress-screen">
      <header className="today-top">
        <h1 className="t-display">Progress</h1>
      </header>
      {views}

      {/*
       * Progress starts with the ribbon (Summit S1.3): the typical score and one line on what
       * moved, the score's range over time with the next band drawn on it, the milestone
       * track, and the rest of what the number means in one fold.
       */}
      <section className="shape" aria-label="Your typical serve over time">
        <div className="shape-head">
          <span className="t-score">{trip.overall}</span>
          <p>
            <strong>Typical {SERVE_TYPE_SPECS[form.serveType].word} serve</strong>
            {/* The answer first (Mirror M5.2), and never only "about where you started" when a fault or the speed moved (S1.4). */}
            {moved && <span className="shape-answer">{moved}</span>}
          </p>
        </div>
        <ScoreRibbon
          points={form.trips}
          next={next && { at: next.from, label: `${next.from}: ${lowered(VERDICT[next.status])}` }}
          note={form.setAside > 0 ? `Only your ${SERVE_TYPE_SPECS[form.serveType].word} serves are shown. Your ${form.setAside} other ${form.setAside === 1 ? 'serve is' : 'serves are'} scored a different way.` : undefined}
        />
        {track && <MilestoneTrackView track={track} />}
        <details className="shape-more">
          <summary className="block-title">
            <span>More on your typical serve</span>
            <Icon name="chevron" size={18} />
          </summary>
          <div className="more-block-body">
            <p>{[tripDay(trip.createdAt), range].filter(Boolean).join(', ')}</p>
            <p>
              {next
                ? `The next step up is ${next.from}: ${lowered(VERDICT[next.status])}, ${gap} ${gap === 1 ? 'point' : 'points'} above your typical serve.`
                : 'Your typical serve is in the top band. The work now is serving like this every time.'}
            </p>
            {/* Over the latest session, not one serve (S4.5): the split adds up to the gap, then the plan's two fixes. */}
            {points ? (
              <>
                <p>{pointLines[0]}</p>
                <PointsBars areas={points.areas} gap={points.gap} />
                {pointLines[1] && <p>{pointLines[1]}</p>}
              </>
            ) : (
              next &&
              latestWorth &&
              latestWorth.gain > 0 && (
                <p>
                  Fixing the first thing on your latest report would be worth about {latestWorth.gain} {latestWorth.gain === 1 ? 'point' : 'points'}.
                </p>
              )
            )}
            {form.tripDelta !== undefined && deltaStatus(form.tripDelta, 'trip') !== 'flat' && (
              <p className="shape-delta">
                <DeltaChip delta={form.tripDelta} scope="trip" /> since last time
              </p>
            )}
          </div>
        </details>

        {(fig || sheetBestScore) && (
          <div className="record-tiles" id="progress-records">
            {fig && (
              <div className="record-tile">
                {/* A speed says "about" wherever it stands (DESIGN.md, N7.6). */}
                <span className="record-about">about</span>
                <span className="t-figure tnum">{fig.best}</span>
                <span>{fig.unit} fastest</span>
              </div>
            )}
            {sheetBestScore && (
              <div className="record-tile">
                <span className="t-figure tnum">{sheetBestScore.score}</span>
                <span>best session</span>
              </div>
            )}
            <div className="record-tile">
              <span className="t-figure tnum">{sessions.length}</span>
              <span>serves recorded</span>
            </div>
          </div>
        )}
      </section>

      {!usualReady && (
        <p className="progress-foot">After a dozen serves over three sessions, I can compare each new serve with your usual one.</p>
      )}

      {thenNow && (
        <Suspense fallback={null}>
          <ThenNow then={thenNow.then} now={thenNow.now} prefer={thenNow.now.triage?.status === 'ok' ? thenNow.now.triage.primary_flaw?.flaw : undefined} since={since} />
        </Suspense>
      )}

      {faults.length > 0 && (
        <section className="block">
          <h2 className="block-title">Faults, serve by serve</h2>
          <FaultGrid faults={faults} />
        </section>
      )}

      {fastest && !allow('speedTrend') && (
        <Locked feature="speedTrend">
          {fastest && <p>{fastestLine(fastest, unit)}</p>}
          {readTrips > 0 && (
            <p>
              <strong className="tnum">{readTrips}</strong> {readTrips === 1 ? 'session' : 'sessions'} with a speed to compare.
            </p>
          )}
        </Locked>
      )}
      {fastest && allow('speedTrend') && (
        <section className="block" id="progress-speed">
          <h2 className="block-title">Serve speed</h2>
          {speedTypes.map((t) => (
            <Fragment key={t.type}>
              {/* A chart for each type with two sessions (S4.2), named when there is more than one. */}
              {charted.length > 1 && t.trips.length >= 2 && <h3 className="t-subhead">{typeTitle(t.type)} serves</h3>}
              {t.trips.length >= 2 && <SpeedTrips trips={t.trips} unit={unit} type={speedTypes.length > 1 ? SERVE_TYPE_SPECS[t.type].word : undefined} />}
              {t.since && <p className="progress-foot">{sinceStartLine(t.since, unit)}</p>}
              {t.last && <p className="progress-foot">{speedTrendLine(t.last, unit)}</p>}
            </Fragment>
          ))}
          {charted.length > 0 && (
            <p className="progress-foot">
              Your typical first {speedTypes.length > 1 && charted.length === 1 ? `${SERVE_TYPE_SPECS[charted[0].type].word} ` : ''}serve speed each
              session{charted.length > 1 ? ', by type' : ''}, in {UNIT_LABEL[unit]}, with each bar showing its likely range. Not checked against a radar.
            </p>
          )}
          {fastest && <p className="progress-foot">{fastestLine(fastest, unit)}</p>}
        </section>
      )}

      {types.length > 1 && (
        <section className="block" aria-labelledby="types-title">
          <h2 className="block-title" id="types-title">
            By serve type
          </h2>
          <table className="dtable">
            <caption className="sr-only">Each serve type’s typical score, how often it went in from your taps, and its typical first-serve speed</caption>
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col">Typical score</th>
                <th scope="col">In, from your taps</th>
                <th scope="col">First-serve speed</th>
              </tr>
            </thead>
            <tbody>
              {types.map((r) => (
                <tr key={r.type}>
                  <th scope="row">
                    {typeTitle(r.type)}
                    <span className="chart-hint">
                      {' '}
                      · {r.serves} {r.serves === 1 ? 'serve' : 'serves'}
                    </span>
                  </th>
                  <td className="tnum">{r.score ?? 'Not yet'}</td>
                  <td className="tnum">{r.inRate ? `${r.inRate.inServes} of ${r.inRate.outcomes}` : 'Not yet'}</td>
                  <td className="tnum">{r.speed ? aboutSpeedShort(r.speed, unit) : 'Not read'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="progress-foot">I score each type its own way, so set a kick’s score against your other kicks.</p>
          {launchPair && <p className="progress-foot">{launchTypeLine(launchPair)}</p>}
        </section>
      )}

      {/* First against second, out of the fold (S4.4): each one's score, in-rate and speed, and the
          gap beside a pro's, said as a fact. A second serve is meant to be the slower, safer one. */}
      {pair && (
        <section className="block" aria-labelledby="numbers-title">
          <h2 className="block-title" id="numbers-title">
            First and second serves
          </h2>
          <table className="dtable">
            <caption className="sr-only">Your first and second serves’ typical score, how often each went in from your taps, and typical speed over all your sessions</caption>
            <thead>
              <tr>
                <th scope="col">Serve</th>
                <th scope="col">Typical score</th>
                <th scope="col">In, from your taps</th>
                <th scope="col">Speed, all sessions</th>
              </tr>
            </thead>
            <tbody>
              {[pair.first, pair.second].map((r) => (
                <tr key={r.serveNumber}>
                  <th scope="row">
                    {SERVE_NUMBER_LABEL[r.serveNumber]}
                    <span className="chart-hint">
                      {' '}
                      · {r.serves} {r.serves === 1 ? 'serve' : 'serves'}
                      {pair.first.type !== pair.second.type && `, ${SERVE_TYPE_SPECS[r.type].word}`}
                    </span>
                  </th>
                  <td className="tnum">{r.score ?? 'Not yet'}</td>
                  <td className="tnum">{r.inRate ? `${r.inRate.inServes} of ${r.inRate.outcomes}` : 'Not yet'}</td>
                  <td className="tnum">{r.speed ? aboutSpeedShort(r.speed, unit) : 'Not read'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {pairGap && <p className="progress-foot">{pairGap}</p>}
          {slowSecond && (
            <p className="progress-foot">
              <Cue text={slowSecond.line} />
            </p>
          )}
        </section>
      )}

      {/* Where in the box (S4.6): the player's own taps drawn in a service box, said once to be taps. */}
      {landing.length > 0 && (
        <section className="block" aria-labelledby="landing-title">
          <h2 className="block-title" id="landing-title">
            Where in the box, from your taps
          </h2>
          <div className="landing-boxes">
            {landing.map((g) => (
              <ServiceBox key={`${g.serveNumber ?? 0}${g.type}`} counts={g.counts} label={landingLabel(g)} />
            ))}
          </div>
          <p className="progress-foot">The camera can’t see the bounce, so these are the spots you tapped.</p>
        </section>
      )}

      {/* What changed (D1.2): fixed, coming back, and what the best serves share, as one block. */}
      {(fixedCards.length > 0 || strain.length > 0 || strainCleared.length > 0 || links.length > 0) && (
        <section className="block" id="progress-changed">
          <h2 className="block-title">What I’ve noticed</h2>
          {fixedCards.length > 0 && (
            <div className="progress-part" id="progress-fixed">
              <h3 className="t-subhead">Faults you fixed recently</h3>
              {fixedCards.map((c) => (
                <FixedPair key={c.flaw} then={c.then} now={c.now} title={c.name} line={c.line} />
              ))}
            </div>
          )}

          {(strain.length > 0 || strainCleared.length > 0) && (
            <div className="progress-part">
              <h3 className="t-subhead">{strain.length > 0 ? 'Injury warnings that keep coming back' : 'Injury warnings that have stopped'}</h3>
              {strain.map((record) => {
                const line = strainLine(record)
                return line ? (
                  <p key={record.flag} className="strain-line">
                    {line}
                  </p>
                ) : null
              })}
              {strainCleared.map((record) => {
                const line = strainClearedLine(record)
                return line ? (
                  <p key={record.flag} className="strain-line strain-line--clear">
                    {line}
                  </p>
                ) : null
              })}
            </div>
          )}

          {links.length > 0 && (
            <div className="progress-part">
              <h3 className="t-subhead">What your best serves have in common</h3>
              {links.map((l) => (
                <p key={`${l.kind}${l.metricId}`} className="strain-line strain-line--clear">
                  <Cue text={l.line} />
                </p>
              ))}
              <p className="progress-foot">Found in your own serves, more often than chance would give. It shows what tends to go together; it can’t say what causes what.</p>
            </div>
          )}
        </section>
      )}

      {/* Everything else, in one fold (D1.2): the serves by number, the weeks, the path, the records and the tables. */}
      <details className="block progress-more progress-deeper">
        <summary className="block-title">
          More detail
          <Icon name="chevron" size={16} />
        </summary>
        {((!pair && numbers.length > 0) || (types.length < 2 && inRates.length > 0) || misses.length > 0) && (
          <div className="progress-part">
            <h3 className="t-subhead">{pair ? 'Where your serves land' : 'First and second serves'}</h3>
            {!pair && (
              <InRateBars
                rows={numbers
                  .filter((n) => n.outcomes >= MIN_OUTCOMES_FOR_RATE)
                  .map((n) => ({ label: `${SERVE_NUMBER_LABEL[n.serveNumber]}s`, inServes: n.inServes, outcomes: n.outcomes }))}
              />
            )}
            {!pair && numbers.map((n) => (
              <p key={n.serveNumber} className="progress-foot">
                {SERVE_NUMBER_LABEL[n.serveNumber]}s: {n.serves} marked, average score {n.average}
                {n.outcomes >= MIN_OUTCOMES_FOR_RATE ? `, in on ${n.inServes} of the ${n.outcomes} you said where they landed.` : '.'}
              </p>
            ))}
            {types.length < 2 && inRates.map((r) => (
              <p key={r.serveType} className="progress-foot">
                {SERVE_TYPE_SPECS[r.serveType].word.charAt(0).toUpperCase() + SERVE_TYPE_SPECS[r.serveType].word.slice(1)} serves: in on {r.inServes} of the {r.outcomes} you marked.
              </p>
            ))}
            {misses.map((m) => (
              <p key={m.miss} className="progress-foot">
                <Cue text={m.line} />
              </p>
            ))}
          </div>
        )}

        {load.weeks.filter((w) => w.serves > 0).length >= 2 && (
          <div className="progress-part">
            <h3 className="t-subhead">Serves per week</h3>
            <LoadBars load={load} />
            {load.line && <p className="progress-foot">{load.line}</p>}
          </div>
        )}

        {path && (
          <div className="progress-part" id="progress-path">
            <h3 className="t-subhead">
              How each part of your serve is going
            </h3>
            <p className="path-headline">{path.headline}</p>
            <ol className="path">
              {path.parts.map((part) => (
                <li key={part.group} className={`path-part path-part--${part.state}`}>
                  <span className="path-name">{part.name.charAt(0).toUpperCase() + part.name.slice(1)}</span>
                  <em className={`tag tag--${PART_TAG[part.state]}`}>{partLabel(part)}</em>
                  {part.slipped && <span className="path-slipped">{part.slipped}</span>}
                </li>
              ))}
            </ol>
            {/* Why the parts go in this order, beside the six moments, the latest fix marked (Summit S2.6). */}
            <SixMomentsFold
              racket={latest?.handedness ?? 'right'}
              fix={latest && { moment: faultMoment(latest.fundamentals, latest.focus.flaw) ?? latestPhase, flaw: latest.focus.flaw, miss: latest.focus.miss }}
              tier={latest?.triage?.tier?.current}
            />
          </div>
        )}

        {(bests.length > 0 || streak || longestStreakText || setLines.length > 0) && (
          <div className="progress-part">
            <h3 className="t-subhead">
              All your records
            </h3>
            {bests.map((b) => (
              <p key={b.metricId} className="progress-foot">
                {bodyBestLine(b)}
              </p>
            ))}
            {streak && <p className="progress-foot">{streak}</p>}
            {longestStreakText && <p className="progress-foot">{longestStreakText}</p>}
            {sheetBestScore && <p className="progress-foot">{bestTripEverLine(sheetBestScore)}</p>}
            {setLines.map((l) => (
              <p key={l} className="progress-foot">
                {l}
              </p>
            ))}
          </div>
        )}

        {practice && (
          <div className="progress-part">
            <h3 className="t-subhead">
              Your weakest part lately
            </h3>
            <PracticeCard focus={practice} onLogDrill={onLogDrill} onUndoDrill={practice.drilled ? onUndoDrill : undefined} />
          </div>
        )}

        {profile && profile.lines.length > 0 && (
          <div className="progress-part">
            <h3 className="t-subhead">
              How you served, {tripDay(profile.at)}
            </h3>
            <ul className="profile">
              {profile.lines.map((l) => (
                <li key={l.id} className="profile-line">
                  <span className="path-name">{l.label}</span>
                  <span className="profile-tag">{l.tag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {form.areaDeltas.length > 0 && (
          <div className="progress-part">
            <h3 className="t-subhead">
              Change since your last serve
            </h3>
            <DeltaBars deltas={form.areaDeltas} />
          </div>
        )}

        {spread && spread.points.length > 1 && (
          <div className="progress-part">
            <h3 className="t-subhead">
              How consistent, over time
            </h3>
            <GapTrend points={spread.points} />
            {sheetGapDelta && <p className="sheet-note">{sheetGapDelta}</p>}
            {spread.recurring && (
              <p className="sheet-note">
                {spread.recurring.label} has been your least consistent part in {spread.recurring.sessions} of these. That’s the one to practise most.
              </p>
            )}
            {sheetBestGap && <p className="sheet-note">{bestGapEverLine(sheetBestGap)}</p>}
          </div>
        )}

        <div className="progress-part">
          <h3 className="t-subhead">
            See the numbers as a table
          </h3>
          <TrendTable points={form.trips} />
        </div>
      </details>

      <ProgressShare records={seasonRecords} sessions={sessions} strainLine={strain.map(strainLine).find(Boolean) ?? undefined} fixed={fixedCards} thenNow={thenNow} />

      {onOpen && (
        <>
          <button className="progress-all" onClick={() => setServesOpen(true)}>
            <span>Every serve</span>
            <span className="tnum">{listed.length}</span>
            <Icon name="chevron" size={16} />
          </button>
          <Sheet open={servesOpen} onClose={() => setServesOpen(false)} title="Every serve">
            {pendingDelete && (
              <p className="storage-note undo-row" role="status">
                <Icon name="trash" size={15} />
                <span>Serve deleted.</span>
                <button className="levelled-btn" onClick={undoDelete}>
                  Undo
                </button>
              </p>
            )}
            <HistoryList
              sessions={open}
              tags={tagMap}
              onOpen={(s) => {
                commitDelete(pendingDelete)
                onOpen(s)
              }}
              onDelete={remove}
            />
            {closedRow}
            <p className="sheet-note">Reports stay on this device only.</p>
          </Sheet>
        </>
      )}
    </div>
  )
}
