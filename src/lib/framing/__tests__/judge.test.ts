/**
 * The capture-time framing check, held to the two things that make it worth
 * shipping: it must never wave through a framing the analyser is about to
 * refuse, and it must never speak from a number nobody measured.
 *
 * WHAT THE RIG CAN AND CANNOT SHOW HERE. Every camera angle below is
 * `buildServe`'s, which projects a jointed body through one rotation about the
 * vertical and drops z. So these checks prove that `estimateYaw` inverts that
 * projection and that the ranking acts on the result. They prove nothing at all
 * about a phone: a real lens has distortion, a real player is not the rig's
 * shoulder-span ratio, and no recorded MediaPipe footage exists in this repo to
 * check either against. Where a number below comes from the rig, it says so.
 *
 * The frames are the first seven of a synthetic serve — the pre-roll, where the
 * player is standing still. That is deliberately the same part of a clip
 * `assessSpatial` reads, and it is the closest thing the rig has to somebody
 * standing in front of a propped phone waiting to be told where to move.
 */
import { blockingFramingIssue } from '../../analysis/analyze'
import { LM } from '../../analysis/geometry'
import { framingIssues } from '../../analysis/framingIssues'
import { DEPTH_YAW_RANGE, LEVEL_FROM, NOTABLE_ROLL, levelPivot, unlevelFrames } from '../../analysis/spatial'
import { buildServe } from '../../analysis/syntheticServe'
import type { Frame } from '../../analysis/types'
import { command, cueIssues, plain } from '../../analysis/voice'
import { assert, check, heading, note, report, within } from '../../analysis/__tests__/harness'
import { SPEED_MAX_HEIGHT_SHARE, SPEED_MIN_SIDE_SHARE } from '../../placement'
import {
  PREVIEW_WINDOW,
  everyFramingCue,
  framingRanking,
  judgeFraming,
  previewFrame,
  readFraming,
  standingHeight,
  type FramingCall,
  type FramingReading,
} from '../judge'

const FPS = 50

/**
 * A camera the judge has nothing to say about: it reads 45° to the court.
 *
 * Dialled at 27 rather than 45 because the reading is taken off the shoulders
 * at the ready, and since the rig was re-posed on the Bath serves those sit 15°
 * past the net axis — so the dial and the reading are no longer the same
 * number. The checks below that used to stand at 60 stood there for an angle
 * in the middle of the range; on this rig 60 is square to the shoulders, which
 * reads as dead side-on to the court.
 */
const CORNER = 27

/** Seven frames of the rig standing still, from whichever angle. */
const standing = (cameraYaw: number): Frame[] =>
  buildServe({ cameraYaw }, FPS).slice(0, PREVIEW_WINDOW)

/**
 * Landmarks the tracker placed but flagged unseen.
 *
 * The important half of the fake: the coordinates stay exactly where they were.
 * A landmark outside the frame is not one MediaPipe declines to place — it
 * places it near the edge and drops the visibility — which is the whole reason
 * `framingIssues` reads visibility rather than checking for missing points.
 */
const unseen = (frames: Frame[], ids: number[]): Frame[] =>
  frames.map((f) => ({
    ...f,
    image: f.image.map((p, i) => (ids.includes(i) ? { ...p, visibility: 0.1 } : p)),
  }))

const FEET = [LM.leftAnkle, LM.rightAnkle, LM.leftHeel, LM.rightHeel]
const HANDS = [LM.leftWrist, LM.rightWrist]

/** A reading assembled by hand, for the parts of the ranking that are pure logic. */
const reading = (over: Partial<FramingReading> = {}): FramingReading => ({
  issues: [],
  spatial: null,
  yaw_measured: false,
  samples: PREVIEW_WINDOW,
  ...over,
})

heading('The house voice, on the framing cues')

check('every cue a player can see passes the editor', () => {
  for (const text of everyFramingCue()) {
    const issues = cueIssues(text)
    assert(issues.length === 0, `"${plain(text)}" — ${issues.join('; ')}`)
  }
})

check('the filter has nothing left to do to them', () => {
  // `cue()` runs over these on the way out, so a cue that only passes *after*
  // filtering is a cue somebody wrote badly and the filter is quietly patching.
  for (const text of everyFramingCue()) {
    assert(command(text) === text, `the filter rewrote "${text}" as "${command(text)}"`)
  }
})

