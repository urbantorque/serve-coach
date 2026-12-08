/**
 * Pictures that explain (Mirror Wave 2): where a screen said in words what a
 * picture can say honestly, it shows the picture, with words for a screen
 * reader, and keeps in words only what the picture can't say.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import PlacementDiagram from '../PlacementDiagram'
import FramingDiagram from '../FramingDiagram'
import PlanStrip from '../PlanStrip'
import { ModelPose, OwnPose } from '../DrillPose'
import { fixPose } from '../../lib/faultDemo'
import { DEMOS } from '../../lib/faultDemoDials'
import type { FlawId } from '../../lib/analysis/flaws'
import { sampleServes } from '../../lib/session/plan'
import Glance from '../../screens/Glance'
import Analyzing from '../../screens/Analyzing'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { REJECTIONS } from '../../lib/analysis/triage'
import { REFUSAL_PICTURE } from '../../lib/refusalPicture'
import { refusalFor } from '../../lib/analysis/verdict'
import Refused from '../../screens/report/Refused'
import { PLACEMENT, SPEED_PLACEMENT } from '../../lib/placement'
import { assert, check, heading, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string }
const code = (file: string) =>
  fs
    .readFileSync(`src/${file}`, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')

heading('Pictures that explain (Mirror Wave 2)')

/** Which refusal picture a rendering draws, by its words for a screen reader. */
const pictured = (out: string) =>
  out.includes('feet at the bottom, racket at full reach')
    ? 'framing'
    : out.includes('the phone stands')
      ? 'placement'
      : out.includes('smears the racket')
        ? 'blur'
        : out.includes('catches the racket two or three times')
          ? 'frames'
          : null

check('the camera’s first-time card draws where the phone goes, and says only the rest (M2.1)', () => {
  const svg = renderToStaticMarkup(createElement(PlacementDiagram))
  assert(svg.includes('role="img"') && svg.includes(`the phone stands ${PLACEMENT.distance} to your side`), 'the diagram has no words for a screen reader')
  const camera = code('components/FramingCheck.tsx')
  const card = camera.slice(camera.indexOf('className="film-rules"'), camera.indexOf('</ol>', camera.indexOf('className="film-rules"')))
  // Drawn for what the player films for (Summit S4.7): the speed placement when set to Speed.
  assert(card.includes('<PlacementDiagram placement={placement} />'), 'the card doesn’t draw the placement')
  assert(!/side-on/.test(card) && !card.includes('PLACEMENT.distance'), 'the card still says in words what the picture draws')
  assert(code('components/FilmingGuide.tsx').includes('<PlacementDiagram placement={placement} />'), 'the guide draws its own copy, not the one picture')
  const speed = renderToStaticMarkup(createElement(PlacementDiagram, { placement: 'speed' }))
  assert(speed.includes('role="img"') && speed.includes(`on its side ${SPEED_PLACEMENT.distance} to your side`), 'the speed drawing has no words for a screen reader')
  assert(speed.includes('6 to 7 m') && !speed.includes('4 to 5 m'), 'the speed drawing gives the guide’s distance')
})

check('a refusal draws its fix for every reason: the camera’s place, the framing, or why slow motion (M2.2, S1.7)', () => {
  assert(JSON.stringify(Object.keys(REFUSAL_PICTURE).sort()) === JSON.stringify([...REJECTIONS].sort()), 'a refusal reason is undecided')
  const live = sampleAnalysis()
  const g = globalThis as { localStorage?: unknown; window?: unknown }
  const before = { storage: g.localStorage, window: g.window }
  g.localStorage = { getItem: () => JSON.stringify({ handsFree: false }), setItem: () => {}, removeItem: () => {} }
  g.window = { matchMedia: () => ({ matches: false }) }
  const drawn = (reason: string) => {
    const analysis = { ...live, triage: { ...live.triage, status: 'rejected', reason } } as typeof live
    const out = renderToStaticMarkup(createElement(Glance, { analysis, onOpenReport: () => {}, onBack: () => {} }))
    assert(out.includes('glance-hints'), `the ${reason} refusal didn’t render`)
    return pictured(out)
  }
  try {
    for (const reason of REJECTIONS) assert(drawn(reason) === REFUSAL_PICTURE[reason], `${reason} draws ${drawn(reason)}, not ${REFUSAL_PICTURE[reason]}`)
    // A reason this build has no words for is refused with the placement's hint.
    assert(drawn('a_reason_from_a_newer_build') === 'placement', 'an unknown refusal draws no placement')
  } finally {
    g.localStorage = before.storage
    g.window = before.window
  }
  const svg = renderToStaticMarkup(createElement(FramingDiagram))
  assert(svg.includes('role="img"') && svg.includes('aria-label="The phone upright, with all of you'), 'the framing picture has no words for a screen reader')
})

