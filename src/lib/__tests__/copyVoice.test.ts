/**
 * Every line a player reads, held to how a person talks (Voice V0.1, V0.2).
 *
 * `docs/voice/COPY.md` lists every line a player can read, written by
 * `scripts/copy-inventory.mjs`; this fails when it is out of date, so the list
 * is always the app's. `machineIssues` then reads it for the habits that make
 * a line sound machine-written, and says how many of each there are, where.
 * They are warnings until Voice V1.6, when the gate holds them at zero.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
// @ts-expect-error - node's child_process, to run the inventory as the gate would
import cpUntyped from 'child_process'
import { HABIT_NAMES, machineIssues, type Habit } from '../analysis/machineVoice'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: 'utf8') => string }
const cp = cpUntyped as { execSync: (c: string, o: unknown) => string }

/** COPY.md's lines, each with the area and file it is listed under. */
function inventory(): { area: string; file: string; line: string }[] {
  const out: { area: string; file: string; line: string }[] = []
  let area = ''
  let file = ''
  for (const row of fs.readFileSync('docs/voice/COPY.md', 'utf8').split(/\r?\n/)) {
    if (row.startsWith('## ')) area = row.slice(3)
    else if (row.startsWith('### ')) file = row.slice(4)
    else if (row.startsWith('- ') && file) out.push({ area, file, line: row.slice(2).replace(/\\\|/g, '|') })
  }
  return out
}

heading('Every line a player can read, in one place (V0.1)')

check('COPY.md is the app’s own words today, read from every kind of place a line can live', () => {
  let out = ''
  try {
    out = cp.execSync('node scripts/copy-inventory.mjs --check', { encoding: 'utf8', stdio: 'pipe' })
  } catch (e) {
    assert(false, `the inventory is out of date: ${String((e as { stderr?: string }).stderr ?? e).trim()}`)
  }
  note(out.trim())
  const lines = inventory().map((l) => l.line)
  // The words between tags, a template with a value, a glossary meaning and a coaching table's line.
  for (const line of ['Film my serve', 'Your best so far scored', 'The speed a radar would read off your racket probably falls in this range. On simulated serves it did, nineteen times in twenty.']) {
    assert(lines.includes(line), `the inventory has no “${line}”`)
  }
  assert(lines.some((l) => l.includes('{…}')), 'no template line, with its values marked')
})

heading('The machine’s habits, as lint (V0.2)')

check('each habit is caught on the owner’s examples, and none on lines a coach would say', () => {
  const caught: [string, Habit][] = [
    ['The good serve is a real one, captured in a lab: one to learn from, not the only right one.', 'not-turn'],
    ['A good serve, from a lab, seen from an end of the court', 'glued-source'],
    ['Measured on this device from 69 tracked frames. Nothing was uploaded.', 'glued-source'],
    ['Every area of your serve against published serves, in one number. Set it against your own serves; no coach has checked it.', 'self-talk'],
    ['Coral is what I saw on you. Lime is where to get to.', 'colour-key'],
    ['You: about 0.50 s, give or take 0.04 s', 'too-precise'],
    ['The picture is your serve at the moment that matters, with the part to work on in coral.', 'placeholder'],
    ['Skilled servers take about a third of a second from the trophy to the hit, and children still learning about half a second.', 'child-compare'],
  ]
  for (const [line, habit] of caught) {
    const found = machineIssues(line).map((i) => i.habit)
    assert(found.includes(habit), `“${line}” isn’t caught as ${habit} (${found.join(', ') || 'nothing'})`)
  }
  const human = [
    'Your racket stops behind your head before you swing up.',
    'Good servers take about a third of a second from there to the hit. You take about half a second.',
    'Bend the elbow and lead up with it, racket head down behind your back.',
    'Keep your tossing arm up until the racket starts to swing.',
    'Toss lower, so there’s nothing to wait for at the top.',
    'Not yet. Film five more serves and I’ll tell you if you’ve passed this step.',
    'Film one serve. See what to fix first.',
  ]
  for (const line of human) assert(machineIssues(line).length === 0, `“${line}” flagged: ${machineIssues(line).map((i) => `${i.habit} (${i.words})`).join(', ')}`)
})

heading('The lint turns on (V1.6)')

/*
 * From 33 lines at V0.2 to none: the gate now holds every line a player reads
 * to them. A new line with one of the habits fails here, naming the line and
 * its file, before it reaches a screen.
 */
check('no line a player can read shows one of the machine’s habits', () => {
  const rows = inventory()
  const byHabit = new Map<Habit, number>(HABIT_NAMES.map((h) => [h, 0]))
  const found: string[] = []
  for (const { file, line } of rows) {
    const issues = machineIssues(line)
    if (!issues.length) continue
    found.push(`${file}: “${line}” (${issues.map((i) => `${i.habit}: ${i.words}`).join('; ')})`)
    for (const { habit } of issues) byHabit.set(habit, byHabit.get(habit)! + 1)
  }
  note(`${found.length} of ${rows.length} lines show a habit`)
  assert(rows.length > 2000, `the inventory read only ${rows.length} lines`)
  assert(found.length === 0, `${found.length} lines read as machine-written:\n      ${found.slice(0, 8).join('\n      ')}`)
})

/*
 * The house apostrophe is curly (S0.3): five straight ones, two of them
 * written as `&apos;`, had reached the accuracy page, the privacy page and
 * the report's comparison before the gate looked for them.
 */
check('no line a player can read has a straight apostrophe', () => {
  const straight = inventory().filter(({ line }) => /[A-Za-z]'[A-Za-z]|&apos;/.test(line))
  assert(straight.length === 0, straight.map(({ file, line }) => `${file}: “${line}”`).join('\n      '))
})

report()
