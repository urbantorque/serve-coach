/**
 * A short time said the way a player would (Voice V1.1): the owner's report
 * read "you about 0.50 s, give or take 0.04 s" against "about 0.35 s".
 */
import { secondsSaid } from '../spokenTime'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

heading('A short time, in a player’s words (V1.1)')

check('the owner’s two times read as half a second and a third', () => {
  assert(secondsSaid(0.5) === 'about half a second', secondsSaid(0.5))
  assert(secondsSaid(0.35) === 'about a third of a second', secondsSaid(0.35))
})

check('every time a serve can take is said with “about” or “just”, with no digits under a second', () => {
  const said: string[] = []
  for (let ms = 40; ms <= 1200; ms += 10) {
    const line = secondsSaid(ms / 1000)
    said.push(`${ms}: ${line}`)
    assert(/^(about|just under|just over) /.test(line) && !/\d/.test(line), `${ms} ms: “${line}”`)
  }
  note(said.filter((_, i) => i % 12 === 0).join(' · '))
  assert(secondsSaid(1.5) === 'about 1.5 seconds', secondsSaid(1.5))
})

check('two times a player could tell apart are said apart', () => {
  for (const [a, b] of [
    [0.5, 0.35],
    [0.3, 0.2],
    [0.25, 0.5],
  ]) {
    assert(secondsSaid(a) !== secondsSaid(b), `${a} and ${b} both read “${secondsSaid(a)}”`)
  }
})

report()
