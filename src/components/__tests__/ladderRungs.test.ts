/**
 * The ladder as numbered rungs (Summit S2.2): every step of every ladder in
 * order, the player's lit and said, each marked how it is checked, and the
 * goal at the end; and the strip on the report's first screen ends at it too.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import LadderStrip, { LadderRungs } from '../LadderStrip'
import { everyProgression } from '../../lib/analysis/progressions'
import { MISS_COACHING } from '../../lib/analysis/missCoaching'
import { GOAL_TITLE } from '../../lib/programme'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const html = (node: Parameters<typeof renderToStaticMarkup>[0]): string => renderToStaticMarkup(node)

/** Every ladder a player can be on, with the goal it ends at. */
const ladders = [
  ...everyProgression().map(([flaw, p]) => ({ key: flaw as string, steps: p.steps, goal: GOAL_TITLE[flaw] })),
  ...Object.entries(MISS_COACHING).map(([miss, c]) => ({ key: miss, steps: c!.ladder.steps, goal: c!.ladder.say })),
]

heading('The ladder as numbered rungs (Summit S2.2)')

check('every ladder, on every rung: its steps in order, numbered, the one you’re on lit and said, and the goal last', () => {
  for (const { key, steps, goal } of ladders) {
    for (let at = 0; at < steps.length; at++) {
      const out = html(createElement(LadderRungs, { steps, at, goal }))
      const rows = out.split('<li class="ladder-rung').length - 1
      assert(rows === steps.length + 1, `${key}: ${rows} rows for ${steps.length} steps and a goal`)
      const numbers = [...out.matchAll(/<span class="rung[^"]*" aria-hidden="true">(\d+)<\/span>/g)].map((m) => Number(m[1]))
      assert(numbers.join() === steps.map((_, i) => i + 1).join(), `${key}: numbered ${numbers.join()}`)
      const names = [...out.matchAll(/<span class="ladder-name">([^<]+)/g)].map((m) => m[1].replace(/&#x27;/g, '’'))
      assert(names.slice(0, steps.length).join('|') === steps.map((s) => s.name).join('|'), `${key}: the steps out of order`)
      assert(out.split('aria-current="step"').length === 2, `${key}: not one step marked as the one you’re on`)
      const lit = out.match(/<li class="ladder-rung is-now" aria-current="step"><span class="rung is-now" aria-hidden="true">(\d+)</)
      assert(lit !== null && Number(lit[1]) === at + 1, `${key}: rung ${at + 1} isn’t the lit one`)
      assert(out.split('ladder-rung is-done').length - 1 === at, `${key}: ${at} steps done, not shown so`)
      assert(out.includes(`${steps[at].name}<span class="sr-only">, the step you’re on</span>`), `${key}: the step you’re on isn’t said`)
      assert(out.endsWith(`<span class="sr-only">The goal: </span>${goal}</span></li></ol>`), `${key}: the ladder doesn’t end at “${goal}”`)
    }
  }
  note(`${ladders.length} ladders, each drawn on each of its rungs`)
})

check('each rung says how it is checked: filmed when there’s a served ball to read, yourself when there isn’t', () => {
  let filmed = 0
  let yourself = 0
  for (const { key, steps, goal } of ladders) {
    const out = html(createElement(LadderRungs, { steps, at: 0, goal }))
    const marks = [...out.matchAll(/<span class="ladder-mark">.*?<\/svg>([^<]+)<\/span>/g)].map((m) => m[1])
    assert(marks.length === steps.length, `${key}: ${marks.length} marks for ${steps.length} steps`)
    steps.forEach((s, i) => {
      const want = s.check.by === 'engine' ? 'film it' : 'check it yourself'
      assert(marks[i] === want, `${key}: “${s.name}” is marked “${marks[i]}”, not “${want}”`)
      if (s.check.by === 'engine') filmed++
      else yourself++
    })
  }
  note(`${filmed} rungs to film, ${yourself} to check yourself`)
})

check('the strip on the report’s first screen ends at the goal, and stays a picture', () => {
  const out = html(createElement(LadderStrip, { count: 5, at: 1 }))
  assert(out.startsWith('<span class="rungs" aria-hidden="true">'), 'the strip is read out beside the words that say the step')
  assert((out.match(/class="rung[ "]/g) ?? []).length === 6, 'not five rungs and a goal')
  assert(/<span class="rung rung--goal"><svg[^>]*>.*<\/svg><\/span><\/span>$/.test(out), 'the strip doesn’t end at the goal')
})

report()
