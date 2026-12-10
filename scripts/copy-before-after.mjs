#!/usr/bin/env node
/**
 * Every line a player reads that changed since a commit, for the owner to skim
 * (Voice V4.1): `node scripts/copy-before-after.mjs <rev> [out]` writes `out`,
 * `docs/voice/BEFORE-AFTER.md` unless another is named, from
 * `docs/voice/COPY.md` at that commit and now. Summit's close writes
 * `docs/summit/BEFORE-AFTER.md` from the commit that started it.
 *
 * Lines are compared file by file: a line only in the old inventory is
 * "before", one only in the new is "after". A rewrite shows as one of each,
 * side by side in source order. A line that only moved to another file,
 * the same words in both inventories, is counted and left out of the tables
 * (Summit S6.1), so the tables hold only words a player reads differently. A
 * file that left the inventory or joined it is listed whole.
 *
 * Dev tooling: nothing here ships.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '..', '..')
const rev = process.argv[2]
if (!rev) {
  console.error('usage: node scripts/copy-before-after.mjs <rev> [out]')
  process.exit(2)
}
const outFile = join(root, process.argv[3] ?? join('docs', 'voice', 'BEFORE-AFTER.md'))
const outName = relative(root, outFile).replace(/\\/g, '/')

/** COPY.md's lines by file, in order. */
function parse(text) {
  const byFile = new Map()
  let file = ''
  for (const row of text.split(/\r?\n/)) {
    if (row.startsWith('### ')) {
      file = row.slice(4)
      byFile.set(file, [])
    } else if (row.startsWith('- ') && file) byFile.get(file).push(row.slice(2))
  }
  return byFile
}

const before = parse(execFileSync('git', ['show', `${rev}:docs/voice/COPY.md`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }))
const after = parse(readFileSync(join(root, 'docs', 'voice', 'COPY.md'), 'utf8'))
const everyBefore = new Set([...before.values()].flat())
const everyAfter = new Set([...after.values()].flat())

const files = [...new Set([...before.keys(), ...after.keys()])].sort()
const out = [
  '# Every line that changed',
  '',
  `Written by \`node scripts/copy-before-after.mjs ${rev} ${outName}\`, from`,
  '`docs/voice/COPY.md` at that commit and now. In each file, the lines that',
  'went are on the left and the lines that came are on the right, in source',
  'order. A rewrite is usually one of each on the same row. `{…}` is a value',
  'filled in when the line is shown.',
  '',
  'Mark any line on the right that still doesn’t sound like a person.',
  '',
]
let went = 0
let came = 0
let moved = 0
let changed = 0
for (const file of files) {
  const old = before.get(file) ?? []
  const now = after.get(file) ?? []
  const oldSet = new Set(old)
  const nowSet = new Set(now)
  const leaving = old.filter((l) => !nowSet.has(l))
  const arriving = now.filter((l) => !oldSet.has(l))
  const gone = leaving.filter((l) => !everyAfter.has(l))
  const added = arriving.filter((l) => !everyBefore.has(l))
  moved += arriving.length - added.length
  if (!gone.length && !added.length) continue
  went += gone.length
  came += added.length
  changed++
  out.push(`## ${file}`, '', '| Before | After |', '|---|---|')
  const cell = (l) => (l ? l.replace(/\|/g, '\\|') : '')
  for (let i = 0; i < Math.max(gone.length, added.length); i++) out.push(`| ${cell(gone[i])} | ${cell(added[i])} |`)
  out.push('')
}
const movedLine = moved ? ` ${moved} more only moved to another file, word for word, and are left out.` : ''
out.splice(10, 0, `${went} lines went and ${came} came, in ${changed} files.${movedLine}`, '')
writeFileSync(outFile, out.join('\n'))
console.log(`wrote ${outName}: ${went} lines went, ${came} came, ${moved} moved`)
