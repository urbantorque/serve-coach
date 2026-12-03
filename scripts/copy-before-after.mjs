#!/usr/bin/env node
/**
 * Every line a player reads that changed since a commit, for the owner to skim
 * (Voice V4.1): `node scripts/copy-before-after.mjs <rev>` writes
 * `docs/voice/BEFORE-AFTER.md` from `docs/voice/COPY.md` at that commit and
 * now.
 *
 * Lines are compared file by file: a line only in the old inventory is
 * "before", one only in the new is "after". A rewrite shows as one of each,
 * side by side in source order; a line moved between files shows in both. A
 * file that left the inventory or joined it is listed whole.
 *
 * Dev tooling: nothing here ships.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '..', '..')
const rev = process.argv[2]
if (!rev) {
  console.error('usage: node scripts/copy-before-after.mjs <rev>')
  process.exit(2)
}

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

const files = [...new Set([...before.keys(), ...after.keys()])].sort()
const out = [
  '# Every line that changed',
  '',
  `Written by \`node scripts/copy-before-after.mjs ${rev}\` (Voice V4.1), from`,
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
for (const file of files) {
  const old = before.get(file) ?? []
  const now = after.get(file) ?? []
  const oldSet = new Set(old)
  const nowSet = new Set(now)
  const gone = old.filter((l) => !nowSet.has(l))
  const added = now.filter((l) => !oldSet.has(l))
  if (!gone.length && !added.length) continue
  went += gone.length
  came += added.length
  out.push(`## ${file}`, '', '| Before | After |', '|---|---|')
  const cell = (l) => (l ? l.replace(/\|/g, '\\|') : '')
  for (let i = 0; i < Math.max(gone.length, added.length); i++) out.push(`| ${cell(gone[i])} | ${cell(added[i])} |`)
  out.push('')
}
out.splice(10, 0, `${went} lines went and ${came} came, in ${files.filter((f) => (before.get(f) ?? []).join('\n') !== (after.get(f) ?? []).join('\n')).length} files.`, '')
writeFileSync(join(root, 'docs', 'voice', 'BEFORE-AFTER.md'), out.join('\n'))
console.log(`wrote docs/voice/BEFORE-AFTER.md: ${went} lines went, ${came} came`)
