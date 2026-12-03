#!/usr/bin/env node
/**
 * What each module costs the entry chunk (Summit S0.4).
 *
 *   npm run build && node scripts/entry-map.mjs     the top 30 rows
 *   node scripts/entry-map.mjs --top 60              more rows
 *   node scripts/entry-map.mjs --json FILE           also write every row to FILE
 *
 * `bundle.test.ts` says how big the entry chunk is and caps its largest
 * modules; this says what it is made of, from the same count
 * (`scripts/entry-bytes.mjs`) and the same build. Run it before moving
 * anything off the entry, and after, to see what the move bought.
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { entryBytes } from './entry-bytes.mjs'

const args = process.argv.slice(2)
const top = Number(args[args.indexOf('--top') + 1]) || 30
const jsonAt = args.includes('--json') ? args[args.indexOf('--json') + 1] : undefined

const { entry, total, rows } = entryBytes(join(process.cwd(), 'dist'))
const counted = rows.reduce((a, r) => a + r.bytes, 0)
const kb = (n) => (n / 1000).toFixed(2)
console.log(`${entry}: ${kb(total)} kB raw, ${rows.length} sources, ${kb(counted)} kB counted`)
for (const { name, bytes } of rows.slice(0, top)) {
  console.log(`${kb(bytes).padStart(8)} kB  ${((100 * bytes) / total).toFixed(1).padStart(5)}%  ${name}`)
}
if (jsonAt) {
  writeFileSync(jsonAt, JSON.stringify({ entry, totalBytes: total, rows }, null, 2))
  console.log(`wrote ${jsonAt}`)
}
