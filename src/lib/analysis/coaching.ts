import type { ServeType } from '../storage/prefs'
import type { BodyAxis } from './axes'
import { DRILLS, METRIC_SPECS, SERVE_TYPE_SPECS, type MetricSpec, type ServeTypeSpec } from './coachingCore'
import type { Drill, PhaseId } from './types'

/*
 * The words the report prints about each measurement. The numbers, the drills,
 * the areas and the serve types are in `coachingCore.ts` (Summit S0.4), which the
 * entry chunk carries; this file loads with the screens that print these lines.
 * Its old exports from there are passed through, so nothing that imported them
 * from here has to change.
 */
export { DRILLS, FUNDAMENTALS, isMeasured, overallOf } from './coachingCore'

/**
 * Copy for every measurement the app makes: its spec, and its words.
 *
 * `insight` is what the body did and is always shown. `fix` is the instruction
 * and is only shown when the measurement falls outside its band, so the report
 * reads as praise where praise is due and as an order where it is not.
 *
 * Every string here is a command, not a description. Two rules, both enforced by
 * `voice.ts` and tested over this whole file: at most twenty-five words, at most
 * two sentences. The key words carry `**markers**` so a player scanning the page
 * on a court sees the instruction before they read the sentence around it.
 */
export interface MetricCopy extends MetricSpec {
  /** What the band stands on. A row with nothing to cite is a reading instead (`READINGS`). */
  source: BandSource
  insight: { low: string; ok: string; high: string }
  /**
   * The miss said as a player would, for the report's headline when this row
   * leads the fixes (Voice V1.2): "Your arm stays straight in the racket drop",
   * where the row's own name, "Elbow in the racket drop", only says where to
   * look. One per side that has a fix.
   */
  title?: { low?: string; high?: string }
  fix: { low: string; high: string }
}

/**
 * What a graded band stands on (D2.1). One of two things, and nothing else:
 *
 * - `study`: published figures the band is drawn from, converted to this
 *   engine's units, from the sources in `ANALYSIS-REVIEW.md` §3.5 and the
 *   research brief behind it.
 * - `motion`: no study gives a figure, so the band was re-derived on real
 *   serve motion — the forty Bath serves read inside it from every placement —
 *   and the fault it names was dialled into the rig and reads outside it.
 *   `bands.test.ts` re-checks both halves.
 *
 * A band with neither is a guess, and a guess is not graded: the measurement
 * moves to `READINGS` and is shown without a band.
 */
export type BandSource = { study: string } | { motion: string }

