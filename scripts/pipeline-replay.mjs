#!/usr/bin/env node
/**
 * The pipeline bench's first keyframe search, in Node (S3.2): MediaPipe's
 * samples of the drawn serves, saved by `node scripts/pipeline.mjs --dump`,
 * read again by today's engine steps beside the truth. Seconds, where the
 * browser takes half an hour. See `src/dev/bench/pipelineReplay.ts` for what it
 * can and cannot try.
 *
 *   node scripts/pipeline-replay.mjs                     every saved serve
 *   node scripts/pipeline-replay.mjs 3,39                these serves
 *   node scripts/pipeline-replay.mjs --with try.ts       frames through try.ts's `prepare` first
 *   node scripts/pipeline-replay.mjs --json rows.json    also write every row, errors and all
 *
 * Dev tooling: nothing here ships.
 */
import { build } from 'esbuild'
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const args = process.argv.slice(2)
const at = args.indexOf('--with')
const withFile = at < 0 ? undefined : resolve(args[at + 1])
const named = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--with' && args[i - 1] !== '--json')
const jsonAt = args.indexOf('--json')
const jsonFile = jsonAt < 0 ? undefined : resolve(args[jsonAt + 1])
const dir = join(root, 'bench-data', 'pipeline-dump')
if (!existsSync(dir)) {
  console.error('No saved serves. Run `node scripts/pipeline.mjs --dump` first.')
  process.exit(2)
}
const files = readdirSync(dir)
  .filter((f) => /^bath-\d+\.json$/.test(f))
  .filter((f) => !named || named.split(',').includes(f.match(/\d+/)[0]))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))

const entry = join(tmpdir(), `serve-coach-replay-entry-${process.pid}.ts`)
const bundle = join(tmpdir(), `serve-coach-replay-${process.pid}.mjs`)
const rel = (p) => JSON.stringify(p.replace(/\\/g, '/'))
writeFileSync(
  entry,
  [
    `export { replay } from ${rel(join(root, 'src/dev/bench/pipelineReplay.ts'))}`,
    `export { summarise, formatSummary } from ${rel(join(root, 'src/dev/bench/pipelineScore.ts'))}`,
    withFile ? `export { prepare } from ${rel(withFile)}` : 'export const prepare = undefined',
  ].join('\n'),
)
await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'warning' })
const { replay, summarise, formatSummary, prepare } = await import(pathToFileURL(bundle).href)
rmSync(entry, { force: true })
rmSync(bundle, { force: true })

const rows = []
for (const f of files) {
  const dump = JSON.parse(readFileSync(join(dir, f), 'utf8'))
  const row = replay(dump, prepare)
  rows.push(row)
  const r = row.whatIf?.replay
  console.log(`${row.serve.padEnd(9)} ${(r?.outcome ?? row.outcome).slice(0, 52).padEnd(52)} wrist at contact ${r?.contactWrist ?? '-'}`)
}
if (jsonFile) writeFileSync(jsonFile, JSON.stringify(rows, null, 1) + '\n')
console.log('\n' + formatSummary(summarise(rows)).split('\n').filter((l) => !/^(the app|frames with|the whole read|the framing)/.test(l)).join('\n'))
