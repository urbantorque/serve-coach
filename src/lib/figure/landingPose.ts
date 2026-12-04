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
    lShoulder: [0.910, 0.400],
    rShoulder: [1.016, 0.454],
    lElbow: [0.884, 0.319],
    rElbow: [1.078, 0.475],
    lWrist: [0.870, 0.240],
    rWrist: [1.121, 0.417],
    lHip: [0.898, 0.605],
    rHip: [0.958, 0.613],
    lKnee: [0.882, 0.704],
    rKnee: [0.960, 0.701],
    lAnkle: [0.929, 0.808],
    rAnkle: [1.013, 0.799],
    lToe: [0.922, 0.854],
    rToe: [1.019, 0.827],
  },
  drop: {
    nose: [0.944, 0.378],
    lShoulder: [0.882, 0.401],
    rShoulder: [0.982, 0.441],
    lElbow: [0.823, 0.367],
    rElbow: [1.046, 0.445],
    lWrist: [0.782, 0.320],
    rWrist: [1.068, 0.409],
    lHip: [0.887, 0.606],
    rHip: [0.940, 0.610],
    lKnee: [0.874, 0.695],
    rKnee: [0.926, 0.691],
    lAnkle: [0.933, 0.797],
    rAnkle: [0.974, 0.789],
    lToe: [0.913, 0.839],
    rToe: [0.964, 0.821],
  },
}