export const METRICS: Record<string, MetricCopy> = {
  /* ------------------------------------------------------------------- toss */
  releaseHeight: {
    ...METRIC_SPECS.releaseHeight,
    title: { low: 'You let go of the ball too low', high: 'You let go of the ball too high' },
    source: {
      study:
        'Kovacs Academy 2022: the ball leaves the hand between eye level and the top of the head. Gao 2026: 1.72–1.75 m in WTA players about 1.72 m tall.',
    },
    insight: {
      low: 'You let the ball go **below eye level**, so it climbs further and wanders more on the way.',
      ok: 'You let go **at head height or higher**, so the ball has a short, steady climb.',
      high: 'You release at the **top** of your reach.',
    },
    fix: {
      low: 'Lift the ball with a straight arm and **let go at head height** or higher. Let it roll off your fingertips.',
      high: 'Keep **both heels down** until your knees have bent, and let go of the ball from there.',
    },
  },
  tossArmHold: {
    ...METRIC_SPECS.tossArmHold,
    source: {
      motion:
        "No study gives a share. The forty Bath serves hold the arm up for 72–79% of the window from every placement, and the rig’s dropped arm reads under 55.",
    },
    insight: {
      low: 'Your tossing arm **comes down early**, your front shoulder follows it, and you meet the ball lower.',
      ok: 'You **keep the tossing arm up** until the swing starts, so your shoulders stay side-on.',
      high: 'You hold the tossing arm up **through** the swing.',
    },
    fix: {
      low: '**Point at the ball** with your tossing hand until the racket starts up. Then pull that arm into your chest.',
      high: '**Pull the tossing arm into your chest** as the racket swings up. Left up, it stops your shoulders turning.',
    },
  },
  tossPathWobble: {
    ...METRIC_SPECS.tossPathWobble,
    source: {
      motion:
        "No study measures the hand’s line. The forty Bath serves drift 0.2–1.6% of height from every placement, and the rig’s wandering hand reads over 3.",
    },
    /*
     * The axis-neutral wording, which is what the base card has to be.
     *
     * "Drifts sideways" lived here for as long as the measurement did, and on
     * the framing this app recommends it was describing an axis the number
     * barely contained. The line below asserts only what every reading of this
     * measurement has in common — the hand left its line — and `AXIS_COPY` says
     * which way once the camera has been asked.
     */
    insight: {
      low: 'Your tossing hand goes **perfectly straight** up.',
      ok: 'Your tossing hand goes **straight** up and stays on one line.',
      high: 'Your tossing hand **moves off a straight line** as it lifts, so the ball goes up somewhere new each serve.',
    },
    fix: {
      low: '',
      high: '**Keep your wrist still** and lift with your whole arm. Toss straight up so the ball comes back down into your hand.',
    },
  },

  /*
   * The two measurements taken from the ball itself rather than from the arm.
   * Both are absent unless the ball was actually tracked — see `trackBall`. A
   * toss judged only from the hand misses the two faults a coach spots first,
   * because both of them happen after the ball has left the fingers.
   */
  tossPeakHeight: {
    ...METRIC_SPECS.tossPeakHeight,
    title: { low: 'Your toss height is too low', high: 'Your toss height is too high' },
    source: {
      study:
        'Newton 2025, Vacek 2025, Gao 2026: skilled toss peaks of 1.82–2.08 statures from the ankle line.',
    },
    insight: {
      low: 'Your toss **peaks below** where your racket reaches, so you cut the swing short to meet it.',
      ok: 'The ball **peaks above** where you hit it, so it is moving slowly as you meet it.',
      high: 'Your toss goes **far above** where you hit it, so the ball falls fast and is hard to time.',
    },
    fix: {
      low: 'Toss so the ball peaks **about a racket length above** your racket at full stretch.',
      high: '**Toss lower**, so it peaks about a racket length above your reach. A ball falling from that high is hard to time.',
    },
  },
  contactBelowPeak: {
    ...METRIC_SPECS.contactBelowPeak,
    title: { high: 'The ball falls a long way before you hit it' },
    source: {
      study:
        'Newton 2025, Vacek 2025, Connolly 2021, Gao 2026: the ball falls 0.56–0.94 m from its apex before impact.',
    },
    insight: {
      low: 'You strike the ball at the **top** of its flight, where it barely moves.',
      ok: 'You hit the ball **as it falls** from its peak, the way strong servers time it.',
      high: 'You let the ball **fall a long way** before you hit it, so you meet it lower than you could have.',
    },
    fix: {
      low: '',
      high: '**Start the swing earlier** so you meet the ball soon after it peaks. Check your toss height first.',
    },
  },

  /* ---------------------------------------------------------------- loading */
  kneeBend: {
    ...METRIC_SPECS.kneeBend,
    title: { low: 'Your knees barely bend', high: 'You bend your knees too deep' },
    source: {
      study:
        'Jacquier-Bret & Gorce 2024, 27 studies: knee flexion at the trophy of 64.5 ± 9.7° (front) and 67.4 ± 16.4° (back).',
    },
    insight: {
      low: 'Your knees **barely bend** before the swing, so your legs have little to push up with.',
      ok: 'Your knees **bend enough** to push up hard, but not so deep that it slows you.',
      high: 'You **bend your knees deep** before the swing.',
    },
    fix: {
      low: '**Bend your knees** until they sit over your toes, then push straight up.',
      high: '**Bend your knees less**. Pushing up fast matters more than bending deep.',
    },
  },
  shoulderTilt: {
    ...METRIC_SPECS.shoulderTilt,
    title: { low: 'Your shoulders stay level', high: 'Your shoulders tilt too steeply' },
    source: {
      study:
        'Jacquier-Bret & Gorce 2024: trunk inclination at the trophy of 25.0 ± 7.1° pooled. The band is 1.5 deviations either side.',
    },
    insight: {
      low: 'Your hitting shoulder sits **level or high**, so the racket comes down across the ball instead of up at it.',
      ok: 'Hitting shoulder **down**, tossing shoulder up. That tilt sends the racket up at the ball.',
      high: 'Your shoulders **tilt steeply**, so the racket swings sharply upward.',
    },
    fix: {
      low: '**Lower the hitting shoulder** under the ball and raise the tossing one. Tilt the shoulders, never spin them.',
      high: '**Tilt from the shoulders**, not the lower back. Arching your back moves contact behind your head.',
    },
  },
  legDrive: {
    ...METRIC_SPECS.legDrive,
    title: { low: 'You never push up out of the knee bend' },
    source: {
      study:
        'Deghaies 2026: the centre of mass rises 15.8 ± 3.4% of height in professionals. Reid 2008: no leg drive cost a tenth of racket speed.',
    },
    insight: {
      low: 'You bent your knees but **never pushed up** out of the bend.',
      ok: 'You **push up** out of the knee bend, so your legs help the swing.',
      high: 'Your legs **push you up hard** into the ball.',
    },
    fix: {
      low: '**Push up** off the ground into the ball, so you land inside the baseline: up first, forward second.',
      // Empty while the band runs to the end of its own axis. It used to say a
      // big rise meant landing deep, which the hips' height cannot tell.
      high: '',
    },
  },

  /* ------------------------------------------------------------------ swing */
  dropDepth: {
    ...METRIC_SPECS.dropDepth,
    title: { low: 'Your racket hand stays too high in the drop', high: 'Your racket hand sinks too low in the drop' },
    source: {
      study:
        'Fleisig 2003: at full external rotation the upper arm sits near shoulder level and the racket falls behind. The forty Bath serves read −0.06 to −0.01.',
    },
    insight: {
      low: 'Your racket hand **stays high**, so the racket head never falls behind your back.',
      ok: 'The racket head **falls behind your back** before you swing up, and that is where racket speed comes from.',
      high: 'Your hand sinks **well below your shoulder**, which can leave the racket by your side instead of behind you.',
    },
    fix: {
      low: '**Let the racket head fall** behind you while your elbow stays up at shoulder height. Keep the grip loose.',
      high: '**Keep the elbow up** so the racket stays behind your back, not down by your side.',
    },
  },
  elbowAtDrop: {
    ...METRIC_SPECS.elbowAtDrop,
    title: { low: 'Your elbow folds too tight in the racket drop', high: 'Your arm stays straight in the racket drop' },
    source: {
      study:
        "Fleisig 2003: 104° of elbow flexion at full external rotation, 76° at the joint. Gao 2026: 52° and 67° at the racket’s low point.",
    },
    insight: {
      low: 'Your hitting arm **bends too tightly**, with the racket jammed against your back.',
      ok: 'Your hitting arm bends into an **L**: elbow up, racket head down behind you.',
      high: 'Your arm stays **straight** through the drop, so the racket circles round your side instead of falling behind your back.',
    },
    fix: {
      low: '**Bend the elbow less**, so the racket has room to fall behind your back.',
      high: '**Bend the elbow** and lead up with it, racket head down behind your back.',
    },
  },
  handUnderElbow: {
    ...METRIC_SPECS.handUnderElbow,
    source: {
      motion:
        "No study measures it. The forty Bath serves read 6.5–16% from every placement, and the rig’s racket that never falls reads 0.",
    },
    insight: {
      // Worded as a shortfall and not as a position, because one sentence has to
      // cover two rungs that describe different bodies — a hand that never gets
      // under the elbow and one that dips under it and leaves. Naming either
      // would deny the readout printed beside it for players at the other end.
      low: 'Your hand **never gets under your elbow**, so the arm pushes the ball instead of throwing it.',
      ok: 'Your hand **gets under your elbow** on the way up, so the racket swings up from below.',
      high: 'Your hand **hangs under your elbow** for a long stretch of the swing.',
    },
    fix: {
      low: '**Let the hand hang under your elbow** as the arm goes up. Keep the grip loose.',
      // Empty while the band runs to the end of its own axis: there is nothing
      // above it to correct. `tossPathWobble` carries the same blank at the
      // other end for the same reason.
      high: '',
    },
  },
  dropToContact: {
    ...METRIC_SPECS.dropToContact,
    title: { low: 'Your swing up from the drop is short', high: 'You swing up slowly from the drop' },
    source: {
      study:
        "Newton 2025: the forward swing from the racket’s low point takes 13.2 ± 2.1% of 0.97 s, about 128 ms, in high-performance men.",
    },
    insight: {
      low: 'Your swing from the racket drop to the ball is **short**. Check the racket falls fully behind you first.',
      ok: 'Your racket **swings up fast** from the drop to the ball, with no pause.',
      high: 'Your racket **moves slowly** from the drop to the ball, as if you’re steering it.',
    },
    fix: {
      low: '**Let the racket fall fully** behind your back first. A fast swing from a shallow drop is still a short one.',
      high: '**Stop steering the racket**. Serve at easy pace with a loose grip, and straighten the arm only at the ball.',
    },
  },

  /* ---------------------------------------------------------------- contact */
  contactHeight: {
    ...METRIC_SPECS.contactHeight,
    title: { low: 'You hit below full reach', high: 'You hit too high above your head' },
    source: {
      study:
        'Girard 2005: impact at 1.43 statures for beginners and 1.49 for elite servers, with the racket head 0.26 statures over the wrist (Bath).',
    },
    insight: {
      low: 'You strike **below full reach**, so the ball has less room to clear the net and still land in.',
      ok: 'You strike at **full stretch**, which gives the ball the most room over the net.',
      high: 'You strike at the **top of your reach**.',
    },
    fix: {
      low: '**Reach up** and hit at the top. Let your legs push you up into the ball.',
      high: '**Keep the toss in front** so you never lean back to reach it.',
    },
  },
  ballContactHeight: {
    ...METRIC_SPECS.ballContactHeight,
    title: { low: 'You meet the ball below full reach', high: 'You meet the ball too high' },
    source: {
      study:
        'Girard 2005, Vacek 2023: impact at 1.43 statures for beginners and 1.49–1.51 for elite and professional servers.',
    },
    insight: {
      low: 'You meet the ball **below full reach**, so it has less room to clear the net and still land in.',
      ok: 'You meet the ball at **full stretch**, which gives it the most room over the net.',
      high: 'You meet the ball at the **top of your reach**.',
    },
    fix: {
      low: '**Reach up** and hit at the top. Let your legs push you up into the ball.',
      high: '**Keep the toss in front** so you never lean back to reach it.',
    },
  },
  armExtension: {
    ...METRIC_SPECS.armExtension,
    title: { low: 'Your arm is still bent when you hit', high: 'Your arm locks straight at the hit' },
    source: {
      study:
        'Fleisig 2003, Fett 2021, Newton 2025, Jacquier-Bret & Gorce 2024: the elbow is flexed 14–30° at impact.',
    },
    insight: {
      low: 'Your hitting arm is still **bent** when you hit, so you lose height and power.',
      ok: 'Your hitting arm is **straight** when you hit the ball.',
      high: 'Your hitting arm **locks fully straight** at the ball, which can slow the racket head.',
    },
    fix: {
      low: '**Reach up** to the ball with a straight arm. Toss higher so you stretch up instead of pulling down.',
      high: '**Keep the elbow loose**. A locked arm slows the racket head at the ball.',
    },
  },
  contactAhead: {
    ...METRIC_SPECS.contactAhead,
    title: { low: 'You hit the ball over or behind your head' },
    source: {
      study:
        'Vacek 2023, Connolly 2021, Fett 2021: flat contact 50–62 cm ahead of the front toe, 0.28–0.37 of height; kick contact the same or nearer.',
    },
    insight: {
      low: 'You strike **over or behind** your head, which sends serves into the net and arches your back.',
      ok: 'You strike **in front** of your body, with your weight moving into the court.',
      high: 'You strike **far in front** of your body.',
    },
    fix: {
      low: '**Toss further in front**, so you move up and forward into the ball. Hit it ahead of your front foot.',
      // Empty, as `handUnderElbow`'s is (N7.3). The ceiling of 40 sits over every
      // published mean and every Bath serve, so a flat serve past it is not told
      // to pull the toss back, and no ladder for contact behind the head is
      // handed out for a miss on the other side (`faultForMetric`).
      high: '',
    },
  },

  /* ----------------------------------------------------------------- rhythm */
  loadRatio: {
    ...METRIC_SPECS.loadRatio,
    title: { low: 'You rush the swing after the trophy', high: 'Your racket pauses at the top of the swing' },
    source: {
      study:
        'Tubez 2021: trophy to impact takes 0.33–0.36 s in skilled servers and 0.54 s in children. Newton 2025: about 35% of release to impact.',
    },
    insight: {
      low: 'You take **most of your time before the trophy**, then rush the swing from there to the ball.',
      ok: 'Your timing is **right**: a slow start up to the trophy, then a fast swing to the ball.',
      high: 'You **slow down or pause after the trophy**, so the swing to the ball loses speed.',
    },
    fix: {
      low: '**Start pushing up with your legs earlier**, and go straight from that push into the swing.',
      high: '**Keep the racket speeding up** from the trophy all the way to the ball.',
    },
  },
}