check('every cue names one thing to do with the phone or the body', () => {
  for (const text of everyFramingCue()) {
    assert(/\*\*[^*]+\*\*/.test(text), `no instruction marked in "${text}"`)
  }
})

heading('The ranking')

check('every call appears exactly once, and the two states aren’t in it', () => {
  const order = framingRanking()
  assert(new Set(order).size === order.length, `a call is ranked twice: ${order.join(', ')}`)
  assert(!order.includes('looking'), '"looking" is a state, not something that fires')
  assert(!order.includes('ready'), '"ready" is the absence of everything else')
})

check('the three the analyser refuses sit at the top, in its order', () => {
  // Not a restatement of `blockingFramingIssue` — a check that this table and
  // that function cannot drift apart. If somebody adds a fourth refusal there,
  // this fails here, which is the only way a viewfinder stays honest about what
  // the upload path will do with the clip it is greenlighting.
  const order = framingRanking()
  const top = order.slice(0, 3)
  assert(
    top.join(',') === 'no-player,body-cut,hands-unseen',
    `the top of the ranking is ${top.join(', ')}`,
  )
})

/** Every string `framingIssues` can emit, so the sweep below is exhaustive. */
const VOCABULARY = [
  'nobody-visible',
  'feet-cropped',
  'head-cropped',
  'body-unclear',
  'too-far-away',
  'hands-unseen',
]

check('nothing the analyser would refuse is ever graded as survivable', () => {
  let refusals = 0
  for (let mask = 0; mask < 1 << VOCABULARY.length; mask++) {
    const issues = VOCABULARY.filter((_, i) => mask & (1 << i))
    const verdict = judgeFraming(reading({ issues }))
    const refuses = blockingFramingIssue([...issues]) !== undefined

    assert(
      verdict.grade === 'refused' === refuses,
      `[${issues.join(',')}] graded ${verdict.grade} while the analyser ${refuses ? 'refuses' : 'accepts'} it`,
    )
    if (!refuses) continue
    refusals++
    assert(
      ['no-player', 'body-cut', 'hands-unseen'].includes(verdict.call),
      `[${issues.join(',')}] is refused but the player is told about ${verdict.call}`,
    )
  }
  note(`${refusals} of ${1 << VOCABULARY.length} issue combinations would be refused on upload`)
})

check('the worst thing wins and the rest are kept in order', () => {
  const verdict = judgeFraming(reading({ issues: ['too-far-away', 'body-unclear'] }))
  assert(verdict.call === 'body-unclear', `chose ${verdict.call} over an unreadable body`)
  assert(verdict.also.join(',') === 'too-far', `carried ${verdict.also.join(',')}`)

  const order = framingRanking()
  const rank = (c: FramingCall) => order.indexOf(c)
  const all = judgeFraming(reading({ issues: ['too-far-away', 'head-cropped', 'body-unclear'] }))
  const seen = [all.call, ...all.also]
  for (let i = 1; i < seen.length; i++) {
    assert(rank(seen[i - 1]) < rank(seen[i]), `${seen[i - 1]} was ranked after ${seen[i]}`)
  }
})

heading('Saying nothing until there is something to say')

check('a part-filled window is never judged', () => {
  for (let n = 0; n < PREVIEW_WINDOW; n++) {
    const frames = standing(CORNER).slice(0, n)
    const verdict = judgeFraming(readFraming(frames))
    // An empty preview is the exception: no pose at all is not a window still
    // filling up, it is the one call that is true from the first frame.
    const expected = n === 0 ? 'no-player' : 'looking'
    assert(verdict.call === expected, `${n} frames said ${verdict.call}`)
  }
  assert(judgeFraming(readFraming(standing(CORNER))).call === 'ready', 'a full clean window wasn’t ready')
})

check('the window is the one assessSpatial reads', () => {
  // Stated as a check rather than a comment because the number is only correct
  // relative to spatial.ts. If that median window changes, this is the file that
  // should notice.
  assert(PREVIEW_WINDOW === 7, `the preview window is ${PREVIEW_WINDOW}`)
})

heading('Camera angle, through the rig')

