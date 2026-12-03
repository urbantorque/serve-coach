/**
 * What each source costs the entry chunk, read off a build's source map
 * (Summit S0.4). Shared by `scripts/entry-map.mjs`, which prints it, and
 * `bundle.test.ts`, which caps it, so the two cannot count differently.
 *
 * Every byte of the chunk goes to the source the map says it came from: a
 * mapped stretch of a line runs to the next mapping on that line, and what
 * comes before a line's first mapping is "(unmapped)". Code from a package is
 * filed under the package. Raw bytes, as the parse pays them; the rows sum to
 * the file, so nothing can hide between them.
 *
 * The build writes its maps as `hidden` (vite.config.ts): beside each chunk,
 * never named in it, and never precached, so a player downloads none of it.
 * `source-map-js` is Vite's own dependency, already installed.
 */
import fs from 'node:fs'
import path from 'node:path'
import { SourceMapConsumer } from 'source-map-js'

/** The chunk `index.html` loads as a module, relative to `dist`. */
export function entryChunkOf(dist) {
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  const entry = html.match(/<script[^>]*type="module"[^>]*src="[^"]*?(assets\/[^"]+\.js)"/)?.[1]
  if (!entry) throw new Error(`no module script in ${path.join(dist, 'index.html')}`)
  return entry
}

/**
 * `{ entry, total, rows }`: the chunk's path, its size in bytes, and one row
 * per source, `{ name, bytes }`, largest first. `name` is the source's path in
 * the repo (`src/lib/progress.ts`) or `package: react-dom`.
 */
export function entryBytes(dist) {
  const entry = entryChunkOf(dist)
  const file = path.join(dist, entry)
  const mapFile = `${file}.map`
  if (!fs.existsSync(mapFile)) throw new Error(`no source map beside ${entry}: run npm run build`)
  const code = fs.readFileSync(file, 'utf8')
  const consumer = new SourceMapConsumer(JSON.parse(fs.readFileSync(mapFile, 'utf8')))
  const root = path.resolve(dist, '..')
  const nameOf = (source) => {
    const rel = path.relative(root, path.resolve(path.dirname(file), source)).split(path.sep).join('/')
    const pkg = rel.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)
    return pkg ? `package: ${pkg[1]}` : rel
  }

  const lines = code.split('\n')
  const bytes = new Map()
  const add = (name, n) => bytes.set(name, (bytes.get(name) ?? 0) + n)
  const marks = []
  consumer.eachMapping((m) => marks.push(m), null, SourceMapConsumer.GENERATED_ORDER)
  const firstOnLine = new Map()
  for (const m of marks) if (!firstOnLine.has(m.generatedLine)) firstOnLine.set(m.generatedLine, m.generatedColumn)
  // The newline ends each line but the last; it is filed with the line's start.
  lines.forEach((line, i) => {
    const lead = Buffer.byteLength(line.slice(0, firstOnLine.get(i + 1) ?? line.length))
    add('(unmapped)', lead + (i < lines.length - 1 ? 1 : 0))
  })
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i]
    const next = marks[i + 1]
    const line = lines[m.generatedLine - 1] ?? ''
    const end = next && next.generatedLine === m.generatedLine ? next.generatedColumn : line.length
    add(m.source ? nameOf(m.source) : '(unmapped)', Buffer.byteLength(line.slice(m.generatedColumn, end)))
  }

  const rows = [...bytes.entries()].map(([name, n]) => ({ name, bytes: n })).sort((a, b) => b.bytes - a.bytes)
  return { entry, total: fs.statSync(file).size, rows }
}
