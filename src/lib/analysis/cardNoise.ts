/**
 * The camera's noise on each card reading, on its own (L3.8): `bests.ts`
 * reads it from the home screen, and `consistency.ts`, where it was measured
 * and is tested, brings the whole diagnosis with it.
 */
import type { LoadClock } from './types'

/**
 * How far each card reading moves between takes of one serve, from the camera
 * alone, on the read the app actually makes (H38, Summit S3.3).
 *
 * The standard deviation over 120 takes, the worst of 24 cells: the six Bath
 * serves from the guide's placement and the back fence, each on a 30 fps file
 * and a 60 fps file, under the tracker's own error (`appOnFile`): MediaPipe's
 * fitted error on every frame, and RTMPose's on the points it sharpens from two
 * samples before the toss to three after contact. Every take lands on the
 * frames its own way (`readPhase`), goes through the app's read of a file and
 * the app's own path, guards and levelling included (`runEngine`). A take
 * counts where the row was graded, so a height read off the torso because the
 * feet were lost is not in it; the four rows hedged for this noise itself
 * (`BAND_NOISE_SD`) count every take. Measured 2026-12-08.
 * `consistency.test.ts` re-measures it on the same seeds and fails if the
 * camera now moves a reading further than this says (L1.8). That is a
 * regression check on these seeds, not a bound on the camera.
 *
 * Until S3.3 it was measured with the suite's camera noise, independent from
 * frame to frame and about a quarter the size of MediaPipe's, over 240 takes
 * with the rig's clean serve as well (2026-11-07): arm extension 10.0° where the
 * app's read gives 24.4, knee bend 4.27 where it gives 13.9, contact height
 * 0.0087 where it gives 0.0225. That was the camera at the least. The notes
 * below on rates and windows were measured then, on that noise, as multiples of
 * the table it had.
 *
 * WHAT IT COVERS. A window around contact, walked on the frames of a file whose
 * rate the app knows, real-time, 30 fps or a multiple: the located window of a
 * longer clip, and a clip of up to four seconds read whole. On a 120 or 240 fps
 * file no row is more than about 9% over (1.094). On a 24 or 25 fps file rows run up to 1.31
 * of the table (load ratio), contact height and toss path 1.2, arm extension 11.0
 * at 24. Slow motion reads more samples through the swing and is not in it.
 *
 * Drop depth's figure is set by the rig's clean serve, whose drop lands on the
 * toss on about one take in 25 on this read. That is in here, so a basket takes
 * it out; the fault floors set those takes apart (`depth.test.ts`), because there
 * the collapse is named by a path no floor gates.
 *
 * What it does not, by its worst row, measured on 240 takes a cell:
 *   - rate unknown, located window: toss path 0.62 (2.05 times the table),
 *     contact ahead 4.66 (1.35), drop to contact 20.7 (1.26), toss arm 1.23, load
 *     ratio 1.13 (at 60 fps: toss path 1.71, contact ahead 1.21);
 *   - rate unknown, a clip of 2.5 to 4.5 s read whole, the serve anywhere in it:
 *     toss path 2.1 (at 2.5 s), contact height and contact ahead 1.6 and hand under
 *     elbow 1.5 (at 4.5 s), drop to contact 1.5; on a 60 fps file toss path 1.6,
 *     contact ahead and contact height 1.4. Clean serves are told a fault there:
 *     the ball met behind on 4 or 5 takes of 1,440 from the guide, a toss wandering
 *     on 14 to 16 of 1,440 from behind (H45);
 *   - the blind five-second window, where the scan found nothing, on a 60 fps
 *     file walked at 20 a second (on 120 takes a cell): contact height 1.45, toss
 *     arm 1.4, leg drive 1.3, hand under elbow 1.27, load ratio 1.2;
 * And on 120 takes a cell, the serve anywhere in the clip, where the budget
 * cannot walk the frames and the grid's count is read on frames of its own:
 *   - a 30 fps clip of 4.1 to 4.4 s read whole: contact ahead 1.65, hand under
 *     elbow 1.6, drop to contact 1.4, contact height 1.35, toss arm 1.3; a 60 fps
 *     one of 4.1 s: toss path 1.26, contact ahead 1.14;
 *   - the blind window at 30 fps: contact ahead 2.74, drop to contact 1.68,
 *     contact height 1.44, hand under elbow and arm extension 1.3; at 25 fps,
 *     contact ahead, contact height, toss arm and load ratio about 1.4.
 *
 * Nor a still serve whose legs bend to 150 to 165°: the load is timed from the
 * legs on some takes and the arms on others, about fifteen points apart (H46).
 * Since Summit S3.5 serves are compared on it only when timed alike
 * (`oneClock`, `consistency.test.ts`, `baseline.test.ts`).
 *
 * WHAT IT DOES NOT. The error is fitted to MediaPipe's and RTMPose's and laid
 * on the capture's own motion, not read off a phone's pixels: real footage
 * moves some rows further (`RETEST_SD`). The rear corners, which the app files
 * `angled`, are not in it: from one, the toss path moves 1.16 times what its
 * band allows at 30 fps. Under this error the feet are lost on about a third
 * to over half of the takes, and the heights read off the torso there are
 * hedged and left out. And seeds are six serves, so it proves consistency, not
 * accuracy.
 *
 * THE BALL'S THREE ROWS (Summit S3.4) are measured another way, since the lab
 * serves have no ball. On the pipeline bench (`pipelineBall.ts`) each of the 42
 * drawn serves is filmed with a ball painted on a known arc, from the tossing
 * hand at release to the racket head at contact, and read by the app's own ball
 * pass from the guide's spot at 30 fps; the truth is the same engine on the
 * ball's exact places. Read twice, the second take half a frame later in the
 * motion (`docs/summit/bench/ball.json`, `ball-later.json`). Each figure is the
 * larger of the error's spread over the serves both read (34 and 35) and the
 * spread between the two takes (31, 31 and 26 serves), 2026-12-08:
 *   - toss peak height: 0.0103 and 0.0118 against the truth, 0.0094 take to take;
 *   - the fall to contact: 0.088 and 0.090 m, 0.086 m;
 *   - the ball's contact height: 0.045 and 0.042, 0.044.
 * At 1.96 spreads each is under half its target's half-width (0.07, 0.35 and
 * 0.48). A painted ball is sharper than a real one and flies over a plain court,
 * so these are a floor, as the rest are. Not in them: the app reads the toss's
 * peak 0.085 of a body height above the truth on both runs and the ball at
 * contact 0.05 to 0.07 above, as it reads the release 0.044 above. A bias the
 * same on every serve moves a grade, not a comparison, and is not chased here.
 *
 * A reading missing here has no measured noise, and none is subtracted from it.
 * Since S3.4 every graded reading has one (`bandNoise.test.ts`).
 */
