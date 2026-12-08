/**
 * Where the score sits against real serves (Voice V0.4).
 *
 * The lab serve the comparison shows comes from the Bath motion-capture set:
 * one player, 42 serves. Run through this app's own scorer, filmed from the
 * filming guide's placement at 30 fps, the 40 complete serves score 84 to 87,
 * median 86, with no fault named on any (`npm run bench:mocap -- --quick`).
 *
 * The six of them committed as a test fixture, picked for their extremes and
 * stored compressed, score 83 to 87 the same way.
 *
 * Both rose a point at Summit S3.3 (from 83 to 86, median 85, and 82 to 85),
 * when the four rows the camera moves as far as their bands were hedged near
 * the middle: half a vote, and never the weakest link.
 *
 * So a good serve scores about 86 here, and none reaches 100: 100 is every
 * measurement at the exact middle of its range. What a player is told says
 * "about 86", the median; `scoreScale.test.ts` holds the fixture's median to
 * it and every serve inside the range, so a change to the scoring that moves
 * good serves fails until this is measured again.
 */
export const LAB_SERVES = { low: 83, median: 86, high: 87 } as const
