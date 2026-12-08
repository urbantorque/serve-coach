/**
 * The report's host (Summit S5.3): everything a report shows from the history,
 * and everything it can do, worked out in one place.
 *
 * `App.tsx` spent 140 lines passing 51 props to `Report`, each worked out at the
 * call site, beside a kept-clip effect and two memos that only the report read.
 * App now hands this the history, the lookups, the reading and the moves it
 * owns, grouped as it holds them, and this works out the props.
 *
 * One report, live or reopened (W5.3). Everything a report shows from the
 * history — the last serve, the best, the toss map, the tags, the records, the
 * practice — is passed the same way to both, so a reopened report cannot fall a
 * prop behind a live one again. What only a live report can do — re-read the
 * clip, rescore it, re-judge it, compare a basket — needs the frames, so it is
 * passed only when there are frames.
 *
 * The example report shares this chunk (`Report`, below) and none of the rest:
 * none of the player's history attaches to a serve they never hit.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import Report, { type KeptOther } from './Report'
import type { View } from '../App'
import { loadAnalysis } from '../appLoaders'
import type { useAnalysisRun } from '../components/useAnalysisRun'
import type { useHistory } from '../components/useHistory'
import type { useHistoryLookups } from '../components/useHistoryLookups'
import type { ServePairFrames } from '../lib/analysis/consistency'
import type { FixKey } from '../lib/analysis/progressions'
import type { Analysis } from '../lib/analysis/types'
import { forgetAll, remember } from '../lib/analysisCache'
import { bestPriorTo } from '../lib/bestServe'
import { momentOn } from '../lib/moments'
import type { PracticeFocus } from '../lib/practice'
import { scoringVersionOf, typeOf } from '../lib/progress'
import { selfRead } from '../lib/selfRead'
import { guessServeNumber } from '../lib/serveGuess'
import { tagsById, type Session } from '../lib/storage/db'
import { writePrefs, type Prefs, type ServeType } from '../lib/storage/prefs'
import { clipIdOf } from '../lib/storage/sessionKey'
import { tossMapFor } from '../lib/tossMap'

export { Report }

/**
 * Whether this session may turn a report into a ground-truth fixture.
 *
 * `?fixture`, in the production bundle, for the reason `?check` is: five threads
 * in `NEXT.md` are blocked on somebody filming a real serve, that somebody is
 * standing on a court holding a phone, and a path that only runs in a dev build
 * cannot be run there.
 *
 * Read once, at module scope, because the query string cannot change without a
 * navigation and a second reader is how a screen and its router come to disagree
 * about which mode the app is in.
 */
const FIXTURE_EXPORT = new URLSearchParams(location.search).has('fixture')

type History = ReturnType<typeof useHistory>
type Reading = ReturnType<typeof useAnalysisRun>
type LiveView = Extract<View, { kind: 'report' }>

interface Props {
  /** The report on screen, live or reopened. */
  shown: Analysis | Session
  /** The live one, while its clip and frames are here. */
  live?: LiveView
  /** The history, as `useHistory` holds it, and what App works out from it. */
  history: Pick<History, 'sessions' | 'serveTags' | 'drillLogs' | 'tripLedger' | 'practiceSessions' | 'applyServeTag'> & {
    prefs: Prefs
    practice?: PracticeFocus
    streak?: string
  }
  /** What a report is set against — see `useHistoryLookups`. */
  lookups: Pick<ReturnType<typeof useHistoryLookups>, 'priorTo' | 'bestGapFor' | 'gapDeltaForView' | 'bestScoreFor' | 'strainBehindFor'>
  /** The clip being read, and what reading it again can do — see `useAnalysisRun`. */
  reading: Pick<Reading, 'run' | 'lastFileRef' | 'compareServes' | 'stopSweep' | 'sweep'> & { pair?: ServePairFrames }
  /** Saving: a report that changed is saved again, and a clip or a save that failed is said. */
  saving: { trySave: (a: Analysis) => Promise<unknown>; keepFailedFor?: string; saveWarning?: string }
  /** The player's own moves, which App holds. */
  moves: {
    setView: (v: View) => void
    setPrefs: (p: Prefs) => void
    goHome: () => void
    captureAgain: (to: 'framing' | 'pick') => void
    retype: (shown: LiveView, serveType: ServeType) => Promise<void>
    logDrill: () => void
    undoDrill: () => void
    moveLadder: (flaw: string, step: number, from?: number) => void
    setCheckTarget: (t: { flaw: FixKey; drill: string }) => void
  }
}