/**
 * Measurements with no band (D2.1): measured, shown in body language, never
 * graded.
 *
 * Each was a card row until its band was asked what it stood on and nothing
 * answered. The tossing arm's straightness is a coaching standard (Kovacs) with
 * no published angle, and the one set of real serves here carries a marker
 * offset in its elbow angles, so it cannot set one either. Body extension — the
 * feet's rise off the court — has no published figure at contact, and the
 * fault it named, legs that never drove, is `legDrive`'s. The motion's length
 * has no published figure from the first move, and its ceiling told a slow
 * serve it paused, which the hitch reading (`hitch.ts`) showed tempo is not.
 * Arm sync at release has no published figure and no rig fault that moves it,
 * so nothing showed which side of its edges a fault falls. The coil between
 * hips and shoulders had a band on real motion, and a noise floor of 30° from
 * the camera against a band 30° wide, so its grade was the camera's.
 *
 * Kept in `Fundamental.readings`, apart from `metrics`, so no score, plan,
 * focus or drawing can grade one by accident. A reading earns a row back on
 * the card the day something supports a band for it.
 */
export interface ReadingCopy {
  id: string
  label: string
  unit: string
  phase: PhaseId
  decimals: number
}

export const READINGS: Record<string, ReadingCopy> = {
  tossArmExtension: { id: 'tossArmExtension', label: 'Tossing arm extension', unit: '°', phase: 'toss', decimals: 0 },
  bodyExtension: { id: 'bodyExtension', label: 'Rise off the court', unit: '×', phase: 'contact', decimals: 3 },
  totalTime: { id: 'totalTime', label: 'Time for the whole serve', unit: 'ms', phase: 'contact', decimals: 0 },
  syncAtRelease: { id: 'syncAtRelease', label: 'Arms in sync', unit: '×', phase: 'toss', decimals: 2 },
  // "Separation" is the coach's word (L4.11); the row shows the shoulders
  // turned further than the hips.
  hipShoulderSeparation: {
    id: 'hipShoulderSeparation',
    label: 'Your hip and shoulder turn',
    unit: '°',
    phase: 'trophy',
    decimals: 0,
  },
}