check('the rig sweep lands where DEPTH_YAW_RANGE says it should', () => {
  // Recovered angle to the court, not dialled yaw — the number the judge acts
  // on (`collapsed`). It is read off the shoulders at the ready, which a real
  // server holds 15° past the net axis, so it peaks at 90 for a dial of about
  // 75 rather than 90, and saturates there: every dial from 60 to 90 comes back
  // as 90. That is a property of the estimator and this rig, not of any phone.
  const seen: string[] = []
  for (const dialled of [0, 10, 30, 45, 60, 82, 90]) {
    const r = readFraming(standing(dialled))
    assert(r.spatial !== null && r.yaw_measured, `no yaw recovered at a dialled ${dialled}`)
    const yaw = r.spatial!.court_yaw_deg
    const call = judgeFraming(r).call
    seen.push(`${dialled}→${yaw}:${call}`)

    // Past the top of the window is the guide's own placement, and since L1.10
    // the check accepts it: what side-on cannot see, the report says.
    if (yaw < DEPTH_YAW_RANGE[0]) assert(call === 'turn-off-square', `${yaw} said ${call}`)
    else assert(call === 'ready', `${yaw} said ${call}`)
  }
  note(`dialled→recovered:call — ${seen.join('  ')}`)
})

check('a corner camera is the one the check leaves alone', () => {
  for (const dialled of [10, 20, 30, 40, 50]) {
    const verdict = judgeFraming(readFraming(standing(dialled)))
    assert(verdict.call === 'ready', `a dialled ${dialled} was told to ${verdict.call}`)
  }
})

check('the guide angle and the live check agree (L1.10)', () => {
  // They did not. The guide's first rule is side-on; the rig's default camera
  // is 82°, which comes back as 90° to the court, past `DEPTH_YAW_RANGE`'s
  // 78° for the sideways axis — so a player who followed the guide to the
  // letter was told here to move a step round. Side-on is the view the engine
  // needs most, and what it cannot see the report says, with where to film to
  // check it (`angleReach.ts`). So the check accepts the guide's placement.
  const r = readFraming(standing(82))
  within(r.spatial!.court_yaw_deg, 80, 90, 'recovered angle to the court at the rig default')
  assert(judgeFraming(r).call === 'ready', `the guide's own placement was told to ${judgeFraming(r).call}`)
})

heading('A body that isn’t upright in the picture')

/**
 * A player leaning, on a phone that is perfectly level.
 *
 * Everything above the ankles is rotated about the ankle midpoint and the feet
 * are left where they are, which is the difference between this and
 * `unlevelFrames`: that one rotates the whole picture, this one rotates only
 * the body inside it. `estimateRoll` reads shoulder-mid over ankle-mid, so this
 * is the case that has to be told apart from a tilted phone — and cannot be.
 */
const leaning = (frames: Frame[], deg: number): Frame[] => {
  const theta = (deg * Math.PI) / 180
  const cos = Math.cos(theta)
  const sin = Math.sin(theta)
  const planted = new Set<number>([...FEET, LM.leftToe, LM.rightToe])

  return frames.map((f) => {
    const cx = (f.image[LM.leftAnkle].x + f.image[LM.rightAnkle].x) / 2
    const cy = (f.image[LM.leftAnkle].y + f.image[LM.rightAnkle].y) / 2
    return {
      ...f,
      image: f.image.map((p, i) => {
        if (planted.has(i)) return p
        const dx = p.x - cx
        const dy = p.y - cy
        return { ...p, x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos }
      }),
    }
  })
}

check('roll is called out at exactly the angle spatial.ts corrects from', () => {
  // That angle moved from 4° to 5° when levelling became a ramp (H37).
  for (const roll of [0, 2, NOTABLE_ROLL, LEVEL_FROM - 0.5, LEVEL_FROM, 12, 20]) {
    const base = standing(CORNER)
    const frames = unlevelFrames(base, { roll_deg: roll, ...levelPivot(base) })
    const r = readFraming(frames)
    const call = judgeFraming(r).call
    const expected = Math.abs(roll) >= LEVEL_FROM ? 'off-vertical' : 'ready'
    assert(call === expected, `a ${roll}° roll said ${call}`)
  }
})

