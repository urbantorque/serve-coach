import { Fragment, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import '../styles/blocks.css'
import '../styles/depth.css'
import '../styles/fundamentals.css'
import '../styles/player.css'
import '../styles/report.css'
import ConsistencyPanel from '../components/ConsistencyPanel'
import TossMap from '../components/TossMap'
import FiringTimeline from '../components/FiringTimeline'
import KeptVideo from '../components/KeptVideo'
import type { CompareWho } from '../lib/compareSet'
import type { TossMap as TossMapData } from '../lib/tossMap'
import FundamentalCard from '../components/FundamentalCard'
import Locked from '../components/Locked'
import { PageNav } from '../components/pageNav'
import { useCan } from '../components/usePlan'
import LevelPicker from '../components/LevelPicker'
import PosePlayer from '../components/PosePlayer'
import PracticeCard from '../components/PracticeCard'
import { DeltaChip } from '../components/DeltaChip'
import { Cue, Icon, Sheet } from '../components/primitives'
import type { SelfRead } from '../lib/selfRead'
import type { CoachContext } from '../lib/share/coachContext'
import type { Moment } from '../lib/moments'
import { earcon } from '../lib/earcon'
import MomentCard from '../components/MomentCard'
import { useCountUp } from '../components/useCountUp'
import { NBSP, SPEED_MISS_LINE, defaultSpeedUnit, speedFigures } from '../lib/speedCopy'
import { SOFT_READ, readQuality, VERDICT } from '../components/statusLabels'
import { nextBand, pointsLost, scoreIfFixed } from '../lib/analysis/scoreWorth'
import { LAB_SERVES } from '../lib/scoreScale'
import ModelServe from '../components/ModelServe'
import Term from '../components/Term'
import { faultMetric, faultMoment, momentChecks } from '../lib/lookFor'
import { targetDrawn } from '../lib/analysis/targetShape'
import TargetShape from '../components/TargetShape'
import { missSide, progressionFor, rungFor, startingRung } from '../lib/analysis/progressions'
import { focusRowOf, ladderOfFix, lessonOfFix, measuredLine, measuredSpan, missOfFocus } from '../lib/analysis/fixPlan'
import { fromLine } from '../lib/analysis/lessons'
import { causeOn } from '../lib/analysis/causes'
import { secondFix } from '../lib/analysis/twoFixes'
import { ownGoodLine, ownGoodServe } from '../lib/ownGood'
import { LOOP_VERDICT, drillLoop, loopNext } from '../lib/drillLoop'
import TrackPlayer from '../components/TrackPlayer'
import { replayFrom } from '../lib/storage/poseTrack'
import { pairTracks } from '../lib/trackPair'
import { focusAgainstBest } from '../lib/bestServe'
import { OUTCOME_LABEL, SERVE_NUMBER_LABEL } from '../lib/serveTagCopy'
import { SERVE_OUTCOMES, type ServeOutcome } from '../lib/storage/db'
import { FIXTURE_PLAN } from '../lib/fixturePlan'
import { useShareState } from '../components/useShareState'
import { MAX_CONSISTENCY_SERVES } from '../lib/analysis/analyze'
import { SERVE_TYPES } from '../lib/analysis/coaching'
import { unseenLines } from '../lib/analysis/angleReach'
import { consistencyHeadline, type ServePairFrames } from '../lib/analysis/consistency'
import { readAlike } from '../lib/analysis/realChange'
import { scoreBreakdown } from '../lib/analysis/breakdown'
import { injuryNotes, legLeadLine, refusalFor, suppressedNote, tierLabel } from '../lib/analysis/verdict'
import { linkedPlan, missLinks } from '../lib/missLinks'
import { guessLine, type ServeGuess } from '../lib/serveGuess'
import type { InjuryFlag } from '../lib/analysis/triage'
import { practiceHeadline, type PracticeFocus } from '../lib/practice'
import { readPrefs, writePrefs, type ServeType } from '../lib/storage/prefs'
import {
  bestTripLine,
  deltasAgainst,
  scoreMoveCaption,
  scoringVersionOf,
  type BestGap,
  type BestTrip, deltaStatus, shortDate } from '../lib/progress'
import { clipsWork, shareReportCard, shareServeClip } from '../lib/share/reportCard'
import { swingOf, rowParts, workParts } from '../lib/figure/swing'
import { SCORING_VERSION, type Analysis, type PhaseId } from '../lib/analysis/types'
import type { PracticeLog, ServeTag, Session, StudioMark } from '../lib/storage/db'
import DrillCard from './report/DrillCard'
import RevealStage from './report/RevealStage'
import ShareChoice from './report/ShareChoice'
import SideBySide from './report/SideBySide'
import { deviceNoun } from '../lib/device'
import { DrilledLine } from './report/DrilledLine'
import { heldCaption } from './report/heldMoment'
import LadderStrip from '../components/LadderStrip'

/*
 * The band in words, as a caption to the score. Said once, and short: the fix
 * is the headline.
 */

/** An earlier serve whose clip is kept, to play beside this one (four up, Apex E). */
export interface KeptOther {
  who: CompareWho
  session: Session
  url: string
}

/** What each kept serve beside this one is called, under its clip. */
const KEPT_LABEL: Record<CompareWho, (at: number) => string> = {
  best: () => 'Your best',
  last: (at) => `Your last, ${shortDate(at)}`,
  month: (at) => `A month before, ${shortDate(at)}`,
}

interface Props {
  analysis: Analysis | Session
  videoUrl?: string
  /** The report filed before this one, if any: what the deltas compare against. */
  previous?: Session
  /** The player's best earlier serve of this type, under this rubric. */
  best?: Session
  /** This serve against the player's own usual and best, past their own noise. */
  self?: SelfRead
  /**
   * The drills the player marked done, for reading this serve against the one
   * done just before it (C1.4). Read here rather than in the app shell, so the
   * check loads with the report and not with the first screen.
   */
  drillLogs?: PracticeLog[]
  /** What this report earned, as of the day it was filmed. */
  moment?: Moment
  /** What a coach would ask first. Worked out only if a page is asked for. */
  coachContext?: () => Promise<CoachContext>
  /**
   * The player's history and what they said about each serve: where a fault
   * this serve shows went with one kind of miss, past chance, the plan moves it
   * up (N2.9). Absent on the example, which has no history.
   */
  sessions?: Session[]
  tags?: ServeTag[]
  /** What the player said about this serve, and the taps that change it. */
  serveNumber?: 1 | 2
  outcome?: ServeOutcome
  onTagServe?: (n: 1 | 2 | undefined) => void
  onTagOutcome?: (o: ServeOutcome | undefined) => void
  /** What was drawn on this serve in the studio (E1.2), and the way to keep more. */
  marks?: StudioMark[]
  onMarks?: (marks: StudioMark[]) => void
  /** Which serve this looks like, from the player's own record. Never stored as a tag. */
  serveGuess?: ServeGuess
  /** Show this clip as the glance: the one-screen read for the court. */
  onGlance?: () => void
  /** Every toss in this basket, when two or more were read. */
  tossMap?: TossMapData
  /** The clip this report came from, kept on this device, and the best serve's. */
  /** This serve's kept clip, and earlier serves' kept clips to set beside it. */
  kept?: { url: string; others?: KeptOther[] }
  /** Whether the player keeps videos, so the "never saved" lines follow it. */
  keepsClips?: boolean
  /** The keep for this clip failed, said on the live report. */
  keepFailed?: boolean
  onBack: () => void
  onAnalyzeAnother: () => void
  /** The refusal's "Film it again": straight to the framing check. */
  onFilmAgain?: () => void
  /** Read this clip again with the refinement model, after a first read. */
  onReadFully?: () => void
  onFlipHandedness?: () => void
  /** Re-run against a different serve in the same clip. */
  onPickServe?: (index: number) => void
  /** Re-score against a different serve type's target bands. */
  onPickServeType?: (type: ServeType) => void
  /** Re-judge against a different rung of the level ladder. */
  onPickTier?: (tier: number | undefined) => void
  /** What the engine estimated, when the player has stated nothing. */
  statedTier?: number
  /** Measure every serve in the clip and compare them. */
  onCheckConsistency?: () => void
  /** Every serve in the basket being scored behind this report (Apex A), and how far it has got. */
  scoring?: { done: number; total: number; stopping?: boolean }
  /** Stop scoring; what was scored is still compared. */
  onStopScoring?: () => void
  /** The best and worst serve as pictures, while the clip they came from is open. */
  servePair?: ServePairFrames
  /** The tightest best-against-worst gap swept across every basket. */
  bestGap?: BestGap
  /** How this basket's gap compared to the one right before it. */
  basketGapDelta?: number
  /** The best trip of this serve type so far, by its median. */
  bestScore?: BestTrip
  /** The trip streak line, carried onto the share card. */
  streak?: string
  /** Per injury flag, what it did on the trips before this serve. */
  strainBehind?: Partial<Record<InjuryFlag, string>>
  /** The report on screen could not be written to storage. */
  saveWarning?: string
  /** The season-long thing worth practising, shown when it agrees with the first fix. */
  practice?: PracticeFocus
  onLogDrill?: () => void
  onUndoDrill?: () => void
  /** Which rung of each fault's ladder the player is on. */
  ladder?: Partial<Record<string, number>>
  /** `from` is the rung being left, so a move up can be told from a step back. */
  onLadderStep?: (flaw: string, step: number, from?: number) => void
  /** To the viewfinder, with this fix's drill as what the next serves are counted for. */
  onFilmCheck?: (flaw: string, drill: string) => void
  /** Whether this session may turn a report into a ground-truth fixture. */
  fixtureExport?: boolean
  /** This is the example report, not the player's own serve. */
  example?: boolean
  /** The example is the landing's real serve, credited so (M3.1); without it, the simulated one. */
  sample?: { author: string; licence: string; url: string }
  /** The player's first serve, which any plan reads in full (N6.4). */
  firstServe?: boolean
}

/** The scoring line and its stop, on one row. Inline: the report's stylesheet is at its budget. */
/** The serve-tag fold's line: a link, without the browser's triangle. */
const SCORING_ROW = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

/** A saved session has no `frames`, so the player is only offered live. */
const isLive = (a: Analysis | Session): a is Analysis =>
  Array.isArray((a as Analysis).frames) && (a as Analysis).frames.length > 0

/**
 * The report: how did I do, what do I fix, what do I do now, on the first
 * screen, on the player's own serve. Everything else is depth they can choose.
 *
 * It used to run to five screens and forty controls, with the serve itself on
 * screen four. The order now follows what a player reads for: the picture and
 * the number, the one fix, the one thing to do. Then the rest of the plan, the
 * serve side by side and in motion, and one fold for everything measured.
 */
export default function Report({
  firstServe,
  analysis,
  videoUrl,
  previous,
  best,
  self,
  drillLogs,
  moment,
  coachContext,
  sessions,
  tags,
  serveNumber,
  outcome,
  onTagServe,
  onTagOutcome,
  marks,
  onMarks,
  serveGuess,
  onGlance,
  tossMap,
  kept,
  keepsClips,
  keepFailed,
  onBack,
  onAnalyzeAnother,
  onFilmAgain,
  onReadFully,
  onFlipHandedness,
  onPickServe,
  onCheckConsistency,
  scoring,
  onStopScoring,
  onPickServeType,
  onPickTier,
  statedTier,
  servePair,
  bestGap,
  basketGapDelta,
  bestScore,
  streak,
  strainBehind,
  saveWarning,
  practice,
  onLogDrill,
  onUndoDrill,
  ladder: rungs,
  onLadderStep,
  onFilmCheck,
  fixtureExport,
  example,
  sample,
}: Props) {
  const playerRef = useRef<HTMLDivElement>(null)
  const [seek, setSeek] = useState<{ phase: PhaseId; n: number }>()
  /** The last fixture saved from this report, and what it is still missing. */
  const [saved, setSaved] = useState<{ file: string; gaps: string[] }>()
  const [pickingLevel, setPickingLevel] = useState(false)
  // Answered, either way: "work it out for me" leaves no level stored (N2.12).
  const [levelAnswered, setLevelAnswered] = useState(false)
  /** The first serve's level guess, opened to correct it (N7.6). */
  const [asking, setAsking] = useState(false)
  /** Which fix of the plan is open as a lesson. */
  const [lesson, setLesson] = useState<number>()
  const [sharingOpen, setSharingOpen] = useState(false)
  /** Hiding the spreads, not deleting them: they feed the consistency trend. */
  const [hidSpreads, setHidSpreads] = useState(false)
  const consistency = hidSpreads ? undefined : analysis.consistency
  // One fold, closed, until a basket the player asked for arrives.
  const [moreOpen, setMoreOpen] = useState(false)
  // The paid gates (N6.4). The sample report is a demonstration, so it is always whole.
  const allow = useCan()
  const openPage = useContext(PageNav)
  const fullRead = example || allow('breakdown', { firstServe })
  const [keySeen, setKeySeen] = useState(() => Boolean(readPrefs().reportKeySeenAt))
  const showKey = Boolean(firstServe) && !example && !keySeen
  const showCompare = example || allow('compare')
  const hadBasket = useRef(Boolean(consistency))
  useEffect(() => {
    if (consistency && !hadBasket.current) setMoreOpen(true)
    hadBasket.current = Boolean(consistency)
  }, [consistency])
  /** Whether the player has asked to see numbers off a clip that was refused. */
  const [overrode, setOverrode] = useState(false)
  /** The picture has arrived, so the numbers and words can come in. */
  const [settled, setSettled] = useState(false)
  // "Play it again" (B1.1): each press is a fresh stage, played through to the hold.
  const [replays, setReplays] = useState(0)
  const [replaying, setReplaying] = useState(false)
  // Nothing may keep the words off the screen: a clip that stalls settles anyway.
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 6000)
    return () => clearTimeout(t)
  }, [])

  // A good score under an injury warning says the warning comes first (N7.4).
  const warned = injuryNotes(analysis.triage).length > 0
  const verdict =
    warned && (analysis.overallStatus === 'great' || analysis.overallStatus === 'good')
      ? 'A good score. Fix the warnings first.'
      : VERDICT[analysis.overallStatus]
  const live = isLive(analysis) && Boolean(videoUrl)
  // The sample's clip plays as a kept one would (M3.1), but it came with the app.
  const keptClip: typeof kept = kept ?? (sample && videoUrl ? { url: videoUrl } : undefined)
  // A laptop that shows the clip in its left pane (N7.6). The right pane's
  // picture would be a second copy of it, 300 px tall, between the warnings and
  // the fix; there the number sits on a panel and nothing replays.
  const [studio] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(min-width: 1024px)').matches === true &&
      (live || Boolean(keptClip) || Boolean(analysis.track)),
  )
  useEffect(() => {
    if (studio) setSettled(true)
  }, [studio])
  // Which rubric these numbers were computed under: this build's for a fresh
  // report, and an unstamped saved one predates stamping.
  const rubric = isLive(analysis) ? (analysis.scoringVersion ?? SCORING_VERSION) : scoringVersionOf(analysis)
  // A delta across a recalibration measures the rubric, not the serve.
  const comparable = previous !== undefined && scoringVersionOf(previous) === rubric

  const deltas = useMemo(
    () => deltasAgainst(analysis.fundamentals, previous, rubric),
    [analysis.fundamentals, previous, rubric],
  )
  const heroAlike = previous ? readAlike(analysis.fundamentals, previous.fundamentals) : true
  const breakdowns = useMemo(
    () => new Map(scoreBreakdown(analysis.fundamentals).map((b) => [b.id, b])),
    [analysis.fundamentals],
  )
  const swing = useMemo(() => swingOf(analysis), [analysis])
  const replay = useMemo(() => replayFrom(analysis.track), [analysis.track])
  // One row of moments on a laptop (Teach T2.6): the clip's own chips move the comparison too, and
  // the comparison keeps none of its own, where the left pane has a player with chips.
  const [watchAt, setWatchAt] = useState<PhaseId>()
  const watchChips = studio && (live || Boolean(keptClip) || Boolean(replay && analysis.track))
  /*
   * The best earlier serve drawn under this one, when the two may honestly be
   * drawn together: what good looks like for this player, or else their last.
   */
  const ghost = useMemo(() => {
    for (const [who, other] of [
      ['best', best],
      ['last', previous],
    ] as const) {
      if (!other) continue
      const paired = pairTracks(analysis, other)
      if (paired.ok) return { pair: paired.pair, who }
    }
    return undefined
  }, [analysis, best, previous])

  const { sharing, trigger: share } = useShareState(() =>
    shareReportCard(analysis, streak, bestScore && bestTripLine(bestScore, analysis.createdAt)),
  )
  const { sharing: clipping, trigger: makeClip } = useShareState(() =>
    shareServeClip(analysis, streak, bestScore && bestTripLine(bestScore, analysis.createdAt)),
  )

  const goToPhase = (phase: PhaseId) => {
    setSeek((prev) => ({ phase, n: (prev?.n ?? 0) + 1 }))
    // On a phone the player is in "More on this serve": a phase tapped below opens it.
    setMoreOpen(true)
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    // A frame later, so a fold that just opened has a height to scroll to.
    requestAnimationFrame(() => playerRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }))
  }

  /*
   * The whole serve, to play and scrub. On a laptop it's the studio's main
   * picture. On a phone it was the report's third moving figure, after the
   * replay at the top and the side-by-side, and most of a screen tall: it
   * folded to one line (2026-11-25), and sits in "More on this serve" now
   * (Summit S1.2), so the report has no stacked exits.
   */
  // The laptop's left pane holds the pictures, the right the words (Teach T3.7): the clip,
  // then its moment beside a good serve, following the clip's own row of moments.
  const watchBlock = (body: ReactNode) => (
    <div className="report-pictures">
      {keyNote}
      <section className="watch" aria-labelledby="watch-title" data-first="picture">
        <h2 className="t-headline" id="watch-title">
          Watch your serve
        </h2>
        <div className="watch" ref={playerRef}>
          {body}
        </div>
      </section>
      {comparison}
    </div>
  )

  // The words a club player is least likely to know, defined on a tap.
  const refusal = refusalFor(analysis.triage)
  const injuries = injuryNotes(analysis.triage)
  // Worst cause first, falling back to the single focus on a report filed
  // before the diagnostic pass, so there is always a first entry. A fault the
  // player's own tags tie to a kind of miss, past chance, comes up the plan
  // behind the first fix, with a line saying why (N2.9).
  const linked = useMemo(
    () =>
      linkedPlan(
        analysis.triage,
        analysis.diagnosis,
        example || !sessions?.length ? [] : missLinks(analysis, sessions, tags ?? []),
      ),
    [analysis, sessions, tags, example],
  )
  const ranked = linked.plan
  const planned = ranked.length ? ranked : [analysis.focus]
  // Up to two things to work on, on the report's own screen (T1.6): a second
  // that stands on its own, or a line saying the first is what causes it.
  const two = secondFix(analysis, planned)
  const plan = two.item && !planned.includes(two.item) ? [...planned, two.item] : planned
  const secondAt = two.item ? plan.indexOf(two.item) : -1
  /** The rest of the plan, after the two on screen, with where each sits for its lesson. */
  const rest = plan.map((item, at) => ({ item, at })).filter(({ at }) => at !== 0 && at !== secondAt)
  const first = plan[0]

  // The coach's page lists the plan as this report orders it (N7.5): the plan
  // on screen, first fix and second, not the causal plan behind it. That one is
  // empty when the first fix came from a card row, and the page then told a
  // coach "Nothing stood out" under a table marking the same row "work"
  // (Summit S0.2, the real serve's coach page).
  const { sharing: sendingCoach, trigger: sendCoach } = useShareState(() =>
    import('../lib/share/coachShare').then(async ({ sendCoachReport }) =>
      sendCoachReport(analysis, await coachContext?.(), plan),
    ),
  )

  /** The miss a fix is about, where it came from a card row (Teach T1.2). */
  const missOf = (item: Analysis['focus']) => missOfFocus(item, analysis.fundamentals)
  /** Where one fix's drill sits on its ladder, or -1 where it has none. */
  const rungOf = (item: Analysis['focus']): number => {
    const miss = missOf(item)
    const own = ladderOfFix(item, miss)
    const key = item.flaw ?? miss
    if (!own || !key) return -1
    const at = own.steps.findIndex((s) => s.name === item.drill.name)
    const stored = rungs?.[key]
    if (stored !== undefined && Number.isInteger(stored) && stored >= 0 && stored < own.steps.length) return stored
    // A report kept from before its miss had a ladder named a drill that isn't on it: start where a new one would.
    return at >= 0 || item.flaw ? at : startingRung(own)
  }
  const firstMiss = missOf(first)
  const firstLadder = ladderOfFix(first, firstMiss)
  // What I saw, in the player's own seconds, for a fix about timing (T1.2).
  const measured = firstMiss ? measuredLine(firstMiss, analysis) : undefined
  // What this serve shows as its cause, when it shows one (T1.5).
  const cause = causeOn(analysis, first.flaw ?? firstMiss)
  const firstRung = rungOf(first)
  /** The drill a fix's lesson opens on: its ladder's step on the player's rung, or its own. */
  const drillOf = (item: Analysis['focus']) => {
    const ladder = ladderOfFix(item, missOf(item))
    const rung = rungOf(item)
    return ladder && rung >= 0 ? ladder.steps[rung] : item.drill
  }
  const firstDrill = drillOf(first)
  const secondDrill = two.item ? drillOf(two.item) : undefined
  // Why the first fix matters, cited or marked, and the steps after this one (T1.7).
  const firstCost = lessonOfFix(first, firstMiss)?.costs[0]
  // The six answers a fix gives (Voice V2.4), where its ladder has them: what your body does,
  // why it matters, the feel, the drill, how you'll know, and what the next video checks.
  const six = firstLadder?.now ? firstLadder : undefined
  const thenSteps = firstLadder && firstRung >= 0 ? firstLadder.steps.slice(firstRung + 1).map((s) => s.name) : []

  // A basket judged against the fix on screen, or against the fault the player
  // was drilling when that is no longer this report's first fix.
  const check = analysis.drillCheck?.flaw === first.flaw ? analysis.drillCheck : undefined
  const drilledCheck = analysis.drillCheck && !check ? analysis.drillCheck : undefined
  const drilledLadder = drilledCheck ? progressionFor(drilledCheck.flaw) : undefined
  const drilledRung = drilledCheck && drilledLadder ? rungFor(drilledCheck.flaw, drilledLadder, rungs) : -1

  const suppressed = suppressedNote(analysis.triage, plan.length)
  // The drill just done, read first (C1.4). Never on the example, which has no history.
  const loop = useMemo(
    () => (example || !sessions ? undefined : drillLoop(analysis as Session, sessions, drillLogs, tags)),
    [example, analysis, sessions, drillLogs, tags],
  )
  // A drill that has stopped moving its fault over several sessions: the practice record's own advice (E4.2).
  const loopStuck = loop && practice?.verdict === 'stuck' && practice.drill.name === loop.drill ? practiceHeadline(practice) : undefined
  const againstBest = focusAgainstBest(first.flaw, analysis, best, previous && scoringVersionOf(previous) === rubric ? previous : undefined)
  const levelled = tierLabel(analysis.triage)

  // A fix led by a card row rather than a named fault holds at that row's own
  // moment (W5.3): a racket drop held at contact showed the wrong instant.
  const focusRow = focusRowOf(first, analysis.fundamentals)
  const focusMoment = faultMoment(analysis.fundamentals, first.flaw) ?? focusRow?.phase
  // The fix's own row, said beside a good serve, where it is out of its band at that moment (Teach T2.1).
  const lookRow = focusRow ?? faultMetric(analysis.fundamentals, first.flaw)
  const lookAt =
    lookRow && lookRow.phase === focusMoment && missSide(lookRow) && lookRow.readout !== lookRow.target
      ? { label: lookRow.label, readout: lookRow.readout, target: lookRow.target }
      : undefined
  const focusPhase = focusMoment ? analysis.phases.find((p) => p.id === focusMoment) : undefined
  /**
   * The fix's moment beside a model serve, played phase for phase (N4.1).
   * Where it shows, the example's separate looped model serve is the same
   * serve a second time, so it gives way (N5.1).
   */
  const besideModel = Boolean(swing && focusMoment && focusPhase)
  const stageMoment: PhaseId = focusMoment ?? 'contact'
  // And it paints the body part that row is about (W6.4): the fault its row reads,
  // painted over the player's own footage, where a named fault already was.
  const work = first.flaw ? workParts(first.flaw, analysis.handedness) : focusRow ? rowParts(focusRow.id, analysis.handedness) : []

  // Fresh out of the analysis: played through once. Reopened, it opens at rest.
  const fresh = 'frames' in analysis && !example
  // After the four answers, not between the number and the fix (N7.6); on a laptop, under the one action (Teach T3.7).
  const momentCard = moment && (settled || !fresh) ? <MomentCard moment={moment} quiet /> : null
  const clip = videoUrl ?? kept?.url

  // The fix's moment beside a good serve: under the fix on a phone; on a laptop in the
  // left pane, under the clip whose row of moments it follows (Teach T3.7).
  const comparison = (
    <>
      {besideModel && !showCompare && (
        <Locked feature="compare">
          <p>
            Your <strong>{focusPhase!.label.toLowerCase()}</strong>, set beside a model serve’s at the same moment.
          </p>
          {best && best.id !== analysis.id && (
            <p>
              Your best so far scored <strong className="tnum">{best.overall}</strong>.
            </p>
          )}
        </Locked>
      )}
      {besideModel && showCompare && (
        <SideBySide
          swing={swing!}
          moment={focusMoment!}
          label={focusPhase!.label}
          work={work}
          racket={analysis.handedness}
          checks={momentChecks(analysis.fundamentals, focusMoment!)}
          best={best}
          last={previous}
          good={first.flaw ? ownGoodServe(sessions, analysis, first.flaw) : undefined}
          look={lookAt}
          analysis={analysis}
          clip={clip}
          timing={firstMiss ? measuredSpan(firstMiss, analysis) : undefined}
          follow={watchChips ? watchAt : undefined}
          chips={!watchChips}
          sample={example}
        />
      )}
    </>
  )
  // A key to the page, on a player's first report only, until they say they have it (Teach
  // T3.5). On a laptop it names the two panes and leads the left one, so the fix's one action
  // stays on the first screen. A phone has none since Summit S1.1: its picture says it is your
  // serve and where it is paused, and the fix under it is laid out as see, feel, drill, check.
  const besideShown = besideModel && showCompare
  const keyNote = showKey && studio && (
    <p className="hero-note report-key">
      <strong>How to read this:</strong>{' '}
      {besideShown
        ? 'On the left, your serve to play, then it next to a good serve, paused where the problem shows. On the right, what to work on and how.'
        : 'On the left, your serve to play. On the right, what to work on and how.'}{' '}
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          writePrefs({ reportKeySeenAt: Date.now() })
          setKeySeen(true)
        }}
      >
        Got it
      </button>
    </p>
  )
  const speed = analysis.speed && 'speed' in analysis.speed ? analysis.speed.speed : undefined
  const unit = readPrefs().speedUnit ?? defaultSpeedUnit()
  const figures = speed ? speedFigures(speed, unit) : undefined
  const shown = useCountUp(analysis.overall, fresh && settled)
  const landed = useRef(false)
  useEffect(() => {
    if (!fresh || !settled || landed.current || readPrefs().sounds === false) return
    landed.current = true
    earcon(moment ? 'moment' : 'reveal', true)
  }, [fresh, settled, moment])

  // The row the fix reads, for the target shape on the held frame (B1.1).
  const leadMetric = faultMetric(analysis.fundamentals, first.flaw)
  const heldTarget = leadMetric && targetDrawn(leadMetric) ? leadMetric : undefined
  const stageLabel = `Your serve at ${(focusPhase?.label ?? 'contact').toLowerCase()}${work.length ? ', with the problem area marked' : ''}.`

  // The score and the speed: on the picture beside the studio's clip, and on a
  // phone under the fix, so the held frame carries the correction (B2.1). Under
  // a warning the picture is short and keeps the number, as N7.8 fitted it.
  const below = !studio && !injuries.length
  // Lines that lead the fix on a phone (the drill just done, the move since last time, a best).
  // With more than one, the picture gives up a little more height, so the step still clears the bar.
  const leadLines = [loop, previous, bestScore, self?.reward].filter(Boolean).length
  const numbers = (
    <div className="hero-numbers" data-first="score">
      <div className="hero-score">
        <span className="hero-scoreline">
          <span className="t-score" aria-label={`${analysis.overall} out of 100`}>
            {shown}
          </span>
          <span className="hero-outof" aria-hidden="true">
            /100
          </span>
        </span>
        <p className="hero-band">
          <Term id="score">{verdict}</Term>
        </p>
      </div>
      {figures && (
        <section className="hero-speed" aria-label="Serve speed">
          <p className="hero-speed-figure">
            <span className="hero-speed-about">about</span>
            <span className="hero-speed-line">
              <strong>{figures.best}</strong>
              {NBSP}
              {figures.unit}
            </span>
          </p>
          <p className="hero-speed-range">
            <Term id="likelyRange">Likely</Term> {figures.low} to {figures.high}
            {NBSP}
            {figures.unit}.
          </p>
        </section>
      )}
    </div>
  )
  // The same two figures, small, under the fix on the held frame's report.
  const tally = (
    <div className="hero-tally" data-first="score">
      <p className="hero-tally-score">
        <span className="sr-only">{`${analysis.overall} out of 100.`}</span>
        <span className="hero-tally-num" aria-hidden="true">
          {shown}
        </span>
        <span className="hero-outof" aria-hidden="true">
          /100
        </span>
        <span className="hero-tally-band">{verdict}</span>
      </p>
      {figures && (
        <section className="hero-tally-speed" aria-label="Serve speed">
          <p className="hero-tally-figure">
            about <strong>{figures.best}</strong>
            {NBSP}
            {figures.unit}
          </p>
          <p className="hero-tally-range">
            <Term id="likelyRange">Likely</Term> {figures.low} to {figures.high}
            {NBSP}
            {figures.unit}.
          </p>
        </section>
      )}
    </div>
  )
  /*
   * What the number means (Voice V3.2), folded under it so the first screen keeps its one
   * action: against a good serve's score, why not 100, where the missing points go, what
   * the first fix is worth on this serve's own arithmetic (`scoreIfFixed`), and the next
   * step up. Every figure is computed; the worth is said as "about", one serve's estimate.
   */
  const scoreRow = (focusRow ?? leadMetric)?.id
  const worth = scoreRow ? scoreIfFixed(analysis.fundamentals, scoreRow) : undefined
  const lost = pointsLost(analysis.fundamentals)
  const next = nextBand(analysis.overall)
  const lowered = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
  const short = LAB_SERVES.median - analysis.overall
  const crosses = Boolean(worth && next && worth.then >= next.from)
  const scoreWhy = !refusal && analysis.overall > 0 && (
    <section className="more-block score-why" aria-labelledby="score-why-title">
      <h2 className="block-title" id="score-why-title">
        What does {analysis.overall} mean?
      </h2>
      <div className="more-block-body">
        <p className="hero-note">
          A good serve scores about {LAB_SERVES.median} here, so {analysis.overall} is{' '}
          {short > 1 ? `${short} points short of it` : short === 1 ? '1 point short of it' : short === 0 ? 'right on it' : 'past it'}.
        </p>
        <p className="hero-note">Why not 100? That would mean every part of your serve at the exact middle of its range, which no real serve does.</p>
        {lost.length > 1 && (
          <p className="hero-note">
            Most of the points you’re missing are in your {lowered(lost[0].label)} and your {lowered(lost[1].label)}.
          </p>
        )}
        {worth && worth.gain > 0 && (
          <p className="hero-note">
            Fix the first thing on this report and this serve would score about {worth.then}.
            {crosses && next ? ` That’s ${lowered(VERDICT[next.status])}.` : ''}
          </p>
        )}
        {!crosses && (
          <p className="hero-note">
            {next ? `The next step up is ${next.from}: ${lowered(VERDICT[next.status])}.` : 'This is the top band. The work now is serving like this every time.'}
          </p>
        )}
      </div>
    </section>
  )
  const settledView = (settled || !fresh) && !replaying

  const topbar = (
    <header className="report-top">
      <button className="glass-btn" onClick={onBack} aria-label="Back">
        <Icon name="back" />
      </button>
      <span className="report-when">
        {example
          ? sample
            ? 'Sample report'
            : 'Example report'
          : new Date(analysis.createdAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
      </span>
      {!example ? (
        <button className="glass-btn" onClick={() => setSharingOpen(true)} aria-label="Share this serve">
          <Icon name="share" />
        </button>
      ) : (
        <span className="report-top-gap" aria-hidden="true" />
      )}
    </header>
  )

  const shareSheet = (
    <Sheet open={sharingOpen} onClose={() => setSharingOpen(false)} title="Share this serve">
      <ShareChoice
        card={sharing}
        onCard={() => void share()}
        coach={sendingCoach}
        onCoach={
          allow('coachShare')
            ? () => void sendCoach()
            : () => {
                setSharingOpen(false)
                openPage('pricing')
              }
        }
        coachPlus={!allow('coachShare')}
        clip={clipping}
        onClip={swing && clipsWork() ? () => void makeClip() : undefined}
      />
    </Sheet>
  )

  // Refused, and not yet overridden: the numbers exist and stay off the screen.
  if (refusal && !overrode) {
    return (
      <div className="screen report" data-screen="report">
        {topbar}
        <section className="refusal">
          <div className="hero-stage hero-stage--short" aria-hidden="true">
            {swing && <RevealStage analysis={analysis} swing={swing} moment="contact" work={[]} reveal={false} onSettled={() => {}} label="" />}
            <div className="hero-veil" />
          </div>
          <div className="refusal-body">
            <span className="t-overline refusal-label">No score for this clip</span>
            <h1 className="t-display">{refusal.title}</h1>
            <ul className="refusal-hints">
              {refusal.hints.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <p className="refusal-note">
              I measured this video, but the footage was too hard to see for me to trust the numbers.
            </p>
            <button className="link-btn link-btn--quiet" onClick={() => setOverrode(true)}>
              Show me the numbers anyway
            </button>
          </div>
        </section>
        <div className="report-bar">
          <button className="btn btn--primary btn--big report-bar-main" onClick={onFilmAgain ?? onAnalyzeAnother}>
            <Icon name="camera" size={20} />
            Film it again
          </button>
        </div>
      </div>
    )
  }

  const moved = previous && comparable ? analysis.overall - previous.overall : undefined

  /*
   * Why the fix matters, cited or marked, and what causes it on this serve (T1.7), and the
   * steps after this one (Summit S1.2): bold-label paragraphs and a comma list on the first
   * screen until then, laid out in the fold now.
   */
  const linkedWhy = first.flaw ? linked.why[first.flaw] : undefined
  const whyBlock = (firstCost || linkedWhy) && (
    <section className="more-block" aria-labelledby="why-title">
      <h2 className="block-title" id="why-title">
        Why it matters
      </h2>
      {firstCost && (
        <p className="hero-note">
          {firstCost.text} {fromLine(firstCost.from)}
        </p>
      )}
      {linkedWhy && <p className="hero-note">{linkedWhy}</p>}
    </section>
  )
  /* The drill, step by step: how to do this step (on a laptop it's on the card), then the rungs above it. */
  const stepsBlock = (thenSteps.length > 0 || !studio) && (
    <section className="more-block" aria-labelledby="steps-title">
      <h2 className="block-title" id="steps-title">
        The drill, step by step
      </h2>
      {!studio && (
        <div className="fix-step-how">
          <h3 className="fix-label">
            {firstDrill.name}, {firstDrill.reps}
          </h3>
          <p>{firstDrill.how}</p>
        </div>
      )}
      {thenSteps.length > 0 && (
        <ol className="fix-steps" start={firstRung + 2}>
          {thenSteps.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ol>
      )}
    </section>
  )
  /* The second fix (T1.6), never a third in full, then the rest in order (N6.4), compact. */
  const secondBlock = ((two.item && secondDrill) || two.follows || (fullRead && rest.length > 0) || suppressed) && (
    <section className="more-block plan" aria-labelledby="plan-title">
      <h2 className="block-title" id="plan-title">
        After this fix
      </h2>
      {two.item && secondDrill && (
        <button className="plan-item" onClick={() => setLesson(secondAt)}>
          <span className="plan-rank">2</span>
          <span className="plan-text">
            <span>Then work on</span>
            <strong>{two.item.title}</strong>
            <span>
              {secondDrill.name}, {secondDrill.reps}
            </span>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      )}
      {two.follows && <p className="hero-note">{two.follows}</p>}
      {fullRead && rest.length > 0 && (
        <ol className="plan-list">
          {rest.map(({ item, at }, i) => (
            <li key={item.drill.name}>
              <button className="plan-item" onClick={() => setLesson(at)}>
                <span className="plan-rank">{i + (two.item ? 3 : 2)}</span>
                <span className="plan-text">
                  <strong>{item.title}</strong>
                  <span>
                    {item.drill.name}, {item.drill.reps}
                  </span>
                </span>
                <Icon name="chevron" size={18} />
              </button>
              {item.flaw && linked.why[item.flaw] && <p className="plan-why">{linked.why[item.flaw]}</p>}
            </li>
          ))}
        </ol>
      )}
      {suppressed && (
        <p className="plan-held">
          <Cue text={suppressed} />
        </p>
      )}
    </section>
  )

  // The whole serve to play: the studio's left pane on a laptop, inside the fold on a phone.
  const watchBody: ReactNode =
    live ? (
      <>
      <PosePlayer
        onMoment={setWatchAt}
        videoUrl={videoUrl!}
        analysis={analysis as Analysis}
        seek={seek}
        paired={ghost?.pair}
        tools={studio && Boolean(onMarks)}
        marks={marks}
        onMarks={onMarks}
      />
      {ghost && !analysis.tilt && (
        <p className="player-note">
          {ghost.who === 'best'
            ? 'Your best serve so far is drawn in dashes, lined up at the moment you hit the ball.'
            : 'Your last serve is drawn in dashes, lined up at the moment you hit the ball.'}
        </p>
      )}
      </>
    ) :
    !live && keptClip ? (
      <>
      <KeptVideo
        onMoment={setWatchAt}
        url={keptClip.url}
        phases={analysis.phases}
        aspect={analysis.video.width / Math.max(1, analysis.video.height)}
        marks={marks}
        // The studio on a reopened serve too (Summit S1.6); the example keeps no marks.
        tools={studio}
        onMarks={example ? undefined : onMarks}
        filedAt={analysis.createdAt}
        others={(keptClip.others ?? []).map((o) => ({
          label: KEPT_LABEL[o.who](o.session.createdAt),
          url: o.url,
          phases: o.session.phases,
          aspect: o.session.video.width / Math.max(1, o.session.video.height),
        }))}
        four={showCompare}
        racket={analysis.handedness}
      />
      <p className="player-note">
        {sample
          ? `This video came with the app. It isn’t from your ${deviceNoun()}.`
          : `This video is saved on this ${deviceNoun()}. It’s deleted with this report, or sooner if space runs short.`}
      </p>
      </>
    ) :
    !live && !keptClip && replay && analysis.track ? (
      <>
      <TrackPlayer
        onMoment={setWatchAt}
        track={analysis.track}
        replay={replay}
        phases={analysis.phases}
        racket={analysis.handedness}
        paired={ghost?.pair}
        bodyHeight={analysis.scale?.bodyHeight}
        fundamentals={analysis.fundamentals}
        tools={studio}
      />
      <p className="player-note">
        {example
          ? sample
            ? 'An outline of the serve, moving as it was filmed.'
            : 'An outline of a simulated serve. Nobody filmed it.'
          : keepsClips
          ? `This video wasn’t saved on your ${deviceNoun()}, so this is an outline of your body, moving as you filmed it.`
          : `Your video never left your ${deviceNoun()} and wasn’t saved, so this is an outline of your body, moving as you filmed it.`}
        {ghost
          ? ghost.who === 'best'
            ? ' Your best serve so far is drawn in dashes, lined up at the moment you hit the ball.'
            : ' Your last serve is drawn in dashes, lined up at the moment you hit the ball.'
          : ''}
      </p>
      </>
    ) :
    null

  return (
    <div className="screen report" data-screen="report">
      {topbar}

      {/* Injuries lead, above the score and everything else. */}
      {injuries.length > 0 && (
        <section className="injuries" aria-label="Injury risk">
          {injuries.map((n) => (
            <div key={n.flag} className={`injury injury--${n.severity}`}>
              <span className="t-overline injury-label">Injury risk</span>
              <strong className="t-headline injury-title">{n.title}</strong>
              <p>
                <Cue text={n.body} />
              </p>
              {strainBehind?.[n.flag] && <p className="injury-behind">{strainBehind[n.flag]}</p>}
            </div>
          ))}
          {/* The stop line, where the warning is (N7.3), not only in the terms. */}
          <p className="injury-stop">If it hurts, stop and see someone qualified.</p>
        </section>
      )}

      <section className="hero" data-settled={settled || !fresh ? 'true' : 'false'}>
        <div
          className={`hero-stage${injuries.length ? ' hero-stage--short' : ''}${injuries.length > 1 ? ' hero-stage--shorter' : ''}${studio ? ' hero-stage--panel' : ''}${below ? ' hero-stage--held' : ''}${below && leadLines > 1 ? ' hero-stage--busy' : ''}`}
          onClick={() => setSettled(true)}
          data-first={studio ? undefined : 'picture'}
        >
          {fresh && !settled && !studio && (
            <button type="button" className="sr-only" onClick={() => setSettled(true)}>
              Skip the replay
            </button>
          )}
          {!studio && (
          <RevealStage
            key={replays}
            analysis={analysis}
            swing={swing}
            videoUrl={clip}
            moment={stageMoment}
            work={work}
            reveal={fresh || replays > 0}
            onSettled={() => {
              setSettled(true)
              setReplaying(false)
            }}
            label={stageLabel}
          />
          )}
          {!studio && <div className="hero-veil" aria-hidden="true" />}
          {!studio && clip && settledView && (
            <button
              type="button"
              className="hero-replay"
              onClick={(e) => {
                e.stopPropagation()
                setReplaying(true)
                setReplays((n) => n + 1)
              }}
            >
              <Icon name="repeat" size={17} />
              Play it again
            </button>
          )}
          {!below && numbers}
          {below && settledView && (heldTarget ? (
            <div className="hero-plate">
              <TargetShape metric={heldTarget} />
            </div>
          ) : (
            <p className="hero-moment">{heldCaption(focusPhase?.id ?? 'contact', true)}</p>
          ))}
        </div>

        <div className="hero-fix">
          {/* How did I do, first on a phone (Summit S1.1): the number and its band led the fix's
              words down past the fold, under the feel. On a laptop it sits on its own panel. */}
          {below && tally}
          {/*
           * The drill just done leads the words (E4.2): did it work, past the
           * player's own spread. What to do about it is said once, with how
           * you'll know (Summit S1.2), so the screen has one "what next".
           */}
          {loop && (
            <section className="glance-move hero-loop" aria-label={`After ${loop.drill}`}>
              <span>
                <strong>{LOOP_VERDICT[loop.outcome]}</strong> · <Cue text={loop.line} />
              </span>
            </section>
          )}
          {previous &&
            (comparable ? (
              <p className="hero-delta">
                {deltaStatus(moved ?? 0, 'overall', heroAlike) === 'flat' ? (
                  !loop && <span>About the same as your last serve</span>
                ) : (
                  <>
                    <DeltaChip delta={moved ?? 0} scope="overall" alike={heroAlike} />
                    <span>{scoreMoveCaption({ delta: moved ?? 0, alike: heroAlike })}</span>
                  </>
                )}
              </p>
            ) : (
              <p className="hero-delta">I changed how I score serves since your last one, so I can’t compare the two.</p>
            ))}
          {bestScore && <p className="hero-best">{bestTripLine(bestScore, analysis.createdAt)}</p>}
          {self?.reward && (
            <p className="hero-best">
              <Cue text={self.reward.line} />
            </p>
          )}
          <span className="t-overline hero-kicker">Work on this next</span>
          <h1 data-first="fix">{first.title}</h1>
          {/*
           * The fix, laid out as see it, feel it, drill it, check it (Summit S1.2): what your
           * video shows, here and on the picture; the one feel; the step, on its ladder; and how
           * you'll know, under it. Why it matters and what causes it are in "More on this serve".
           */}
          <p className="hero-why">{six ? six.now : <Cue text={first.why} />}</p>
          {/* What causes it stays with the fix: it can change what to work on first. */}
          {cause && <p className="hero-note">{cause.line}</p>}
          {measured ? (
            <p className="hero-note">{measured}</p>
          ) : (
            !six &&
            focusRow?.insight && (
              <p className="hero-note">
                <Cue text={focusRow.insight} />
              </p>
            )
          )}
          {six && (
            <div className="fix-feel" data-first="feel">
              <span className="fix-label">The feel</span>
              <p>
                <Cue text={six.cue} />
              </p>
            </div>
          )}
          {/* The shape to aim for, under the fix it belongs to (B1.1), where the
              studio's clip has the picture. */}
          {studio && heldTarget && (
            <div className="hero-target">
              <TargetShape metric={heldTarget} />
            </div>
          )}
          {!refusal && analysis.quality.confidence < SOFT_READ && (
            <p className="hero-rough">
              <Icon name="warn" size={15} />
              <span>Rough result: I only saw part of this serve. Film it again from the side to be sure.</span>
            </p>
          )}
          {refusal && (
            <p className="hero-rough">
              <Icon name="warn" size={15} />
              <span>
                <strong>{refusal.title}.</strong> Everything here comes from that video, so treat it as a rough guess.
              </span>
            </p>
          )}
          {analysis.firstRead && (
            <p className="hero-note">
              <strong>A quick check.</strong> I checked your swing before the more accurate tracker finished downloading.{' '}
              {onReadFully && (
                <button type="button" className="link-btn" onClick={onReadFully}>
                  Check it again in full
                </button>
              )}
            </p>
          )}
          {saveWarning && (
            <p className="hero-rough">
              <Icon name="warn" size={15} />
              <span>{saveWarning}</span>
            </p>
          )}
        </div>

        <button className="now" data-first="step" onClick={() => setLesson(0)}>
          <span className="now-text">
            <span className="now-label">What to do now</span>
            <strong>{firstDrill.name}</strong>
            {/* The reps and the ladder on one row (Summit S1.1), so the step clears the bar on a
                phone; the step's number is read out, and drawn as the lit rung. How to do it is a
                tap away in the lesson, and in "More on this serve". */}
            <span className="now-meta now-row">
              <span>
                {firstDrill.reps}
                {firstLadder && firstRung >= 0 && (
                  <span className="sr-only">{`, step ${firstRung + 1} of ${firstLadder.steps.length}`}</span>
                )}
              </span>
              {firstLadder && firstRung >= 0 && <LadderStrip count={firstLadder.steps.length} at={firstRung} />}
            </span>
            {studio && <span className="now-meta">{firstDrill.how}</span>}
          </span>
          <Icon name="chevron" size={20} />
        </button>
        {/* Whose serve this is, under the step (Summit S1.1): the top of the screen says it is a sample. */}
        {example && (
          <p className="hero-note">
            {sample ? (
              <>
                <strong>This is a sample.</strong> I read a real serve filmed by {sample.author} (
                <a href={sample.url} target="_blank" rel="noopener noreferrer">
                  {sample.licence}
                </a>
                ), to show what you get back.
              </>
            ) : (
              <>
                <strong>This is an example.</strong> It comes from a simulated serve, so you can see what you get back.
              </>
            )}
          </p>
        )}
      </section>
      {/*
       * Check it (Summit S1.2): how you'll know on court, what the next video checks, and,
       * after a drill, what to do about how it went. Its own section, so on a laptop the fix's
       * one action sits between the step and this, on the first screen; on a phone the action
       * is the bar.
       */}
      {(six || loop) && (
        <section className="hero-after fix-check" aria-labelledby="check-title">
          <h2 className="fix-label" id="check-title">
            How you’ll know
          </h2>
          {six && <p className="fix-check-know">{six.know}</p>}
          {six && <p className="hero-note">{six.confirm}</p>}
          {loop && (
            <p className="hero-note">
              <Cue text={loopNext(loop, loopStuck)} />
            </p>
          )}
        </section>
      )}

      {/* The level, asked once on the first serve (N2.12): it orders the faults
          (arm before legs at club level and below), so it is asked where the
          order first shows, just under the first screen, and gone once told. */}
      {firstServe && !example && onPickTier && statedTier === undefined && !levelAnswered && isLive(analysis) && (
        <section className="level-ask" aria-label="Your level">
          <div className="levelled levelled--ask">
            <span className="levelled-text">{levelled ?? 'I’ve put the fixes in order for a club player'}. Not you?</span>
            <button className="levelled-btn" onClick={() => setAsking((v) => !v)} aria-expanded={asking}>
              {asking ? 'Close' : 'Change'}
              <Icon name="chevron" size={13} />
            </button>
          </div>
          {asking && (
            <LevelPicker
              value={statedTier}
              estimated={analysis.triage?.tier?.current}
              onChange={(tier) => {
                setLevelAnswered(true)
                onPickTier(tier)
              }}
            />
          )}
        </section>
      )}

      {!studio && comparison}

      {studio && watchBody && watchBlock(watchBody)}

      {example && !besideModel && (
        <section className="watch" aria-labelledby="model-title">
          <h2 className="t-headline" id="model-title">
            A model serve to watch
          </h2>
          <ModelServe racket={analysis.handedness} />
        </section>
      )}

      {analysis.serves && analysis.serves.count > 1 && (
        <section className="serves">
          <p className="serves-lead">
            Showing serve <strong>{analysis.serves.index + 1}</strong> of {analysis.serves.count} in this video.
          </p>
          {consistency && (
            <p className="serves-spread">
              <Cue text={consistencyHeadline(consistency)} />
            </p>
          )}
          {scoring && !consistency && (
            <div className="serves-scoring" style={SCORING_ROW}>
              <p className="serves-spread" role="status">
                {scoring.stopping
                  ? 'Stopping. I’ll compare the serves already scored.'
                  : `I’m scoring each serve in this clip to compare them, ${scoring.done} of ${scoring.total} done.`}
              </p>
              {onStopScoring && !scoring.stopping && (
                <button type="button" className="chip chip--button" onClick={onStopScoring} aria-label="Stop scoring the serves">
                  Stop
                </button>
              )}
            </div>
          )}
          {onPickServe && (
            <div className="serves-pick">
              {Array.from({ length: analysis.serves.count }, (_, i) => (
                <button
                  key={i}
                  className={`serve-chip${i === analysis.serves.index ? ' is-on' : ''}`}
                  onClick={() => i !== analysis.serves.index && onPickServe(i)}
                  aria-current={i === analysis.serves.index}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/*
       * More on this serve (Summit S1.2): one fold for everything after the fix, so the report
       * keeps one "what next" and no stacked exits. Why the fix matters and the steps after it,
       * what the number means, the second fix and the rest, how this serve compares with your
       * usual, your whole serve to play, how it went, and everything I measured.
       */}
      <details className="report-more" open={moreOpen} onToggle={(e) => setMoreOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary className="report-more-head">
          <span>More on this serve</span>
          <Icon name="chevron" size={18} />
        </summary>
        <div className="report-more-body">
          {whyBlock}
          {stepsBlock}
          {scoreWhy}
          {secondBlock}
          {momentCard}
          {againstBest && (
            <p className="against-best">
              <Cue text={againstBest} />
            </p>
          )}

          {self && self.usual.length + self.best.length > 0 && (
            <section className="own-read" aria-labelledby="own-title">
              <h2 className="t-headline" id="own-title">
                Compared with your usual serve
              </h2>
              <ul>
                {[...self.usual, ...self.best].map((f) => (
                  <li key={f.metricId} className={`own-row own-row--${f.band}`}>
                    <Icon name={f.band === 'towards' ? 'up' : f.band === 'away' ? 'warn' : 'progress'} size={18} />
                    <span>
                      <Cue text={f.line} />
                      <small className="tnum">
                        {f.readout}. Usually: {f.referenceReadout.charAt(0).toLowerCase() + f.referenceReadout.slice(1)}.
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!studio && watchBody && (
            <section className="watch more-block" aria-labelledby="watch-title">
              <h2 className="block-title" id="watch-title">
                Watch your whole serve
              </h2>
              <div className="watch" ref={playerRef}>
                {watchBody}
              </div>
            </section>
          )}

                {(onTagServe || onTagOutcome) && (
            <section className="serve-tags more-block" aria-label="What you said about this serve">
              <h2 className="block-title">How this serve went</h2>
              {onTagServe && (
                <div className="serve-tags-row">
                  <span className="serve-tags-lead">Which serve</span>
                  <div className="serve-tags-options">
                    {([1, 2] as const).map((n) => (
                      <button
                        key={n}
                        className={`serve-tag${serveNumber === n ? ' is-on' : ''}${serveNumber === undefined && serveGuess?.serveNumber === n ? ' is-guess' : ''}`}
                        aria-pressed={serveNumber === n}
                        onClick={() => onTagServe(serveNumber === n ? undefined : n)}
                      >
                        {SERVE_NUMBER_LABEL[n]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {serveNumber === undefined && serveGuess && <p className="serve-tags-guess">{guessLine(serveGuess)}</p>}
              {onTagOutcome && (
                <div className="serve-tags-row">
                  <span className="serve-tags-lead">Where it landed</span>
                  <div className="serve-tags-options">
                    {SERVE_OUTCOMES.map((o) => (
                      <button
                        key={o}
                        className={`serve-tag${outcome === o ? ' is-on' : ''}`}
                        aria-pressed={outcome === o}
                        onClick={() => onTagOutcome(outcome === o ? undefined : o)}
                      >
                        {OUTCOME_LABEL[o]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {fullRead ? (
            <section className="more-whole" aria-labelledby="whole-title">
              <h2 className="t-headline" id="whole-title">
                Everything I measured
              </h2>
                {analysis.speed && 'miss' in analysis.speed && (
                  <section className="speed-why" aria-label="Serve speed">
                    <h2 className="block-title">Serve speed</h2>
                    <p className="speed-range">{SPEED_MISS_LINE[analysis.speed.miss]}</p>
                  </section>
                )}

                {analysis.serves && analysis.serves.count > 1 && onCheckConsistency && !consistency && !scoring && (
                  <section className="serves-compare">
                    <button className="btn btn--ghost btn--full" onClick={onCheckConsistency}>
                      <Icon name="target" size={16} />
                      {analysis.serves.count > MAX_CONSISTENCY_SERVES
                        ? `Score your last ${MAX_CONSISTENCY_SERVES} serves`
                        : `Score all ${analysis.serves.count} serves in this clip`}
                    </button>
                  </section>
                )}

                {consistency && (
                  <ConsistencyPanel
                    consistency={consistency}
                    onDismiss={() => setHidSpreads(true)}
                    pair={servePair}
                    createdAt={analysis.createdAt}
                    bestGap={bestGap}
                    gapDelta={basketGapDelta}
                    clipServes={analysis.serves?.count}
                  />
                )}

                {tossMap && (
                  <section className="block">
                    <h2 className="block-title">{tossMap.axis === 'ahead' ? 'Your tosses, front to back' : 'Your tosses, side to side'}</h2>
                    <TossMap map={tossMap} />
                  </section>
                )}

                {!example && analysis.quality.warnings.length > 0 && (
                  <section className="notes">
                    {analysis.quality.warnings.map((w) => (
                      <p key={w} className="note">
                        {w}
                      </p>
                    ))}
                  </section>
                )}

                <section className="reading" aria-label="What I saw in this video">
                  <h2 className="block-title">What I saw in this video</h2>
                  <div className="reading-chips">
                    {onFlipHandedness ? (
                      <button className="chip chip--button" onClick={onFlipHandedness} aria-label={`${analysis.handedness === 'right' ? 'Right-handed' : 'Left-handed'}. Tap if I got your hand wrong`}>
                        {analysis.handedness === 'right' ? 'Right-handed' : 'Left-handed'}
                        <Icon name="chevron" size={13} />
                      </button>
                    ) : (
                      <span className="chip">{analysis.handedness === 'right' ? 'Right-handed' : 'Left-handed'}</span>
                    )}
                    <span className="chip">
                      {analysis.quality.view === 'side' ? 'Side view' : analysis.quality.view === 'front-back' ? 'Front / back view' : 'Angled view'}
                    </span>
                    <span className={`chip${analysis.quality.confidence < SOFT_READ ? ' chip--warn' : ''}`}>
                      {readQuality(analysis.quality.confidence)}
                    </span>
                    {analysis.diagnosis?.stance && (
                      <span className="chip">
                        <Term id="stance">{analysis.diagnosis.stance.kind === 'pinpoint' ? 'Pinpoint stance' : 'Platform stance'}</Term>
                      </span>
                    )}
                  </div>

                  {unseenLines(analysis.diagnosis).map((line) => (
                    <p key={line} className="reading-unseen">
                      {line}
                    </p>
                  ))}

                  <div className="judged">
                    <span className="t-overline judged-lead">Judged as</span>
                    <div className="judged-options">
                      {onPickServeType ? (
                        (Object.keys(SERVE_TYPES) as ServeType[]).map((t) => (
                          <button
                            key={t}
                            className={`serve-chip${analysis.serveType === t ? ' is-on' : ''}`}
                            aria-pressed={analysis.serveType === t}
                            disabled={analysis.serveType === t}
                            onClick={() => onPickServeType(t)}
                          >
                            {SERVE_TYPES[t].label}
                          </button>
                        ))
                      ) : (
                        <span className="chip">{SERVE_TYPES[analysis.serveType].label}</span>
                      )}
                    </div>
                    <p className="judged-note">{SERVE_TYPES[analysis.serveType].blurb}</p>
                  </div>

                  {levelled && (
                    <div className="levelled">
                      <span className="levelled-text">{levelled}</span>
                      {onPickTier && (
                        <button className="levelled-btn" onClick={() => setPickingLevel((v) => !v)} aria-expanded={pickingLevel}>
                          {pickingLevel ? 'Close' : 'Change'}
                          <Icon name="chevron" size={13} />
                        </button>
                      )}
                    </div>
                  )}
                  {levelled && onPickTier && pickingLevel && (
                    <>
                      <LevelPicker
                        value={statedTier}
                        estimated={analysis.triage?.tier?.current}
                        onChange={(tier) => {
                          setPickingLevel(false)
                          onPickTier(tier)
                        }}
                      />
                      {!isLive(analysis) && (
                        <p className="levelled-note">
                          The video for this report wasn’t saved, so I can’t score it again. Your new level applies from your next video.
                        </p>
                      )}
                    </>
                  )}
                  {onGlance && (
                    <button className="link-btn" onClick={onGlance}>
                      At a glance
                      <Icon name="chevron" size={13} />
                    </button>
                  )}
                </section>

                <section className="block">
                  <h2 className="block-title">Every area I scored</h2>
                  <div className="fcards">
                    {analysis.fundamentals.map((f) => (
                      <FundamentalCard
                        key={f.id}
                        fundamental={f}
                        change={deltas[f.id]}
                        breakdown={breakdowns.get(f.id)}
                        onSeek={live ? goToPhase : undefined}
                      />
                    ))}
                  </div>
                </section>

                {!analysis.diagnosis?.firingOrder && analysis.diagnosis?.legLead && (
                  <section className="block">
                    <h2 className="block-title">
                      <Term id="firingOrder">Your legs and your arm</Term>
                    </h2>
                    <p className="reading-unseen">{legLeadLine(analysis.diagnosis.legLead)}</p>
                  </section>
                )}

                {analysis.diagnosis?.firingOrder && (
                  <section className="block">
                    <h2 className="block-title">
                      <Term id="firingOrder">The order your body moved in</Term>
                    </h2>
                    <FiringTimeline chain={analysis.diagnosis.chain} order={analysis.diagnosis.firingOrder} />
                  </section>
                )}
            </section>
          ) : (
            <Locked feature="breakdown">
              {plan.length > 1 && (
                <p>
                  <strong className="tnum">{plan.length - 1}</strong> more {plan.length === 2 ? 'fix' : 'fixes'} after this one, worst first.
                </p>
              )}
              <div className="locked-rows">
                {analysis.fundamentals.map((f) => (
                  <Fragment key={f.id}>
                    <span>{f.label}</span>
                    <span className="tnum">{f.score}</span>
                  </Fragment>
                ))}
              </div>
            </Locked>
          )}

        </div>
      </details>

      {/* Ground-truth fixtures, behind `?fixture`: no ordinary player meets this. */}
      {fixtureExport && isLive(analysis) && (
        <details className="report-more">
          <summary className="report-more-head">
            <span>Save as a test fixture</span>
            <Icon name="chevron" size={18} />
          </summary>
          <div className="report-more-body">
            <p className="note">Six clips clear the gate. Film them in this order; the first one matters most.</p>
            {FIXTURE_PLAN.map((f) => (
              <p className="note" key={f.n}>
                {f.n}. {f.what} {f.why}
              </p>
            ))}
            <button
              className="btn btn--ghost btn--full"
              onClick={() => void import('../dev/exportFixture').then((m) => setSaved(m.downloadFixture(analysis as Analysis)))}
            >
              Save as test fixture
            </button>
            {saved && (
              <>
                <p className="note">
                  Saved {saved.file}. {saved.gaps.length === 0 ? 'Nothing left to fill in.' : `${saved.gaps.length} things left before it counts as ground truth.`}
                </p>
                {saved.gaps.map((gap) => (
                  <p className="note" key={gap}>
                    {gap}
                  </p>
                ))}
              </>
            )}
          </div>
        </details>
      )}

      <p className="fineprint">
        {example
          ? sample
            ? 'I read this from an openly licensed video of someone else’s serve. Nothing on this page is about yours.'
            : 'Built from a simulated serve. Nothing on this page was measured from a video.'
          : isLive(analysis)
            ? `Measured on this ${deviceNoun()}. Nothing was uploaded.` +
              (keepFailed ? ` I couldn’t keep this video on the ${deviceNoun()}, so it won’t play here later.` : '')
            : kept
              ? `Measured on this ${deviceNoun()}. Nothing was uploaded, and the video stays on this ${deviceNoun()}.`
              : keepsClips
                ? `Measured on this ${deviceNoun()}. Nothing was uploaded, and this video wasn’t kept.`
                : `Measured on this ${deviceNoun()}. Nothing was uploaded, and the video was never saved.`}
      </p>

      <div className="report-bar">
        {example ? (
          <button className="btn btn--primary btn--big report-bar-main" data-first="action" onClick={onAnalyzeAnother}>
            <Icon name="camera" size={20} />
            Film your serve
          </button>
        ) : (
          <>
            <button className="btn btn--primary btn--big report-bar-main" data-first="action" onClick={() => setLesson(0)}>
              Start the drill
            </button>
            <button className="round-btn" onClick={onAnalyzeAnother} aria-label="Film another serve">
              <Icon name="camera" size={22} />
            </button>
          </>
        )}
      </div>

      <Sheet
        wide
        open={lesson !== undefined}
        onClose={() => setLesson(undefined)}
        title={lesson !== undefined && plan[lesson] ? drillOf(plan[lesson]).name : ''}
      >
        {lesson !== undefined && plan[lesson] && (
          <DrillCard
            item={{ ...plan[lesson], drill: drillOf(plan[lesson]) }}
            miss={missOf(plan[lesson])}
            measured={lesson === 0 ? measured : undefined}
            cause={lesson === 0 ? cause?.line : undefined}
            racket={analysis.handedness}
            own={example ? undefined : analysis}
            ownGood={plan[lesson].flaw ? ownGoodLine(sessions, analysis, plan[lesson].flaw!) : undefined}
            check={lesson === 0 ? check : undefined}
            rung={rungOf(plan[lesson])}
            onLadderStep={onLadderStep}
            onFilmCheck={
              onFilmCheck && plan[lesson].flaw
                ? () => {
                    const item = plan[lesson]
                    setLesson(undefined)
                    onFilmCheck(item.flaw!, item.drill.name)
                  }
                : undefined
            }
            drilled={
              lesson === 0 && drilledCheck && drilledLadder && drilledRung >= 0 ? (
                <DrilledLine
                  check={drilledCheck}
                  rung={drilledRung}
                  steps={drilledLadder.steps.length}
                  stepName={drilledLadder.steps[drilledRung + 1]?.name}
                  onLadderStep={onLadderStep}
                />
              ) : undefined
            }
            season={
              lesson === 0 &&
              practice &&
              (practice.drill.name === firstDrill.name || practice.drill.name === first.drill.name || practice.label === (focusRow?.label ?? first.title)) ? (
                <PracticeCard focus={practice} onLogDrill={onLogDrill} onUndoDrill={practice.drilled ? onUndoDrill : undefined} sameAsFocus />
              ) : undefined
            }
          />
        )}
      </Sheet>

      {shareSheet}
    </div>
  )
}
