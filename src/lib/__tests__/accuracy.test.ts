/**
 * The public accuracy page (N6.3) says what the engine does, because it is
 * built from the engine's own tables. These hold the page to them.
 */
import { SCORE_STEADY, accuracyRows, gradedIds, plainSource, unmeasuredRows, wobbleText } from '../accuracy'
import { REAL_CHANGE } from '../analysis/realChange'
import { CARD_NOISE_SD, RETEST_SD } from '../analysis/cardNoise'
import { METRICS } from '../analysis/coaching'
import { BAND_NOISE_SD } from '../analysis/confidence'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

heading('How sure I am, from the tables I grade with')

const rows = accuracyRows()

check('every graded reading is on the page, measured or said to be unmeasured', () => {
  const shown = new Set([...rows.map((r) => r.id), ...unmeasuredRows().map((r) => r.id)])
  for (const id of gradedIds()) assert(shown.has(id), `${id} is graded and missing from the page`)
  for (const r of rows) assert(r.wobble === CARD_NOISE_SD[r.id], `${r.id} shows a wobble the engine doesn’t use`)
})

check('a steady serve keeps its grade 95 times in 100 where the band rule holds, and the page says which rows it hedges', () => {
  for (const r of rows) note(`${r.label}: ${wobbleText(r.unit, r.wobble)}, keeps its grade ${r.keepsGrade} in 100${r.hedged ? ', hedged' : ''}`)
  // The rows the engine hedges for the camera's own noise (S3.3) are the ones
  // under 95 here, and the page marks every one of them.
  for (const r of rows) {
    const hedged = r.id in BAND_NOISE_SD
    assert(r.hedged === hedged, `${r.id}: the page says hedged ${r.hedged}, the engine ${hedged}`)
    if (hedged) assert(r.keepsGrade < 95, `${r.id} is hedged and keeps its grade ${r.keepsGrade} in 100`)
    else assert(r.keepsGrade >= 95, `${r.id} keeps its grade ${r.keepsGrade} in 100, under the rule`)
  }
})

check('the small public clips show only where they moved more, and only from the measured table', () => {
  for (const r of rows) {
    if (r.onSmallClips === undefined) continue
    assert(r.onSmallClips === RETEST_SD[r.id] && r.onSmallClips > r.wobble, `${r.id}: ${r.onSmallClips}`)
  }
  assert(rows.some((r) => r.onSmallClips !== undefined), 'nothing from the real footage reached the page')
})

check('the ball readings are measured now, and nothing is left saying it wasn’t (S3.4)', () => {
  assert(unmeasuredRows().length === 0, unmeasuredRows().map((r) => r.id).join(', '))
  for (const id of ['tossPeakHeight', 'contactBelowPeak', 'ballContactHeight']) {
    const row = rows.find((r) => r.id === id)
    assert(row !== undefined && row.wobble === CARD_NOISE_SD[id] && !row.hedged, `${id}: ${JSON.stringify(row)}`)
  }
})

check('every wobble reads in a unit a player knows, and every row names what it rests on', () => {
  for (const r of rows) {
    const t = wobbleText(r.unit, r.wobble)
    assert(/(% of your height| points|°| ms| cm)$/.test(t), `${r.id}: "${t}"`)
    const raw = 'study' in METRICS[r.id].source ? (METRICS[r.id].source as { study: string }).study : (METRICS[r.id].source as { motion: string }).motion
    assert(r.against.length > 10 && r.against === plainSource(raw), `${r.id} has no source`)
    // In the page's words (N7.4): lab serves and my test serve, which the page explains.
    assert(!/\bBath\b|\brig\b/.test(r.against), `${r.id} still says Bath or rig: "${r.against}"`)
  }
  assert(wobbleText('×', 0.00766) === '0.77% of your height', wobbleText('×', 0.00766))
})

check('the headline number is as steady as the change the app calls real, less one', () => {
  assert(SCORE_STEADY === REAL_CHANGE.overall - 1 && SCORE_STEADY > 0, `${SCORE_STEADY} against ${REAL_CHANGE.overall}`)
})

report()