/* -------------------------------------------------------------- body axes */

/**
 * Copy that changes with the body axis a reading was actually taken along.
 *
 * The same shape as the serve-type override below it, and for a closely related
 * reason: one measurement, two situations in which the flat wording would be
 * actively wrong. The difference is what decides it. A serve type is what the
 * player meant to hit; an axis is what the camera could see. The player chooses
 * one and the phone decides the other, and neither is a fact about the number.
 *
 * Why this has to exist rather than one careful sentence covering both: a drill
 * cannot hedge. "Toss so the ball brushes a fence you are standing side-on to"
 * pins the hand's sideways position and says nothing whatever about how far in
 * front of the body it went — so a player whose toss wanders front-to-back can
 * do that drill perfectly, a hundred times, and change nothing. The instruction
 * is the half of the card a player acts on, and an instruction aimed at the
 * wrong axis is worse than no instruction: it costs them the practice session
 * and the trust.
 *
 * Only the `high` lines are replaced. Below and inside the band the card says
 * the hand went straight up, which is true on both axes at once and needs no
 * help from the camera.
 */
export interface AxisCopy {
  insight?: Partial<MetricCopy['insight']>
  fix?: Partial<MetricCopy['fix']>
  drill?: Drill
}

export const AXIS_COPY: Record<string, Partial<Record<BodyAxis, AxisCopy>>> = {
  tossPathWobble: {
    /*
     * Front-to-back, and the one this app produces most often, because it is
     * what a phone propped side-on to the court measures. No direction is
     * claimed in either line — `axes.ts` recovers the camera angle from an
     * `acos` and cannot tell a lens in front of the player from one behind, so
     * "forwards and back" names the axis and stops there. Saying "your toss
     * drifts forwards" would be a coin toss printed as an observation.
     */
    depth: {
      /*
       * A clean reading says which way it was seen (N2.10). Side-on, the angle
       * the guide asks for, a sideways wander points into the lens: one 10 cm
       * wobble reads 1 cm at 82° (F5, `depth.test.ts`). "Almost no drift" was
       * then a claim about an axis the camera never saw, so a steady toss here
       * is steady towards the net and back, and says the other half is unseen.
       */
      insight: {
        low: 'Your toss goes **straight up**, with no wander towards the net or back. From the side I can’t see sideways movement.',
        ok: 'Your toss goes **straight up**, barely moving towards the net or back. From the side I can’t see sideways movement.',
        high: 'Your tossing hand **moves towards the net or back** as it lifts, so the ball goes up nearer or further out each serve.',
      },
      fix: {
        high: '**Toss straight up.** Stand a racket length behind the baseline and let the ball fall onto the line.',
      },
      drill: DRILLS.baseline_drop_toss,
    },
    /*
     * Across the body — what every string here used to claim, on every clip.
     * The three lines below are the originals, unchanged and now printed only
     * where they are true: a camera round towards face-on, where image x really
     * does carry the shoulder-line axis. The fence is the right constraint for
     * exactly this reading and no other.
     */
    lateral: {
      // From in front or behind, the other way round: across the body is seen,
      // towards the net and back points into the lens (N2.10).
      insight: {
        low: 'Your toss goes **straight up**, with no sideways wander. From here I can’t see movement towards the net or back.',
        ok: 'Your toss goes **straight up**, barely moving sideways. From here I can’t see movement towards the net or back.',
        high: 'Your tossing hand **moves sideways** as it lifts, so the ball goes up somewhere new each serve.',
      },
      fix: {
        high: '**Keep your wrist still** and lift with your whole arm. Stand side-on to a fence and toss so the ball brushes it.',
      },
      drill: DRILLS.fence_line_toss,
    },
  },
}

