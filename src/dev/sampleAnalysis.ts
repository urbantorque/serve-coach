/**
 * Builds a complete Analysis from the synthetic serve rig, with no camera and
 * no video file.
 *
 * Not dev-only, whatever the folder name suggests: "See an example report" on
 * an empty home screen is this, and it is the first thing a real first-time
 * player sees. Dynamic import keeps it out of the initial bundle — that is what
 * the `import()` buys, not exclusion from the build. The rig it is built on
 * therefore lives in `lib/analysis` rather than under `__tests__`, so that
 * editing it is visibly editing something a user can reach.
 */
import { pickFocus } from '../lib/analysis/analyze'
import { measure } from '../lib/analysis/metrics'
import { buildPhases, detectServe } from '../lib/analysis/phases'
import { statusOf } from '../lib/analysis/geometry'
import { diagnose } from '../lib/analysis/diagnose'
import { assessResilience, triage } from '../lib/analysis/triage'
import { causalFocus } from '../lib/analysis/verdict'
import { overallOf } from '../lib/analysis/coaching'
import { buildConsistency } from '../lib/analysis/consistency'
import { swingTrack } from '../lib/storage/poseTrack'
import { findPracticeFocus } from '../lib/practice'
import { KEEP_STILLS, type PracticeLog, type Session, type ServeTag } from '../lib/storage/db'
import type { Analysis, Frame } from '../lib/analysis/types'
import { buildServe, type ServeDials } from '../lib/analysis/syntheticServe'
import { assessSpatial, viewFromCourtYaw } from '../lib/analysis/spatial'

/**
 * A clip matching the sample analysis's duration, so the player and its canvas
 * overlay can be mounted without filming anything.
 *
 * Given the analysis it stands in for, it draws that serve's body into the
 * picture (Summit S0.1), the rig's figure at the rig's own points, so what the
 * report paints over the clip lands on a body. Without it the tour shot a lone
 * coral forearm on an empty court and judged that as the report a player sees.
 * The rig films at an aspect of one, so the clip is square and its points map
 * straight onto it. Frame `i` of the clip is the analysis at the same share of
 * its window, which is how `fitToClip` will squeeze the analysis back onto it.
 * Without the analysis it is a blank court, as it was.
 */
export async function sampleClip(seconds: number, width = 480, height = 480, body?: Analysis): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const stream = canvas.captureStream(0)
  const track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack
  const rec = new MediaRecorder(stream, { mimeType: 'video/webm' })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)

  const paint = body?.frames.length ? await bodyPainter(body, width, height) : undefined
  rec.start()
  const frames = Math.round(seconds * 30)
  for (let i = 0; i < frames; i++) {
    ctx.fillStyle = '#12202a'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#1b3040'
    ctx.fillRect(0, height * 0.82, width, height * 0.18)
    if (paint) paint(ctx, i / frames)
    else {
      ctx.fillStyle = '#4a5a68'
      ctx.font = '16px sans-serif'
      ctx.fillText(`sample frame ${i + 1}`, 16, 30)
    }
    track.requestFrame()
    await new Promise((r) => setTimeout(r, 8))
  }
  rec.stop()
  await new Promise((r) => (rec.onstop = r))
  return URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }))
}

/**
 * Paints the rig's body into the stand-in clip at a share `u` of its length,
 * placed on the picture's own points. Loaded only when a clip asks for a body.
 */