export default function ReportHost({ shown, live, history, lookups, reading, saving, moves }: Props) {
  const { sessions, serveTags, drillLogs, tripLedger, practiceSessions, applyServeTag, prefs, practice, streak } = history
  const { run, lastFileRef } = reading
  const tags = tagsById(serveTags).get(shown.id)
  const self = useMemo(() => selfRead(shown, sessions, serveTags), [shown, sessions, serveTags])
  const moment = useMemo(
    () => momentOn(shown as Session, sessions, { ledger: tripLedger, practice: practiceSessions, prefs }),
    [shown, sessions, tripLedger, practiceSessions, prefs],
  )
  const kept = useKeptClips(live ? undefined : shown.id, sessions)

  return (
    <Report
      // The first serve is read in full on any plan (N6.4).
      firstServe={sessions.length === 0 || shown.id === sessions[sessions.length - 1]?.id}
      /*
       * Keyed, so the report's own state cannot outlive the report.
       *
       * Two things in there are decisions about one specific serve: having
       * chosen to see the numbers off a clip that was refused, and having
       * hidden the spreads. Switching serves inside a basket is a cache
       * hit, which swaps the analysis without passing through the
       * analysing screen — so without a key the component is never
       * remounted, and serve three's override silently applies to serve
       * two's refusal.
       */
      key={shown.id}
      analysis={shown}
      videoUrl={live?.videoUrl}
      previous={lookups.priorTo(shown.createdAt, typeOf(shown))}
      best={bestPriorTo(sessions, shown.createdAt, typeOf(shown), scoringVersionOf(shown))}
      self={self}
      drillLogs={drillLogs}
      moment={moment}
      coachContext={() => import('../lib/share/coachContext').then((c) => c.coachContextOf(shown, sessions, serveTags, prefs))}
      sessions={sessions}
      tags={serveTags}
      serveNumber={tags?.serveNumber}
      serveGuess={guessServeNumber(shown as Session, sessions, serveTags)}
      outcome={tags?.outcome}
      onTagServe={(n) => void applyServeTag(shown.id, { serveNumber: n })}
      onTagOutcome={(o) => void applyServeTag(shown.id, { outcome: o })}
      placement={tags?.placement}
      onTagPlacement={(p) => void applyServeTag(shown.id, { placement: p })}
      marks={tags?.marks}
      onMarks={(m) => void applyServeTag(shown.id, { marks: m })}
      tossMap={tossMapFor(shown, sessions, serveTags)}
      kept={kept?.id === shown.id ? { url: kept.url, others: kept.others } : undefined}
      keepsClips={Boolean(prefs.keepClips)}
      keepFailed={saving.keepFailedFor === shown.id}
      fixtureExport={FIXTURE_EXPORT}
      onBack={moves.goHome}
      onAnalyzeAnother={() => moves.captureAgain(shown.capture ? 'framing' : 'pick')}
      onFilmAgain={() => moves.captureAgain('framing')}
      onReadFully={
        live?.analysis.firstRead && lastFileRef.current
          ? () => {
              forgetAll()
              void run(lastFileRef.current!, live.analysis.handedness, live.analysis.serves.index, live.analysis.serveType, 'report', { waitForRefine: true })
            }
          : undefined
      }
      bestGap={lookups.bestGapFor(typeOf(shown))}
      basketGapDelta={lookups.gapDeltaForView(shown.id, typeOf(shown))}
      bestScore={lookups.bestScoreFor(typeOf(shown))}
      streak={streak}
      strainBehind={lookups.strainBehindFor(shown.createdAt)}
      practice={practice}
      onLogDrill={moves.logDrill}
      onUndoDrill={practice?.drilled ? moves.undoDrill : undefined}
      ladder={prefs.ladder}
      onLadderStep={moves.moveLadder}
      onFilmCheck={(flaw, drill) => {
        moves.setCheckTarget({ flaw: flaw as FixKey, drill })
        moves.captureAgain('framing')
      }}
      // From a reopened report too (N1.8): the glance reads the report,
      // never the clip.
      onGlance={() =>
        moves.setView(live ? { kind: 'glance', analysis: live.analysis, videoUrl: live.videoUrl } : { kind: 'glance', analysis: shown })
      }
      onFlipHandedness={
        live && lastFileRef.current
          ? () => {
              // Correcting the badge is the player stating which hand they
              // serve with, so it is remembered rather than being asked
              // again on the next clip.
              const flipped = live.analysis.handedness === 'right' ? 'left' : 'right'
              moves.setPrefs(writePrefs({ handedness: flipped }))
              void run(lastFileRef.current!, flipped, live.analysis.serves.index)
            }
          : undefined
      }
      onPickServe={live && lastFileRef.current ? (i) => void run(lastFileRef.current!, live.analysis.handedness, i) : undefined}
      onPickServeType={live ? (t) => void moves.retype(live, t) : undefined}
      statedTier={live ? prefs.tier : undefined}
      onPickTier={
        live
          ? async (tier) => {
              // Remembered for the next clip, and applied to this one
              // without touching the video: the tier moves which band every
              // signal is judged against and nothing that was measured, so
              // re-reading the clip would spend half a minute arriving at
              // the same landmarks.
              moves.setPrefs(writePrefs({ tier }))
              const rejudged = (await loadAnalysis()).rediagnose(live.analysis, tier)
              if (!rejudged) return
              remember({ sessionKey: rejudged.id, handedness: rejudged.handedness }, rejudged)
              moves.setView({ kind: 'report', analysis: rejudged, videoUrl: live.videoUrl })
              void saving.trySave(rejudged)
            }
          : undefined
      }
      onCheckConsistency={
        live && lastFileRef.current && live.analysis.serves.count > 1 ? () => void reading.compareServes(live.analysis) : undefined
      }
      servePair={live ? reading.pair : undefined}
      scoring={live && reading.sweep ? { done: reading.sweep.done.length, total: reading.sweep.total, stopping: reading.sweep.stopping } : undefined}
      onStopScoring={reading.stopSweep}
      saveWarning={live ? saving.saveWarning : undefined}
    />
  )
}