check('a leaning player and a tilted phone are the same reading, and the cue admits it', () => {
  /*
   * The check the previous version of this file did not make, and the reason
   * the cue no longer names the phone.
   *
   * Both rows below are the rig at a camera reading 45°. One tilts the picture and
   * leaves the player upright in it; the other leaves the picture alone and
   * leans the player. `roll_deg` cannot separate them — it is one angle off
   * image vertical — so any cue that names either object as the thing to move
   * is wrong half the time, and wrong specifically for the player whose tripod
   * is already right.
   */
  for (const deg of [5, 8, 12]) {
    const base = standing(CORNER)
    const tilted = readFraming(unlevelFrames(base, { roll_deg: deg, ...levelPivot(base) }))
    const leant = readFraming(leaning(base, deg))

    within(leant.spatial!.roll_deg, deg - 1, deg + 1, `a ${deg}° lean read back`)
    assert(
      Math.abs(leant.spatial!.roll_deg - tilted.spatial!.roll_deg) < 0.6,
      `a ${deg}° lean read ${leant.spatial!.roll_deg}° against a ${deg}° phone tilt at ${tilted.spatial!.roll_deg}°`,
    )
    const verdict = judgeFraming(leant)
    assert(verdict.call === 'off-vertical', `a ${deg}° lean said ${verdict.call}`)
    assert(
      judgeFraming(tilted).cue === verdict.cue,
      'the two indistinguishable cases were told different things',
    )
  }
  // The honesty the ambiguity forces, pinned so it cannot be edited back out.
  const said = plain(judgeFraming(readFraming(leaning(standing(CORNER), 10))).cue)
  assert(/can’t tell/.test(said), `the cue picked a culprit it can’t see: "${said}"`)
})

check('roll never outranks something the camera can’t see past', () => {
  const base = standing(CORNER)
  const rolled = unlevelFrames(base, { roll_deg: 15, ...levelPivot(base) })
  const verdict = judgeFraming(readFraming(unseen(rolled, HANDS)))
  assert(verdict.call === 'hands-unseen', `a rolled phone with no hands said ${verdict.call}`)
  assert(verdict.also.includes('off-vertical'), 'the tilt was dropped rather than deferred')
})

heading('Cropping, and the ruler')

check('each crop reaches the player as the thing they can fix', () => {
  const base = standing(CORNER)
  const cases: [number[], FramingCall][] = [
    [FEET, 'feet-cropped'],
    [[LM.nose], 'head-cropped'],
    [[...FEET, LM.nose], 'body-cut'],
    [HANDS, 'hands-unseen'],
    [[LM.leftShoulder, LM.rightShoulder, LM.leftHip], 'body-unclear'],
  ]
  for (const [ids, expected] of cases) {
    const verdict = judgeFraming(readFraming(unseen(base, ids)))
    assert(verdict.call === expected, `hiding ${ids.join('/')} said ${verdict.call}`)
  }
})

check('both ends gone is a refusal, one end gone isn’t', () => {
  const base = standing(CORNER)
  assert(judgeFraming(readFraming(unseen(base, [...FEET, LM.nose]))).grade === 'refused', 'both ends survived')
  assert(judgeFraming(readFraming(unseen(base, FEET))).grade === 'hedged', 'cropped feet were refused')
  assert(judgeFraming(readFraming(unseen(base, [LM.nose]))).grade === 'hedged', 'a cropped head was refused')
})

check('the standing height is dropped, never guessed, when the feet aren’t in shot', () => {
  const base = standing(CORNER)
  const height = standingHeight(base)
  assert(height !== null && height > 0, 'no height from a clean window')
  // The rig stands the player 0.516 of the frame tall at every camera angle, so
  // this figure is the rig's framing and nothing else. What is being checked is
  // that the answer disappears rather than falling back to something plausible.
  note(`the rig frames its player ${height!.toFixed(3)} of the frame tall`)
  assert(standingHeight(unseen(base, FEET)) === null, 'a height was invented from unseen feet')
  assert(standingHeight([]) === null, 'a height was invented from nothing')
})

check('an unmeasurable yaw is never acted on', () => {
  // With the feet gone there is no standing height, so `estimateYaw` returns its
  // own 45° fallback. 45 sits inside DEPTH_YAW_RANGE and so happens to produce
  // no advice, which is exactly why this is worth pinning: the reading records
  // that the angle was not measured, and the ranking asks.
  const r = readFraming(unseen(standing(0), FEET))
  assert(!r.yaw_measured, 'a yaw with no height behind it was called measured')
  assert(r.spatial!.yaw_deg === 45, `the fallback moved to ${r.spatial!.yaw_deg}`)

  const forced = judgeFraming(reading({ spatial: r.spatial, yaw_measured: false, issues: [] }))
  assert(forced.call === 'ready', `an unmeasured angle produced ${forced.call}`)

  // And the same reading, with the flag set, does speak — so the flag is what is
  // doing the work rather than 45 being harmless.
  const face = readFraming(standing(0))
  assert(judgeFraming({ ...face, yaw_measured: false }).call === 'ready', 'the flag was ignored')
  assert(judgeFraming(face).call === 'turn-off-square', 'a face-on camera said nothing')
})