async function bodyPainter(a: Analysis, w: number, h: number): Promise<(ctx: CanvasRenderingContext2D, u: number) => void> {
  const [{ paintPose }, { statureOf }, { LM }] = await Promise.all([
    import('../lib/figure/stage'),
    import('../lib/figure/shape'),
    import('../lib/analysis/geometry'),
  ])
  const place = (p: { x: number; y: number }) => ({ x: p.x * w, y: p.y * h })
  let stature = 0
  let floor = 0
  for (const f of a.frames) {
    const placed = f.image.map(place)
    stature = Math.max(stature, statureOf(placed))
    for (const k of [LM.leftHeel, LM.rightHeel, LM.leftToe, LM.rightToe]) floor = Math.max(floor, placed[k].y)
  }
  const at = { place, scale: w, ox: 0, oy: 0, stature, floor }
  const { start, end } = a.window
  return (ctx, u) => {
    // `fitToClip` puts the window's start at the clip's start and its end at 0.98 of the clip.
    const t = start + (u * (end - start)) / 0.98
    let best = 0
    for (let k = 1; k < a.frames.length; k++) if (Math.abs(a.frames[k].t - t) < Math.abs(a.frames[best].t - t)) best = k
    paintPose(ctx, a.frames[best], at, { racket: a.handedness, material: 'silver', rim: 0.7, ground: 0.6 })
  }
}

/**
 * Squeeze a sample analysis onto a clip of a different length.
 *
 * MediaRecorder decides how long the generated clip actually is, and it is
 * never quite what was asked for. Without this the analysis refers to times
 * past the end of the video, every keyframe after the middle clamps to the last
 * frame, and the player looks broken when it is not.
 */
export function fitToClip(analysis: Analysis, duration: number): Analysis {
  const span = analysis.window.end - analysis.window.start
  // `duration` can be NaN when the metadata probe timed out, and NaN fails
  // `<= 0` — it would scale every frame and phase time to NaN.
  if (span <= 0 || !(duration > 0)) return analysis
  const scale = (duration * 0.98) / span
  const at = (t: number) => (t - analysis.window.start) * scale

  return {
    ...analysis,
    frames: analysis.frames.map((f) => ({ ...f, t: at(f.t) })),
    phases: analysis.phases.map((p) => ({ ...p, t: at(p.t) })),
    window: { start: 0, end: duration * 0.98 },
  }
}

/**
 * Serves dialled to reach a screen that is otherwise hard to get to.
 *
 * `?demo=injury` and `?demo=refused` exist because both of those screens are
 * decided by the engine rather than by a prop — you cannot navigate to them, you
 * have to produce a serve or a clip that triggers one. Which meant that until
 * now the only way to look at the injury banner was to go and film somebody
 * collapsing sideways, and the only way to look at the refusal was to film
 * something bad enough to be thrown out. Neither got looked at.
 *
 * These are dials into the same rig every other demo uses, not fixtures with the
 * answers written in: the injury clip earns its flag through `injuriesIn`, and
 * the refused clip earns its rejection through `rejectionFor`, exactly as a real
 * one would.
 */
/**
 * How a demo serve leaves the racket (S4.8): a kick a few degrees up and a
 * flat a few down, each with the range a 60 fps clip from the speed placement
 * typically carries, so the two read apart.
 */
export const DEMO_LAUNCH = {
  flat: { deg: -5.5, low: -9.7, high: -1.3 },
  kick: { deg: 3.5, low: -0.7, high: 7.7 },
} as const