/**
 * A reopened report's kept clip, and the earlier serves' kept clips to set
 * beside it (D6.4; four up, Apex E): read from the device as object URLs, and
 * revoked when the report changes. Which serves is `compareSet`, loaded with
 * the clips, so it stays off the first screen.
 */
function useKeptClips(reopenedId: string | undefined, sessions: Session[]) {
  const [kept, setKept] = useState<{ id: string; url: string; others: KeptOther[] }>()
  // Read when the clips load, so a history refresh doesn't reload them.
  const history = useRef<Session[]>([])
  history.current = sessions
  useEffect(() => {
    if (!reopenedId) return
    let cancelled = false
    const urls = new Map<string, string>()
    void (async () => {
      // The clip store loads with the first reopened report, not the entry (Mirror M0.4).
      const { clipFor, keptClips } = (await import('../lib/storage/clipStore').catch(() => undefined)) ?? {}
      if (!clipFor || !keptClips || cancelled) return
      const own = await clipFor(clipIdOf(reopenedId))
      if (!own || cancelled) return
      const all = history.current
      const shown = all.find((s) => s.id === reopenedId)
      const [{ compareSet }, list] = await Promise.all([import('../lib/compareSet'), keptClips().catch(() => [])])
      const have = new Set(list.map((c) => c.id))
      const slots = shown ? compareSet(all, shown, (s) => have.has(clipIdOf(s.id))) : []
      // A basket's serves share one video, which then plays more than once,
      // each copy from its own toss.
      const urlOf = async (clipId: string, file?: File) => {
        if (urls.has(clipId)) return urls.get(clipId)
        const f = file ?? (await clipFor(clipId))
        if (!f || cancelled) return undefined
        const u = URL.createObjectURL(f)
        urls.set(clipId, u)
        return u
      }
      const url = (await urlOf(clipIdOf(reopenedId), own))!
      const others: KeptOther[] = []
      for (const slot of slots) {
        const u = await urlOf(clipIdOf(slot.session.id))
        if (u) others.push({ who: slot.who, session: slot.session, url: u })
      }
      if (!cancelled) setKept({ id: reopenedId, url, others })
    })()
    return () => {
      cancelled = true
      for (const u of urls.values()) URL.revokeObjectURL(u)
      setKept(undefined)
    }
  }, [reopenedId, sessions.length])
  return kept
}