heading('Building a preview frame')

check('the aspect correction round-trips, and it changes the answer', () => {
  const aspect = 16 / 9
  const source = standing(CORNER)

  // Undo the correction to get back to what MediaPipe hands over, then rebuild.
  const raw = source.map((f) => f.image.map((p) => ({ ...p, x: p.x / aspect })))
  const rebuilt = source.map((f, i) => previewFrame(raw[i], f.world, aspect, i, f.t))
  for (const [i, f] of rebuilt.entries()) {
    for (const [k, p] of f.image.entries()) {
      assert(
        Math.abs(p.x - source[i].image[k].x) < 1e-9 && p.y === source[i].image[k].y,
        `landmark ${k} of frame ${i} didn’t round-trip`,
      )
    }
  }

  // The same landmarks read as if the preview were square. The shoulder span is
  // measured in image units, so leaving x on the wrong scale moves the recovered
  // camera angle — which is the whole reason this conversion is not inlined in
  // the component where nothing could test it.
  const flat = source.map((f, i) => previewFrame(raw[i], f.world, 1, i, f.t))
  const right = readFraming(rebuilt).spatial!.yaw_deg
  const wrong = readFraming(flat).spatial!.yaw_deg
  note(`a 16:9 preview read square recovers ${wrong}° where the corrected read gives ${right}°`)
  assert(wrong !== right, 'the aspect correction made no difference, so it isn’t being applied')
})

check('a missing visibility is trusted, not zeroed', () => {
  // MediaPipe omits the field on the world landmarks. Defaulting it to 0 would
  // make every preview frame look like a player nobody can see.
  const f = previewFrame([{ x: 0.5, y: 0.5, z: 0 }], [{ x: 0, y: 0, z: 0 }], 1, 0, 0)
  assert(f.image[0].visibility === 1, `an unstated visibility came through as ${f.image[0].visibility}`)
})

heading('The reading, end to end')

check('an empty preview says so and measures nothing', () => {
  const r = readFraming([])
  assert(r.issues.join(',') === framingIssues([]).join(','), 'the empty case disagrees with framingIssues')
  assert(r.spatial === null, 'a spatial read was produced from no frames')
  assert(!r.yaw_measured && r.samples === 0, 'an empty preview claimed a measurement')
})

heading('Filming for a speed (C4)')

check('standing far back in the speed placement isn’t told to move closer', () => {
  const form = judgeFraming(reading({ issues: ['too-far-away'] }))
  const speed = judgeFraming(reading({ issues: ['too-far-away'], placement: 'speed', aspect: 16 / 9 }))
  assert(form.call === 'too-far', `the form placement said ${form.call}`)
  assert(speed.call === 'ready' && speed.grade === 'clear', `the speed placement said ${speed.call}, ${speed.grade}`)
  assert(/rougher/.test(speed.cue), 'the speed placement didn’t say what the distance costs')
})

check('the speed placement never lifts a refusal', () => {
  // Wording, not thresholds: whatever the upload path would refuse, the
  // viewfinder still refuses, wherever the phone was meant to stand.
  for (const issues of [['nobody-visible'], ['hands-unseen', 'too-far-away'], ['feet-cropped', 'head-cropped']]) {
    const form = judgeFraming(reading({ issues }))
    const speed = judgeFraming(reading({ issues, placement: 'speed', aspect: 16 / 9 }))
    assert(form.grade === 'refused' && speed.grade === 'refused', `${issues.join('+')}: form ${form.grade}, speed ${speed.grade}`)
    assert(form.call === speed.call, `${issues.join('+')}: the call changed with the placement`)
  }
})

check('an upright phone in the speed placement is told to turn it on its side, and only there', () => {
  const upright = judgeFraming(reading({ placement: 'speed', aspect: 9 / 16 }))
  assert(upright.call === 'speed-upright' && upright.grade === 'hedged', `upright for a speed: ${upright.call}`)
  assert(judgeFraming(reading({ aspect: 9 / 16 })).call === 'ready', 'an upright phone filming the form was told to turn it')
  assert(judgeFraming(reading({ placement: 'speed' })).call === 'ready', 'an unknown shape was guessed upright')
})

heading('Filming for a speed, where to stand (Summit S4.7)')