export const DEMO_DIALS: Record<string, Partial<ServeDials>> = {
  // A spine folding well past the absolute limit, plus a tray grip rotated hard
  // through the ball: the lumbar flag and the wrist flag together.
  //
  // The forearm drop is 0.25 rather than 0.4. It was chosen when 0.4 stretched
  // the forearm to 1.40× the upper arm; the re-posed arm holds its lengths to
  // 0.4 now (see its KNOWN LIMIT in `syntheticServe.ts`), and 0.25 still lays
  // it over enough to turn the palm up.
  //
  // The hard turn through the ball is dialled, as the name says. Since the
  // rig's arm was re-posed on real motion its default turn reads 33–39° — under
  // the wrist flag's 45° — so without it the flag came up on 13 of 24 noise
  // realisations and not at all on the clean serve this route draws. At 120°
  // it is raised on 22 of 24, and on the clean one.
  //
  // Filmed from behind the baseline, where the sideways fold lies across the
  // picture; from the side it runs along the lens and is hedged out (L1.2).
  // The arm laid over and the knees loaded since L5.2: a tray is named only on an arm
  // cocked low, and the sample's straight legs found the trophy before the lay-over.
  injury: { spineLean: 34, palmToSky: 80, trophyArmLayOver: 1, trophyForearmDrop: 0.25, trophyKneeAngle: 150, pronation: 120, cameraYaw: 8 },
  // Heavy tracker noise smears the racket hand through the swing, which is what
  // `too_blurry` is measuring. Nothing here says "reject"; the resilience pass
  // decides that on its own.
  refused: { noise: 0.05, dropout: 0.35 },
  // The example report a new player opens from the home screen (L1.9): the
  // club serve below with a racket that stays above the shoulder, so the
  // report shows what it is for — a ranked plan of two fixes in causal order,
  // a ladder under the first — rather than the fallback a serve with nothing
  // named gets. At club level the arm comes first (L3.9): the drop, then the legs.
  example: { dropBelowShoulder: -0.2 },
  // The modal club serve — rigid legs and a racket that never falls — on which
  // the trophy lands on the toss and Rhythm has nothing left to grade (L1.1):
  // `?demo=collapsed` shows the area as not measured rather than as a 0.
  collapsed: { trophyKneeAngle: 170, dropBelowShoulder: -0.25 },
  // The order the body fires in, in each of its three states, for looking at
  // (Summit S3.7). The sample's stiff legs barely rise, so the order is never
  // timed on it; these bend and drive as the rig does, then run the legs late.
  legsfirst: { trophyKneeAngle: 133, contactHipHeight: 1.09 },
  latelegs: { trophyKneeAngle: 133, contactHipHeight: 1.09, lateLegDrive: 1 },
  legstie: { trophyKneeAngle: 133, contactHipHeight: 1.09, lateLegDrive: 0.75 },
  // A recognisable club serve: legs nearly straight, trunk barely coiled,
  // shoulders flat, arm folded at contact and the ball met below full reach.
  // Every one of those lands outside its band, which is the only state in which
  // `TargetShape` draws anything at all — a clean serve correctly shows no
  // target figures, so the demo that exercises them has to be a faulty one.
  shapes: {
    trophyKneeAngle: 166,
    shoulderYaw: 62,
    hipYaw: 58,
    shoulderTilt: 5,
    // Well under the contact band, which since it was re-anchored on published
    // impact heights starts at 1.14; 1.16 used to sit below the old 1.28.
    contactReach: 1.0,
    tossElbow: 138,
  },
}

/**
 * The clip the rig pretends it filmed.
 *
 * Named rather than inlined because two things now read it: the report renders
 * its dimensions, and `keyframePoses` needs its aspect. Two literals would be
 * two chances for a drawn skeleton to be stretched against the report it sits on.
 */
const SAMPLE_VIDEO = { name: 'sample.mp4', durationMs: 3000, width: 720, height: 720 }

/** A basket of serves with a wandering contact height, for the comparison UI. */
export function sampleBasket(): Analysis[] {
  // Five serves in the clip, of which the second could not be read — which is
  // the ordinary shape of a real sweep and the one worth having the demo show.
  // Each serve carries its own place in the clip: the panel labels its chips
  // from that rather than from their position in the list, so a basket of
  // `serves.index: 0` reports would render as several serves all numbered one.
  const indices = [0, 2, 3, 4]
  // The third serve read here is met low, so the basket has a best and a
  // worst the overall score can tell apart: since L3.1 a basket's two ends
  // have to be further apart than the camera spreads that many takes of one
  // serve (`bestWorstGap`, 8 points for four), and graded on the same rows —
  // a reach of 0.97 since the demo serve's legs were straightened (L3.9).
  // It used to keep its racket high as well, which collapses the drop and
  // takes rows off its Swing card, so the pair stopped being comparable.
  const dials: Partial<ServeDials>[] = [
    { contactReach: 1.38 },
    { contactReach: 0.97 },
    { contactReach: 1.44 },
    { contactReach: 1.28 },
  ]
  return dials.map((d, i) => {
    const a = sampleAnalysis(d)
    a.serves = { count: 5, index: indices[i] }
    return a
  })
}

