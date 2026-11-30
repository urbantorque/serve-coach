/**
 * Where the score sits against real serves (Voice V0.4).
 *
 * The lab serve the comparison shows comes from the Bath motion-capture set:
 * one player, 42 serves. Run through this app's own scorer, filmed from the
 * filming guide's placement at 30 fps, the 40 complete serves score 83 to 86,
 * median 85, with no fault named on any (`npm run bench:mocap -- --quick`).
 *
 * The six of them committed as a test fixture, picked for their extremes and
 * stored compressed, score 82 to 85 the same way.
 *
 * So a good serve scores about 85 here, and none reaches 100: 100 is every
 * measurement at the exact middle of its range. What a player is told says
 * "about 85", the median; `scoreScale.test.ts` holds the fixture's median to
 * it and every serve inside the range, so a change to the scoring that moves
 * good serves fails until this is measured again.
 */
export const LAB_SERVES = { low: 82, median: 85, high: 86 } as const
