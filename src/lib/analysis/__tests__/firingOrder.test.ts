/**
 * The order the body fires in (D3.8): legs, then the elbow, then the hand —
 * swapped on the rig with `lateLegDrive`, held under noise, and read on real
 * serve motion.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import FiringTimeline from '../../../components/FiringTimeline'
import { diagnose } from '../diagnose'
import { detectServe } from '../phases'
import { buildServe, type ServeDials } from '../syntheticServe'
import { filmMocap } from '../mocapServe'
import { REAL_SERVES, seeds } from './repeatability'
import { assert, check, heading, note, report } from './harness'

const read = (dials: Partial<ServeDials>, fps: number) => {
  const frames = buildServe(dials, fps)
  return diagnose(frames, detectServe(frames, fps))
}

heading('The order the body fires in')

check('legs late enough to follow the elbow are read as out of order, and a clean serve isn’t', () => {
  for (const fps of [60, 120]) {
    const row = [0, 0.5, 1].map((lateLegDrive) => read({ lateLegDrive }, fps))
    note(`${fps} fps: legs at ${row.map((d) => d.chain.legs.ms).join(' / ')} ms, elbow at ${row.map((d) => d.chain.elbow.ms).join(' / ')}`)
    assert(row[0].firingOrder?.inOrder === true, `${fps} fps: a clean serve read as out of order`)
    assert(row[2].firingOrder?.inOrder === false && row[2].firingOrder.late === 'legs', `${fps} fps: legs after the arm went unread`)
  }
})

check('tracker noise never puts a clean serve out of order', () => {
  const wrong = seeds(24).filter((seed) => read({ noise: 0.006, depthNoise: 4, depthBias: 0.006, seed }, 60).firingOrder?.inOrder === false)
  note(`${wrong.length} of 24 noisy clean serves out of order`)
  assert(wrong.length === 0, `${wrong.length} clean serves were called out of order`)
})

check('below 60 fps the order isn’t read', () => {
  assert(read({ lateLegDrive: 1 }, 30).firingOrder === undefined, 'the order was read at 30 fps')
})

check('the real serves fire in order', () => {
  const orders = REAL_SERVES.map((s) => {
    const frames = filmMocap(s, { fps: 60 })
    return diagnose(frames, detectServe(frames, 60)).firingOrder
  })
  // A serve whose chain lost a link is not read at all, which is the honest
  // answer; every one that was read must be in order.
  const seen = orders.filter((o) => o !== undefined)
  note(`${seen.length} of ${orders.length} real serves read`)
  assert(seen.length >= 5, `only ${seen.length} real serves could be read`)
  assert(seen.every((o) => o!.inOrder), `a real serve read out of order: ${JSON.stringify(orders)}`)
})

check('real serves filmed from behind aren’t told the order, and from a corner never told it is wrong', () => {
  // Seen from behind the swing towards the net is depth, so the elbow's speed
  // in the picture peaks with the legs: these serves read "legs late" on one
  // take in six at 60 and 120 fps until the order was kept to the side.
  for (const fps of [60, 120]) {
    for (const s of REAL_SERVES) {
      const behind = filmMocap(s, { bearing: 180, distance: 6, fps })
      assert(diagnose(behind, detectServe(behind, fps)).firingOrder === undefined, `${s.id} read from behind at ${fps} fps`)
      // A corner the swing happens to file as side-on may still be read; what
      // it may not do is accuse a serve that is in order.
      for (const bearing of [135, 225]) {
        const corner = filmMocap(s, { bearing, fps })
        const order = diagnose(corner, detectServe(corner, fps)).firingOrder
        assert(order === undefined || order.inOrder, `${s.id} at bearing ${bearing}, ${fps} fps: ${JSON.stringify(order)}`)
      }
    }
  }
})

check('the timeline draws the legs and the arm, the gap between them, and nothing it cannot time (S3.7)', () => {
  const draw = (dials: Partial<ServeDials>, fps: number) => {
    const d = read(dials, fps)
    return { lead: d.legLead!, html: renderToStaticMarkup(createElement(FiringTimeline, { chain: d.chain, lead: d.legLead! })) }
  }
  for (const fps of [30, 60]) {
    const late = draw({ lateLegDrive: 1 }, fps)
    note(`legs late at ${fps} fps: ${late.lead.order}, ${late.lead.ms} ms`)
    for (const label of ['Legs', 'Arm']) assert(late.html.includes(`>${label}</text>`), `no ${label} label`)
    for (const label of ['Trunk', 'Elbow', 'Hand']) assert(!late.html.includes(`>${label}</text>`), `${label} is drawn`)
    assert(late.html.includes('before your legs finished'), 'the out-of-order case wasn’t said')
    assert(late.html.includes('firing-gap'), 'the gap wasn’t bracketed')
    const clean = draw({}, fps)
    assert(clean.lead.order === 'legs_first' && clean.html.includes('about 0.1 s') && clean.html.includes('a tenth of a second'), `a clean serve at ${fps} fps: ${clean.lead.ms} ms`)
  }
  const tie = draw({ lateLegDrive: 0.75 }, 30)
  assert(tie.lead.order === 'level' && !tie.html.includes('firing-gap'), 'a tie was bracketed')
})

report()