/**
 * A stand-in keyframe still.
 *
 * The rig has no camera, so a seeded history would be the one thing `?demo`
 * cannot show pictures for — and "Then, and now" is *entirely* pictures. The
 * right count, the right aspect and the right labels, obviously not a body.
 */
function placeholderStill(label: string): string {
  const canvas = document.createElement('canvas')
  canvas.width = 150
  canvas.height = 200
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.fillStyle = '#151a24'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#232a38'
  ctx.strokeRect(0.5, 0.5, canvas.width - 1, canvas.height - 1)
  ctx.fillStyle = '#7b8799'
  ctx.font = '13px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(label, canvas.width / 2, canvas.height / 2)
  return canvas.toDataURL('image/png')
}

/**
 * A season of practice, so the six screens that need one can be looked at.
 *
 * THE PROBLEM THIS SOLVES. `?demo` builds one report, and a third of this app is
 * about what happens across many: the trend chart, the delta bars, the
 * repeatability trend, "Your records", "Then, and now", the six-week milestone,
 * the practice card's improving/stuck/slipping verdicts and the streak lines.
 * Every one of those needs a history spanning weeks, which until now could only
 * be produced by going out and filming for weeks. So they shipped unwalked —
 * and two of the defects found on 2026-08-16 lived in exactly that gap, one of
 * them a disagreement between the home card and the report that is only visible
 * with both on screen and a recalibration in the history.
 *
 * WHAT IS DELIBERATELY IN IT. Each of these turns on a branch that is otherwise
 * unreachable, and none of them is decoration:
 *
 *   · **Eight trips over eleven weeks**, chained so `tripsOf` cuts them where
 *     intended — past `MILESTONE_SPAN_MS`, so `sixWeekMilestone` speaks, and
 *     inside `STREAK_GAP_MS`, so the streak and longest-run lines do.
 *   · **A rubric break** three trips in. `currentRubricEra` should cut the
 *     records, the rolling average and the practice window at it while the
 *     chart still draws the older points behind a rule.
 *   · **Two kick serves** among the flat ones, so the "showing your flat serves
 *     only" aside appears with a real count behind it.
 *   · **Baskets on four of the trips**, so the repeatability trend has more than
 *     one point and `recurring` can name an element that came last twice.
 *   · **Keyframe stills on the newest reports only**, which is what `KEEP_STILLS`
 *     leaves behind — so "Then, and now" picks its pair the way it will in life
 *     rather than always finding pictures.
 *   · **A drill logged twice against the weakest measurement**, which is the
 *     branch `practiceHeadline` splits "stuck" on.
 *   · **Enough side-on flat serves for a baseline**, across more than three trips,
 *     and **a newest serve with the knees bent further**, so "Against your own
 *     serve" has something true to say on the report it opens to.
 *
 * WHAT IT IS NOT. Not fixtures, not stored, and not evidence about anything:
 * every serve in here is the synthetic rig with its dials moved, so the numbers
 * are the rig's numbers. It exists to make screens reachable, not to validate
 * them.
 */