/* ------------------------------------------------------------- serve types */

/**
 * A serve type's spec (`SERVE_TYPE_SPECS`, where the reason for one is written
 * out), and the words that change with it.
 */
export interface ServeTypeCopy extends ServeTypeSpec {
  /** Shown next to the score so the player knows what they are being judged as. */
  blurb: string
  /** Replacement copy where the flat wording would be actively wrong. */
  insight?: Record<string, Partial<MetricCopy['insight']>>
  /**
   * The same, for the instruction — and it has to exist alongside `insight`
   * rather than instead of it.
   *
   * Overriding one and not the other is what produced a kick serve card that
   * described the contact point correctly and then ordered the player to move it
   * somewhere the same card's blurb says a kick never goes. The insight and the
   * fix are two halves of one sentence to a player; a serve type that moves one
   * moves both.
   */
  fix?: Record<string, Partial<MetricCopy['fix']>>
}

export const SERVE_TYPES: Record<ServeType, ServeTypeCopy> = {
  flat: {
    ...SERVE_TYPE_SPECS.flat,
    blurb: 'Judged as a first serve hit through the ball.',
  },
  kick: {
    ...SERVE_TYPE_SPECS.kick,
    // Since D2.1: published kicks are struck in front of the toe too, a little
    // nearer than flat serves or no nearer at all, so the blurb says what the
    // bands actually move — a lower contact floor and a steeper tilt.
    blurb: 'Judged as a kick serve, so contact may sit over your head and the shoulders tilt further.',
    insight: {
      contactAhead: {
        // All three, because the kick band starts a rung below the flat one.
        // Under it a kick is behind the head, which arches the back; inside it
        // the racket can still brush up the ball; over it, as for a flat serve,
        // the player is reaching far out in front.
        low: 'You strike **behind your head**, so your back arches and the racket can’t brush up the ball.',
        ok: 'You strike **over or in front of** your head, where a kick can brush up the back of the ball.',
        high: 'You strike **far in front** of your body, so the racket drives through the ball rather than up its back.',
      },
      contactHeight: {
        ok: 'You strike at **kick height**: high enough to clear the net, low enough to brush up the back of the ball.',
      },
      // The ball's height says the same thing the hand's does, and has to say
      // it the same way: a kick card that swapped rows when the ball was found
      // must not swap its advice with them.
      ballContactHeight: {
        ok: 'You meet the ball at **kick height**: high enough to clear the net, low enough to brush up its back.',
      },
    },
    fix: {
      contactAhead: {
        low: 'Toss **over your head**, not behind it, and brush the racket up the back of the ball.',
        high: 'Toss **back over your head** so the racket brushes up the ball instead of driving through it.',
      },
      contactHeight: {
        // The flat order above the band is to keep the toss in front, and this
        // card's own contact-depth order is to toss back over the head. One card,
        // two instructions, opposite directions — and the player follows whichever
        // they read second. A kick struck above the band was reached for and
        // driven through, so the correction is depth of brush, never toss
        // position: the toss stays exactly where the other line just put it.
        high: '**Brush up the back of the ball** instead of reaching through it. Meet it below the top of your reach.',
      },
      ballContactHeight: {
        high: '**Brush up the back of the ball** instead of reaching through it. Meet it below the top of your reach.',
      },
    },
  },
  slice: {
    ...SERVE_TYPE_SPECS.slice,
    blurb: 'Judged as a slice serve, so contact belongs in front and out to the side.',
  },
}