export const CARD_NOISE_SD: Record<string, number> = {
  releaseHeight: 0.021,
  tossArmHold: 3.36,
  tossPathWobble: 0.683,
  kneeBend: 13.9,
  shoulderTilt: 8.9,
  legDrive: 0.0232,
  dropDepth: 0.0174,
  elbowAtDrop: 22.6,
  handUnderElbow: 5.87,
  dropToContact: 28.1,
  contactHeight: 0.0225,
  armExtension: 24.4,
  contactAhead: 4.43,
  loadRatio: 2.34,
  // The ball's, on the pipeline bench (S3.4).
  tossPeakHeight: 0.012,
  contactBelowPeak: 0.09,
  ballContactHeight: 0.045,
}

/**
 * The same for the timings the card does not carry, in ms: the worst real serve
 * from the guide's placement, on 30, 60 and 120 fps files. 240 takes of each of
 * the six Bath serves under the tracker noise fitted to MediaPipe, on a sampling
 * phase of their own (`trackedTake`): at 30 fps where the frames fall moves a peak
 * as far as the tracker does.
 *
 * The gap is steadier than either end's reading of it would suggest, because
 * both ends are timed against the same contact and its error cancels: under
 * RTMPose the links move 10–11 ms between takes and the gap 5–6.
 *
 * Measured 2026-11-07, when the read moved to the file's own frames (H41): the
 * larger of 60 and 240 takes, rounded up. On the even grid, where the rate is
 * unknown, a 30 fps file moves them 23, 17 and 22. `legLead.test.ts` re-measures
 * the three rates on 60 takes, and fails if the camera now moves one further than
 * this says.
 */
