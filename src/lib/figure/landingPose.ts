/**
 * The landing's real serve at two moments, for the "How it works" picture
 * (Summit S1.5): the trophy, and the racket drop its fix is about. Picture
 * points in the clip's own units (x across and y down, both in clip heights),
 * copied from `public/landing/serve.json` so the picture needs no fetch.
 * `landingServe.test.ts` holds them to that read.
 */
export const JOINTS = { nose: 0, lShoulder: 11, rShoulder: 12, lElbow: 13, rElbow: 14, lWrist: 15, rWrist: 16, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnkle: 27, rAnkle: 28, lToe: 31, rToe: 32 } as const
export type Joint = keyof typeof JOINTS

/** The lines between joints, the hitting arm last: the picture draws it on top. */
export const BONES: readonly (readonly [Joint, Joint])[] = [
  ['lShoulder', 'rShoulder'],
  ['lShoulder', 'lHip'],
  ['rShoulder', 'rHip'],
  ['lHip', 'rHip'],
  ['lHip', 'lKnee'],
  ['lKnee', 'lAnkle'],
  ['lAnkle', 'lToe'],
  ['rHip', 'rKnee'],
  ['rKnee', 'rAnkle'],
  ['rAnkle', 'rToe'],
  ['lShoulder', 'lElbow'],
  ['lElbow', 'lWrist'],
  ['rShoulder', 'rElbow'],
  ['rElbow', 'rWrist'],
]

export type Pose = Record<Joint, readonly [number, number]>

export const LANDING_POSES: Record<'trophy' | 'drop', Pose> = {
  trophy: {
    nose: [0.976, 0.377],
    lShoulder: [0.913, 0.399],
    rShoulder: [1.016, 0.456],
    lElbow: [0.884, 0.321],
    rElbow: [1.076, 0.473],
    lWrist: [0.868, 0.242],
    rWrist: [1.119, 0.415],
    lHip: [0.898, 0.605],
    rHip: [0.958, 0.613],
    lKnee: [0.883, 0.704],
    rKnee: [0.959, 0.699],
    lAnkle: [0.929, 0.808],
    rAnkle: [1.012, 0.800],
    lToe: [0.923, 0.854],
    rToe: [1.018, 0.828],
  },
  drop: {
    nose: [0.944, 0.378],
    lShoulder: [0.882, 0.400],
    rShoulder: [0.979, 0.447],
    lElbow: [0.823, 0.364],
    rElbow: [1.035, 0.470],
    lWrist: [0.777, 0.317],
    rWrist: [1.065, 0.410],
    lHip: [0.887, 0.606],
    rHip: [0.940, 0.610],
    lKnee: [0.875, 0.700],
    rKnee: [0.927, 0.696],
    lAnkle: [0.934, 0.801],
    rAnkle: [0.976, 0.791],
    lToe: [0.914, 0.842],
    rToe: [0.967, 0.824],
  },
}