export function sampleHistory(now = Date.now()): {
  sessions: Session[]
  practice: PracticeLog[]
  tags: ServeTag[]
} {
  const DAY = 24 * 60 * 60 * 1000

  /**
   * Trips, oldest first: how many days back, and what was hit on each.
   *
   * `sore` folds the spine or turns the wrist past `injuriesIn`'s absolute
   * limits on one serve of that trip, which is what `strain.ts` counts. The two
   * are placed to produce both halves of that block at once, which is the state
   * worth being able to look at and one no clean history reaches:
   *
   *   · **`back` on three of the last six answerable trips, including the most
   *     recent** — a live pattern, so `recurringStrain` speaks.
   *   · **`wrist` on the second and third trips and never since** — five clean
   *     trips, inside `STRAIN_WINDOW` and past `CLEARED_TRIPS`, so
   *     `clearedStrain` speaks about the same history in the other direction.
   *
   * Deliberately one serve per sore trip rather than all of them, because a trip
   * counting once however many of its serves were flagged is the property most
   * worth being able to see on a screen.
   */
  const trips: {
    daysAgo: number
    serves: { reach: number; kick?: boolean; basket?: boolean; sore?: 'back' | 'wrist'; knees?: number }[]
  }[] = [
    { daysAgo: 77, serves: [{ reach: 1.11 }, { reach: 1.14, basket: true }, { reach: 1.1 }] },
    { daysAgo: 69, serves: [{ reach: 1.13 }, { reach: 1.15, sore: 'wrist' }] },
    { daysAgo: 61, serves: [{ reach: 1.12 }, { reach: 1.16 }, { reach: 1.13, sore: 'wrist' }] },
    // The recalibration lands here — everything from this trip on is rubric 2.
    { daysAgo: 47, serves: [{ reach: 1.18, basket: true }, { reach: 1.15 }, { reach: 1.17 }, { reach: 1.16 }] },
    { daysAgo: 39, serves: [{ reach: 1.2 }, { reach: 1.19, kick: true }, { reach: 1.21, sore: 'back' }, { reach: 1.2 }, { reach: 1.19 }] },
    { daysAgo: 25, serves: [{ reach: 1.24, basket: true }, { reach: 1.22 }, { reach: 1.23 }] },
    { daysAgo: 12, serves: [{ reach: 1.27, sore: 'back' }, { reach: 1.25, kick: true }, { reach: 1.26 }, { reach: 1.26 }, { reach: 1.25 }] },
    // Knees from 170 to 125 on the newest: a move past the camera's reach on the
    // knee, about 42 degrees on the app's read (S3.3).
    { daysAgo: 3, serves: [{ reach: 1.31, basket: true }, { reach: 1.29 }, { reach: 1.3, sore: 'back' }, { reach: 1.3, knees: 125 }] },
  ]

  const sessions: Session[] = []
  let n = 0

  for (const [t, trip] of trips.entries()) {
    for (const [i, serve] of trip.serves.entries()) {
      // Minutes apart inside a trip, which is what `sameTrip` is measuring.
      const createdAt = now - trip.daysAgo * DAY + i * 11 * 60 * 1000
      // The same dials `?demo=injury` uses, split by joint, so each flag is
      // earned through `injuriesIn` here too rather than written onto the
      // report. `injury` sets both at once; this history needs them apart.
      const sore =
        serve.sore === 'back'
          ? { spineLean: DEMO_DIALS.injury.spineLean, cameraYaw: DEMO_DIALS.injury.cameraYaw }
          : serve.sore === 'wrist'
            ? {
                palmToSky: DEMO_DIALS.injury.palmToSky,
                trophyForearmDrop: DEMO_DIALS.injury.trophyForearmDrop,
              }
            : {}
      const a = sampleAnalysis({ contactReach: serve.reach, ...sore, ...(serve.knees ? { trophyKneeAngle: serve.knees } : {}) })
      const { frames: _f, ...rest } = a
      void _f

      const session = {
        ...rest,
        // The real key shape, so `clipIdOf` collapses a re-swept basket the way
        // it does in life.
        id: `serve-demo${n}-0`,
        createdAt,
        serveType: serve.kick ? ('kick' as const) : ('flat' as const),
        scoringVersion: t < 3 ? 1 : 2,
        // A speed that creeps up over the season (C5), so the chart on
        // Progress has trips to tell apart; ±6%, a 60 fps clip's range, and
        // each type's launch (`DEMO_LAUNCH`).
        speed: {
          speed: {
            ms: 33.4 + t * 0.62 + i * 0.25,
            low: (33.4 + t * 0.62 + i * 0.25) * 0.94,
            high: (33.4 + t * 0.62 + i * 0.25) * 1.06,
            samples: 3,
            span: 0.05,
            depthAngle: 4,
            pinned: true,
            launch: serve.kick ? DEMO_LAUNCH.kick : DEMO_LAUNCH.flat,
          },
        },
      } as Session

      if (serve.basket) {
        const basket = sampleBasket().map((b, k) => ({
          ...b,
          // Widening early, tightening later: the gap trend is the one chart
          // whose improvement is a number going down.
          overall: Math.round(b.overall + (8 - t) * (k % 2 ? 1.4 : -1.4)),
        }))
        session.consistency = buildConsistency(basket, 5)
      }

      sessions.push(session)
      n++
    }
  }

  // `listSummaries` hands back newest first, and several readers say out loud
  // that they must not depend on that — so the demo supplies it that way and
  // any that quietly does will show it here.
  sessions.reverse()

  /*
   * Stills on the newest `KEEP_STILLS`, which is the prune's own rule applied
   * rather than a guess at how many is realistic.
   *
   * It matters to more than one screen. "Then, and now" chooses its pair by
   * counting back exactly this far and then *fetching* to see whether the
   * pictures really survived, so a seed that gave stills to everything would
   * make that screen appear on terms no real history ever meets, and a seed
   * that gave them to too few would make it never appear at all — which is what
   * happened on the first attempt at this list.
   */
  sessions.forEach((s, i) => {
    if (i < KEEP_STILLS) {
      s.phases = s.phases.map((p) => ({ ...p, thumbnail: placeholderStill(p.label) }))
    }
  })

  /*
   * Two drills logged against whatever the card is actually going to name.
   *
   * Asked of `findPracticeFocus` rather than guessed at: `drilled` only reaches
   * a sentence when the logs and the focus agree on a measurement id, so a
   * hard-coded id here would silently produce the never-logged branch instead
   * of the drilled one, which is the pair this seed exists to show.
   */
  const focus = findPracticeFocus(sessions)
  const practice: PracticeLog[] = focus
    ? [
        { id: `${focus.metricId}-a`, metricId: focus.metricId, drill: focus.drill.name, assignedAt: now - 20 * DAY, doneAt: now - 20 * DAY },
        { id: `${focus.metricId}-b`, metricId: focus.metricId, drill: focus.drill.name, assignedAt: now - 6 * DAY, doneAt: now - 6 * DAY },
      ]
    : []

  // Every fifth serve a second, with where each landed, so a season can show
  // second serves as their own view and the in-rates have something to count,
  // and still leaves enough firsts for a baseline.
  // And where in the box each one that went in landed (Summit S4.6), mostly down the T.
  const OUTCOMES = ['in', 'in', 'long', 'in', 'net', 'in'] as const
  const PLACES = ['t', 'wide', 't', 'body', 't'] as const
  const tags: ServeTag[] = sessions
    .filter((s) => s.serveType === 'flat')
    .map((s, i) => ({
      id: s.id,
      serveNumber: i % 5 === 4 ? 2 : 1,
      outcome: OUTCOMES[i % 6],
      ...(OUTCOMES[i % 6] === 'in' ? { placement: PLACES[i % 5] } : {}),
      taggedAt: s.createdAt,
    }))

  return { sessions, practice, tags }
}

