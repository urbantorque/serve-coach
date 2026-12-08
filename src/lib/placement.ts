/**
 * Where the phone goes, said one way everywhere (L1.10).
 *
 * The same placement used to be given four ways on one first afternoon: the
 * guide said "four metres", the analysing tips "four or five metres", a refusal
 * "4–5 metres back" and two others "ten steps to your side", which is nearer
 * seven or eight. The live framing check then told a player standing exactly
 * where the guide put them to "move a step round". Every sentence that says
 * where to stand reads its distance from here, and `placement.test.ts` fails on
 * a hint that gives a distance of its own.
 *
 * Four to five metres because that is what the guide's diagram draws and what
 * the virtual phone films the Bath serves from (4.5 m, `GUIDE_PHONE`).
 */
export const PLACEMENT = {
  /** How far from the player, as a phrase that drops into a sentence. */
  distance: 'four to five metres',
  /** Where, relative to the court. */
  where: 'level with the baseline',
  /** How high. */
  height: 'at about waist height',
} as const

/**
 * Where the phone goes for a serve speed (N2.7), said once here like the rest.
 *
 * Further back and looking past the player towards the net, on its side, so
 * the struck ball stays in the picture for longer. Measured on the simulated
 * launches (`serveSpeed.test.ts`): from the guide's placement a 30 fps clip
 * almost never gives a speed and a 60 fps one about one in five; from six to
 * seven metres with the net side open, 30 fps gives one in three and 60 fps
 * three in four. The body read is unchanged: the whole player is still in
 * the picture, just smaller.
 */
export const SPEED_PLACEMENT = {
  distance: 'six to seven metres',
  where: 'with you in the half of the picture away from the net',
} as const

/**
 * The speed placement in numbers (Summit S4.7): how far the simulated phones
 * stand, in metres, and how far past the player towards the net they look.
 * `serveSpeed.test.ts` films from here.
 */
export const SPEED_SPOT = { near: 6, far: 7, aim: 1.5 } as const

/**
 * Filming for a speed, a player standing taller than this share of the
 * picture is told to move the phone further back. The six Bath serves filmed
 * on the phone's side from the speed placement, round 60 to 120 degrees,
 * stand at most 0.416 of it; from the guide's four to four and a half metres,
 * at least 0.453.
 */
export const SPEED_MAX_HEIGHT_SHARE = 0.42

/**
 * Filming for a speed, a player whose middle stands nearer the picture's
 * centre than this share of its width, or on the net's side of it, is told
 * to turn the phone towards the net. From the speed placement the six serves
 * stand 0.13 to 0.22 of the width off centre, away from the net; with the
 * phone aimed at the player, under 0.02.
 */
export const SPEED_MIN_SIDE_SHARE = 0.12

/**
 * Below this, as a share of the player's height, the shoulders and hips lie
 * too nearly into the lens to say which way the net is, and the side goes
 * unjudged. Filmed from 45 degrees off side-on they span at least 0.07.
 */
export const SPEED_SIDE_SPAN_FLOOR = 0.05
