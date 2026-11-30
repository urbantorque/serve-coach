/**
 * The words beside a fault row on Progress (E2.2): the recent window against
 * the drill check's mark, held to the voice lint, and never a claimed pass.
 * In a player's own words since Teach T3.8: "Gone on 0 of your last 6. A drill
 * check needs 4." read as a code, and a step on the ladder was tacked on after
 * its full stop (", step 2 of 5").
 */
import { faultRowLine } from '../faultRows'
import { cueIssues } from '../analysis/voice'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

heading('A fault row says how near the drill check it is, and claims no pass (E2.2)')

check('the line counts the recent window against the ladder’s mark', () => {
  const near = faultRowLine(2, 6, 4, 'same')
  const there = faultRowLine(5, 6, 4, 'fewer')
  const short = faultRowLine(1, 2, 4, 'same')
  note(`${near} | ${there} | ${short}`)
  assert(near === 'Gone on 2 of your last 6 serves. Gone on 4 of 6 in a check moves you up a step.', near)
  assert(there.includes('Film a check') && !/pass/i.test(there), `a row claimed a pass: ${there}`)
  assert(!short.includes('check'), 'a window shorter than a check was held to its mark')
  for (const l of [near, there, short]) assert(cueIssues(l).length === 0, `${l}: ${cueIssues(l).join(', ')}`)
})

heading('In a player’s own words (Teach T3.8)')

check('every line is whole sentences a player says, within the copy rules, with the step inside them', () => {
  const lines: string[] = []
  for (const of of [1, 2, 6])
    for (let gone = 0; gone <= of; gone++)
      for (const need of [undefined, 4, 5])
        for (const direction of ['fewer', 'same', 'more'] as const)
          for (const step of [undefined, { at: 2, of: 5 }]) lines.push(faultRowLine(gone, of, need, direction, step))
  for (const l of new Set(lines)) {
    assert(cueIssues(l).length === 0, `${l}: ${cueIssues(l).join(', ')}`)
    assert(/^[A-Z][^]*\.$/.test(l) && !/\.,|,\s*step/.test(l), `not whole sentences: ${l}`)
    assert(!/drill check|\bof your last \d+\.|\bof your last \d+,/.test(l), `reads as a code: ${l}`)
    for (const s of l.split(/(?<=\.)\s+/)) assert(s.split(/\s+/).length <= 25, `over 25 words: ${s}`)
  }
  note([...new Set(lines)].length + ' lines')
  assert(faultRowLine(0, 6, 4, 'same') === 'Still there on all of your last 6 serves. Gone on 4 of 6 in a check moves you up a step.', 'the plan’s own example')
  assert(faultRowLine(1, 6, 5, 'same', { at: 2, of: 5 }).endsWith('moves you up from step 2 of 5.'), 'the step isn’t in the sentence')
  assert(faultRowLine(0, 2, 4, 'same', { at: 1, of: 4 }) === 'Still there on all of your last 2 serves. You’re on step 1 of 4.', faultRowLine(0, 2, 4, 'same', { at: 1, of: 4 }))
})

report()