export function sampleAnalysis(dials: Partial<ServeDials> = {}, tier?: number, fps = 32): Analysis {
  // A recognisably club-level serve: stiff legs, a racket hand that stops at
  // the shoulder, and a tossing arm that comes down early. Since D7.1 a hand
  // level with the shoulder is a full drop, so this serve names its legs only;
  // the example report adds a shallow drop (`DEMO_DIALS.example`).
  const frames = buildServe(
    // Straight knees and planted hips: since the leg-drive floor became a full
    // extension with no jump (L3.9), 165° straightened out was a drive, and this
    // serve named nothing.
    { trophyKneeAngle: 170, contactHipHeight: 0.95, dropBelowShoulder: 0.08, tossArmHold: 0.2, contactReach: 1.2, ...dials },
    fps,
  )
  const skel = detectServe(frames, fps)
  // Filed the way `assessQuality` files a real clip, against the court. This
  // was its own rule — shoulders under a tenth of standing height apart — which
  // called shoulders pointing at the lens side-on; a real server has their back
  // to the guide's camera, and the rig now stands like one.
  const view = viewFromCourtYaw(assessSpatial(frames, skel.keys.ready, skel.bodyHeight, skel).court_yaw_deg)
  const fundamentals = measure(frames, skel, view === 'side')
  const phases = buildPhases(frames, skel.keys)

  // The diagnostic half of the pipeline, run for real. Without it the demo
  // renders a report whose focus comes from the measurement ranking, which is
  // the fallback rather than the behaviour — no injury flag, no named fault, no
  // tier line, and no way to look at any of them without filming a serve.
  const diagnosis = diagnose(frames, skel, { tier })
  const verdict = triage(diagnosis, assessResilience(frames, skel))

  const overall = overallOf(fundamentals)

  return {
    id: 'demo',
    createdAt: Date.now(),
    scale: { bodyHeight: skel.bodyHeight, groundY: skel.groundY },
    serveType: 'flat',
    // Square: the rig builds image coordinates in a space where x and y already
    // share a unit, which is what an aspect of 1 means to the player.
    video: SAMPLE_VIDEO,
    handedness: skel.racket,
    quality: {
      confidence: 0.86,
      warnings: ['This is a sample report built from a simulated serve, not a real video.'],
      view,
      sampledFps: fps,
      swingSamples: Math.max(0, skel.keys.contact - skel.keys.drop),
    },
    phases,
    fundamentals,
    overall,
    overallStatus: statusOf(overall),
    // The real chooser, both halves of it. A harness that reimplements what it
    // is meant to be previewing drifts away from the app silently and then
    // demonstrates behaviour that does not exist — which is exactly what
    // happened when the focus moved to the named fault and this line was left
    // calling the ranking on its own.
    focus: causalFocus(verdict) ?? pickFocus(fundamentals),
    diagnosis,
    triage: verdict,
    // The same call `analyze` makes, so the demo shows the branch a pruned
    // report reaches rather than a rig-only shortcut around it.
    track: swingTrack(frames, phases[0].frame, phases[phases.length - 1].frame, SAMPLE_VIDEO.width / SAMPLE_VIDEO.height),
    frames,
    window: { start: frames[0].t, end: frames[frames.length - 1].t },
    serves: { count: 1, index: 0 },
    // A club serve's speed as the reader states one (N2.7): 130 km/h, the
    // range a 60 fps clip from the speed placement typically carries, and a
    // flat serve's launch a few degrees down (S4.8). The rig flies no ball, so
    // these are the figures on the example not measured.
    speed: { speed: { ms: 36.1, low: 34.0, high: 38.4, samples: 6, span: 0.083, depthAngle: 4, launch: { deg: -4.6, low: -8.3, high: -1.2 }, path: sampleStruckPath(frames, skel.keys.trophy, skel.keys.contact, skel.racket) } },
  }
}

/**
 * Where the struck ball would have been found (C6), drawn by hand from the
 * rig's contact: the rig flies no ball, so this path, like the figure, is the
 * one part of the example not measured. Five samples a sixtieth of a second
 * apart, from just above the racket hand towards the net.
 */
function sampleStruckPath(frames: Frame[], trophy: number, contact: number, racket: 'left' | 'right') {
  const wrist = racket === 'left' ? 15 : 16
  const at = frames[contact].image[wrist]
  const net = Math.sign(at.x - frames[trophy].image[wrist].x) || 1
  return [1, 2, 3, 4, 5].map((k) => ({
    t: Math.round((frames[contact].t + k / 60) * 1e4) / 1e4,
    x: Math.round((at.x + net * 0.075 * k) * 1e4) / 1e4,
    y: Math.round((at.y - 0.09 + 0.028 * k) * 1e4) / 1e4,
  }))
}