check('too near for a speed is told to move the phone back, and only when filming for one', () => {
  const near = { heightShare: SPEED_MAX_HEIGHT_SHARE + 0.05, across: -0.2 }
  const speed = judgeFraming(reading({ ...near, placement: 'speed', aspect: 16 / 9 }))
  assert(speed.call === 'speed-near' && speed.grade === 'hedged', `too near for a speed: ${speed.call}, ${speed.grade}`)
  assert(/further back/.test(speed.cue) && /six to seven metres/.test(speed.cue), `the cue was "${speed.cue}"`)
  assert(judgeFraming(reading({ ...near, aspect: 16 / 9 })).call === 'ready', 'filming the swing from the guide was told to move back')
  const far = judgeFraming(reading({ heightShare: SPEED_MAX_HEIGHT_SHARE - 0.05, across: -0.2, placement: 'speed', aspect: 16 / 9 }))
  assert(far.call === 'ready', `at the speed distance: ${far.call}`)
})

check('in the middle of the picture, or on the net’s side, is told to turn the phone towards the net', () => {
  const at = (across: number | undefined) =>
    judgeFraming(reading({ heightShare: 0.35, ...(across === undefined ? {} : { across }), placement: 'speed', aspect: 16 / 9 })).call
  assert(at(0) === 'speed-side', `centred: ${at(0)}`)
  assert(at(0.2) === 'speed-side', `on the net's side: ${at(0.2)}`)
  assert(at(-SPEED_MIN_SIDE_SHARE + 0.02) === 'speed-side', 'just off centre passed')
  assert(at(-SPEED_MIN_SIDE_SHARE - 0.02) === 'ready', `in the far half: ${at(-SPEED_MIN_SIDE_SHARE - 0.02)}`)
  // With no way to tell which side the net is, it says nothing about the side.
  assert(at(undefined) === 'ready', `no side known: ${at(undefined)}`)
  assert(judgeFraming(reading({ heightShare: 0.35, across: 0, aspect: 16 / 9 })).call === 'ready', 'filming the swing was told to turn')
})

check('upright first, then distance, then side', () => {
  const order = framingRanking()
  const i = (c: FramingCall) => order.indexOf(c)
  assert(i('speed-upright') < i('speed-near') && i('speed-near') < i('speed-side'), `ranked ${order.join(', ')}`)
  const all = judgeFraming(reading({ heightShare: 0.6, across: 0.1, placement: 'speed', aspect: 9 / 16 }))
  assert([all.call, ...all.also].join(',') === 'speed-upright,speed-near,speed-side', `said ${[all.call, ...all.also].join(',')}`)
})

check('the side is read off the shoulders and hips, the front one away from the racket', () => {
  // A right-hander side-on, the net to the picture's right: the left shoulder
  // and hip lead, rightwards. Standing a quarter in from the left edge.
  const frame = (dx: number, left: number): Frame => {
    const image = Array.from({ length: 33 }, () => ({ x: left * (16 / 9), y: 0.5, z: 0, visibility: 1 }))
    image[LM.nose] = { x: left * (16 / 9), y: 0.3, z: 0, visibility: 1 }
    image[LM.leftAnkle] = { x: left * (16 / 9), y: 0.65, z: 0, visibility: 1 }
    image[LM.rightAnkle] = { x: left * (16 / 9), y: 0.65, z: 0, visibility: 1 }
    for (const [a, b] of [[LM.leftShoulder, LM.rightShoulder], [LM.leftHip, LM.rightHip]]) {
      image[a] = { ...image[a], x: left * (16 / 9) + dx / 2 }
      image[b] = { ...image[b], x: left * (16 / 9) - dx / 2 }
    }
    return { index: 0, t: 0, image, world: image, visibility: 1 }
  }
  const frames = Array.from({ length: PREVIEW_WINDOW }, () => frame(0.04, 0.25))
  const right = readFraming(frames, { hand: 'right', aspect: 16 / 9 })
  within(right.across ?? NaN, -0.26, -0.24, 'a right-hander a quarter in, away from the net')
  const left = readFraming(frames, { hand: 'left', aspect: 16 / 9 })
  within(left.across ?? NaN, 0.24, 0.26, 'the same picture, a left-hander: the net is the other way')
  assert(readFraming(frames, { aspect: 16 / 9 }).across === undefined, 'a side was read with no racket hand known')
  const square = Array.from({ length: PREVIEW_WINDOW }, () => frame(0.005, 0.25))
  assert(readFraming(square, { hand: 'right', aspect: 16 / 9 }).across === undefined, 'a side was read off shoulders pointing into the lens')
})

report()