check('a refused upload is its own screen: the same fix drawn first, then why, then one action (S1.7)', () => {
  for (const reason of REJECTIONS) {
    const refusal = refusalFor({ status: 'rejected', reason } as Parameters<typeof refusalFor>[0])!
    const out = renderToStaticMarkup(createElement(Refused, { refusal, topbar: null, onOverride: () => {}, onFilmAgain: () => {} }))
    assert(out.includes('data-screen="refused"'), `the ${reason} refusal isn’t its own screen`)
    assert(pictured(out) === REFUSAL_PICTURE[reason], `the report’s ${reason} refusal draws ${pictured(out)}, not the court screen’s ${REFUSAL_PICTURE[reason]}`)
    assert(out.indexOf('refusal-picture') < out.indexOf('<h1'), `the ${reason} refusal says why before it draws the fix`)
    assert((out.match(/btn--primary/g) ?? []).length === 1 && out.includes('Film it again'), `the ${reason} refusal has more or less than one action`)
  }
  const report = code('screens/Report.tsx')
  assert(/if \(refusal && !overrode\) return <Refused\b/.test(report), 'the report draws its own refusal, not the screen')
  assert(!code('screens/report/Refused.tsx').includes('RevealStage'), 'the refusal draws the serve from the numbers it says not to trust')
})

check('a practice video before checking is drawn as its serves, the sample’s marked by the picker itself (M2.3)', () => {
  for (const n of [50, 30, 8]) {
    const svg = renderToStaticMarkup(createElement(PlanStrip, { serves: n }))
    const lime = (svg.match(/stroke="var\(--lime\)"/g) ?? []).length
    const all = lime + (svg.match(/stroke="var\(--fg-faint\)" stroke-width="1.5"/g) ?? []).length
    assert(all === n, `${n} serves drawn as ${all}`)
    assert(lime === sampleServes(n).length, `${lime} marked, the sample takes ${sampleServes(n).length}`)
    assert(svg.includes('role="img"') && svg.includes(`about ${n} serves in a row`), 'the strip has no words for a screen reader')
  }
  assert(code('screens/Session.tsx').includes('<PlanStrip serves={guess} />'), 'the plan screen doesn’t draw the strip')
})

check('today’s session shows each drill’s key position on the model, and the check the player’s own (M2.4)', () => {
  const flaws = Object.keys(DEMOS) as FlawId[]
  for (const flaw of flaws) {
    const pose = fixPose(flaw, 'right')
    assert(pose !== undefined && pose.moment === DEMOS[flaw]!.moment && pose.serve.phases.some((p) => p.id === pose.moment), `${flaw} has no key position at its own moment`)
  }
  // Every fix is the one clean serve: built once per camera and hand.
  const sideOn = flaws.filter((f) => !DEMOS[f]!.view)
  assert(sideOn.length > 1 && fixPose(sideOn[0], 'right')!.serve === fixPose(sideOn[1], 'right')!.serve, 'the clean serve is rebuilt for every drill')
  const model = renderToStaticMarkup(createElement(ModelPose, { flaw: sideOn[0], racket: 'right' }))
  assert(model.includes('aria-label="The model serve at'), 'the drill’s figure doesn’t say it is the model')
  const { frames: _f, ...last } = sampleAnalysis()
  void _f
  const own = renderToStaticMarkup(createElement(OwnPose, { session: last as never, flaw: sideOn[0] }))
  assert(own.includes('aria-label="Your last serve at'), 'the check’s figure doesn’t say it is the player’s')
  const sheet = code('components/ProgrammeSheets.tsx')
  assert(sheet.includes('<ModelPose') && sheet.includes('<OwnPose') && sheet.includes('The small figures show each drill on a model serve'), 'the sheet doesn’t draw them, or doesn’t say which is the model')
})

check('checking a clip shows the player’s own video from the start, in place of a stand-in (M2.5)', () => {
  const props = { progress: { step: 'engine', ratio: 0 } as never, fileName: 'serve.mp4', onCancel: () => {} }
  const own = renderToStaticMarkup(createElement(Analyzing, { ...props, clip: 'blob:clip' }))
  assert(own.includes('class="wait-clip"') && own.includes('src="blob:clip"') && own.includes('Your video'), 'the clip isn’t on the checking screen')
  assert(/<video[^>]*aria-hidden="true"/.test(own) && !/<video[^>]*autoplay/i.test(own), 'the clip plays, or a screen reader is told about a picture it can’t see')
  const without = renderToStaticMarkup(createElement(Analyzing, props))
  assert(!without.includes('wait-clip'), 'a sweep with no clip drew one')
  const run = code('components/useAnalysisRun.ts')
  assert(/kind: 'analyzing', fileName: [^}]*videoUrl: url/.test(run), 'the run doesn’t hand its clip to the checking screen')
})

check('the lesson’s fault is the player’s own serve where it had it, beside the model’s fix (M3.3)', () => {
  const panel = code('components/FaultDemoPanel.tsx')
  assert(/judgeServe\(own, flaw\) === 'named' \? swingOf\(own\)/.test(panel), 'the player’s serve stands in without having had the fault')
  assert(panel.includes('<figcaption>Yours</figcaption>') && panel.includes('<figcaption>The fix, on a model</figcaption>'), 'the captions don’t say whose each figure is')
  assert(panel.includes('serves={[demo.fix]}') && panel.includes('serves={[demo.fault, demo.fix]}'), 'the model’s fault no longer stays where the player’s serve didn’t have it')
  assert(code('screens/Report.tsx').includes('own={example ? undefined : analysis}'), 'the report doesn’t hand the lesson its serve, or hands it the example’s')
})

report()
