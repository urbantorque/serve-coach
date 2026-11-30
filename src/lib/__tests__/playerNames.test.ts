/**
 * Names a player uses (Voice V1.2).
 *
 * The owner met "Hitting elbow at drop" as the report's headline, the landing's
 * fix and Today's goal. A measurement now has two names, in its one table
 * (`METRICS`):
 * - its label, what to look at, a noun phrase that opens with "Your": it reads
 *   as a row's name, after "Look at", and as a sentence's subject ("Your knee
 *   bend drifts across 6 serves");
 * - its title per side, the miss said as a sentence ("Your arm stays straight
 *   in the racket drop"), which heads the report when that row leads.
 * And Today's goal for such a fix says what to do: the cue its fix leads with.
 */
import { METRICS } from '../analysis/coaching'
import { cueIssues, wordCount } from '../analysis/voice'
import { machineIssues } from '../analysis/machineVoice'
import { focusRowOf } from '../analysis/fixPlan'
import { goalOfFix } from '../fixGoal'
import type { Analysis } from '../analysis/types'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const lint = (line: string) => [...cueIssues(line), ...machineIssues(line).map((i) => `${i.habit}: ${i.words}`)]

heading('Names a player uses (V1.2)')

check('every measurement’s name opens with “Your”, is six words at most, and reads after “Look at”', () => {
  for (const [id, m] of Object.entries(METRICS)) {
    assert(/^Your [a-z]/.test(m.label), `${id}: “${m.label}” doesn’t say whose`)
    assert(wordCount(m.label) <= 6, `${id}: “${m.label}” is ${wordCount(m.label)} words`)
    const look = `Look at ${m.label.charAt(0).toLowerCase()}${m.label.slice(1)}.`
    assert(lint(look).length === 0, `${id}: “${look}”: ${lint(look).join(', ')}`)
  }
  note(Object.values(METRICS).map((m) => m.label).join(' · '))
})

check('every side of a study’s row that can lead the report has its miss said as a sentence', () => {
  let titles = 0
  for (const [id, m] of Object.entries(METRICS)) {
    if (!('study' in m.source)) continue
    for (const side of ['low', 'high'] as const) {
      if (!m.fix[side]) continue
      const title = m.title?.[side]
      assert(Boolean(title), `${id}/${side} has a fix and no title`)
      if (!title) continue
      titles++
      assert(/^(Your|You|The) /.test(title) && !/[.!?]$/.test(title), `${id}/${side}: “${title}” isn’t a headline saying the miss`)
      assert(wordCount(title) <= 10, `${id}/${side}: “${title}” is ${wordCount(title)} words`)
      assert(lint(title).length === 0, `${id}/${side}: “${title}”: ${lint(title).join(', ')}`)
    }
  }
  note(`${titles} titles`)
})

check('a fix from a row finds its row by id, and a report saved before ids still finds it by its old title', () => {
  const fundamentals = [{ id: 'swing', metrics: [{ id: 'elbowAtDrop', label: 'Hitting elbow at drop' }] }] as unknown as Analysis['fundamentals']
  assert(focusRowOf({ title: 'Your arm stays straight in the racket drop', row: 'elbowAtDrop' }, fundamentals)?.id === 'elbowAtDrop', 'not found by id')
  assert(focusRowOf({ title: 'Hitting elbow at drop' }, fundamentals)?.id === 'elbowAtDrop', 'an old report lost its row')
  assert(focusRowOf({ title: 'x', flaw: 'toss_arm_drops' }, fundamentals) === undefined, 'a named fault found a row')
})

check('Today’s goal for a fix from a row says what to do, and why, in the fix’s own words', () => {
  const focus = { title: 'Your arm stays straight in the racket drop', why: '**Bend the elbow** and lead up with it, racket head down behind your back.', row: 'elbowAtDrop', drill: { name: 'd', how: 'h', reps: 'r' } } as Analysis['focus']
  const { goal, because } = goalOfFix(focus)
  assert(goal === 'Bend the elbow' && because === 'Because your arm stays straight in the racket drop.', `${goal} / ${because}`)
  const old = goalOfFix({ ...focus, title: 'Hitting elbow at drop', row: undefined })
  assert(old.goal === 'Hitting elbow at drop' && old.because === undefined, 'a report saved before titles said the miss lost its goal')
})

report()