export const CHAIN_NOISE_SD: Record<string, number> = {
  leg_lead_ms: 17,
  legs_peak_ms: 14,
  elbow_peak_ms: 18,
}

/**
 * The score past which a basket's least steady row is not called a wander: the
 * line `consistencyHeadline` says "almost nothing moved" at. Here rather than
 * there so Progress and the share card hold the same line without bringing the
 * diagnosis with them.
 */
export const STEADY_ENOUGH = 85

/**
 * What one read moves on real footage, where it is more than the rig says (N2.1,
 * re-measured at Summit S0.3).
 *
 * `retest.html` takes two openly licensed amateur clips (320 x 240, the worst a
 * phone gives) and reads each as filmed, then re-encoded through a canvas plain,
 * darker, from a step further back, at 60% of the pixels and 1/40 s later. Each
 * row here is the root mean square of its move between every two copies the app
 * would show, divided by 1.41 for the two reads in every difference, rounded up:
 * 30 pairs of 12 shown copies, originals included (2026-12-04,
 * `docs/next/bench/retest.json`). Rows that stayed inside `CARD_NOISE_SD` there
 * are not listed. The drop to contact rests on 9 pairs, the ones where both
 * copies saw the drop; the contact ahead on one, too few to list.
 *
 * November's table (2026-11-17) was read before the engine read a clip the same
 * way twice (M6.1), from copies some of which were broken, and held each copy to
 * the plain re-encode alone. Its knee bend, hand under elbow and drop depth sit
 * inside the rig's noise now; its drop depth of 0.081 came from the broken copies.
 *
 * The heights move most: the stature they are divided by is read off the same
 * frames, so a darker or smaller picture moves the ruler as well as the hand.
 *
 * MEASURED, NOT ADOPTED as a floor. Used as the floor under the player's usual,
 * a basket's wander and a new best, it cost eight checks that prove a real change
 * is still found on the rig. Two 320 x 240 clips overstate what a 1080p phone
 * does, so grading waits for sharper open footage through the same bench. The
 * accuracy page shows it beside the rig's figure, as what small, dark footage does.
 */
export const RETEST_SD: Record<string, number> = {
  contactHeight: 0.047,
  legDrive: 0.032,
  releaseHeight: 0.02,
  loadRatio: 2.5,
  tossArmHold: 6.1,
  dropToContact: 43,
}


/**
 * The readings of one row that were timed alike, oldest first (H46). Load ratio
 * timed from the legs reads about fifteen points above the same serve timed from
 * the arms' trophy, so serves that hold both keep only the commoner clock, the
 * newest winning a tie. Every other row has one clock and passes whole.
 */
export function oneClock<T extends { clock?: LoadClock }>(read: readonly T[]): T[] {
  const counts = new Map<LoadClock | undefined, number>()
  for (const m of read) counts.set(m.clock, (counts.get(m.clock) ?? 0) + 1)
  if (counts.size < 2) return [...read]
  let keep = read[read.length - 1].clock
  for (const [clock, n] of counts) if (n > (counts.get(keep) ?? 0)) keep = clock
  return read.filter((m) => m.clock === keep)
}