/**
 * The copy for one measurement, for this serve and this camera.
 *
 * Two overlays, applied in a fixed order: the serve type first, then the body
 * axis. The order is stated rather than left to chance because it decides who
 * wins if both ever touch one line. The axis wins, and should: a serve type
 * moves a band and describes an intention, while the axis is the difference
 * between naming the direction a hand went and naming the other one. Nothing
 * overlaps today — no serve type touches `tossPathWobble` and no axis touches a
 * contact band — so this costs nothing now and settles the question before the
 * first pair that does.
 *
 * `axis` is omitted by callers that have no camera to ask and by every
 * measurement not read off image x. That case gets the axis-neutral base copy,
 * which is written to be true whichever way the hand actually went.
 */
export function metricCopy(
  id: string,
  serveType: ServeType = 'flat',
  axis?: BodyAxis,
): MetricCopy {
  const base = METRICS[id]
  if (!base) return base
  const type = SERVE_TYPES[serveType] ?? SERVE_TYPES.flat
  const byAxis = axis ? AXIS_COPY[id]?.[axis] : undefined
  const ideal = type.overrides[id]
  const insight = merge(type.insight?.[id], byAxis?.insight)
  const fix = merge(type.fix?.[id], byAxis?.fix)
  const drill = byAxis?.drill ?? type.drill?.[id]
  if (!ideal && !insight && !fix && !drill) return base
  return {
    ...base,
    ideal: ideal ?? base.ideal,
    insight: insight ? { ...base.insight, ...insight } : base.insight,
    fix: fix ? { ...base.fix, ...fix } : base.fix,
    drill: drill ?? base.drill,
  }
}

/** Two optional overlays into one, later winning, or nothing if both are absent. */
function merge<T extends object>(first?: Partial<T>, second?: Partial<T>): Partial<T> | undefined {
  if (!first) return second
  if (!second) return first
  return { ...first, ...second }
}
