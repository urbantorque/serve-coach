#!/usr/bin/env node
/**
 * Every line a player can read, in one place (Voice V0.1):
 * `node scripts/copy-inventory.mjs` writes `docs/voice/COPY.md`, and
 * `--check` fails if that file is out of date, which the gate runs
 * (`copyInventory.test.ts`).
 *
 * It parses every source file under `src/` with the TypeScript compiler and
 * keeps what a player can read:
 * - the words between tags in a screen or component;
 * - prose attributes (`aria-label`, `title`, `alt`, `placeholder`);
 * - string and template literals that read as prose: at least two words, with
 *   a word a sentence uses ("your", "the", "to"…) or a capital first letter.
 *
 * It leaves out tests, dev tooling, class names, ids, keys, imports, error
 * messages and console output. A template's expressions are written as `{…}`,
 * so "Your {x} next to {y}" is one line whatever fills it.
 *
 * Lines are listed per file in source order, once each, with no line numbers,
 * so the file changes only when the words do. The lint over it is
 * `machineIssues` in `src/lib/analysis/voice.ts` (V0.2).
 *
 * Dev tooling: nothing here ships.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = join(fileURLToPath(import.meta.url), '..', '..')
const OUT = join(root, 'docs', 'voice', 'COPY.md')

/** Attributes whose value a player reads or hears. */
const PROSE_ATTRS = new Set(['aria-label', 'title', 'alt', 'placeholder', 'label', 'caption', 'heading', 'text', 'line', 'note', 'summary', 'lead', 'kicker'])
/** Object keys whose value is never prose. */
const CODE_KEYS = new Set(['id', 'key', 'className', 'class', 'kind', 'type', 'src', 'url', 'href', 'icon', 'path', 'from', 'source', 'name_id', 'flaw', 'metric', 'axis', 'side', 'phase', 'status', 'unit', 'variant', 'tone', 'role', 'feature', 'route', 'mime', 'codec', 'format'])
/** A word that tells a sentence from an identifier or a class list. */
const SENTENCE_WORD = /\b(the|a|an|your|you|you’re|you're|to|of|and|on|in|is|it|at|with|for|this|that|from|I|I’m|my|be|as|or|no|not|up|down|than|was|are|can|will|each|every|one|two|more|less|how|what|when|where|why)\b/i

/** Every source file under a folder, tests and dev tooling left out. */
function files(dir = join(root, 'src')) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (['__tests__', 'dev', 'stubs'].includes(entry.name)) continue
      out.push(...files(path))
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.(test|d)\.ts$/.test(entry.name)) {
      out.push(path)
    }
  }
  return out
}

/** The files a file imports, statically or on demand, resolved to paths. */
function importsOf(file, src) {
  const out = []
  const resolve = (spec) => {
    if (!spec.startsWith('.')) return
    const base = join(file, '..', spec.replace(/\?.*$/, ''))
    for (const p of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
      if (existsSync(p) && /\.tsx?$/.test(p)) return out.push(p)
    }
  }
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) resolve(node.moduleSpecifier.text)
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) resolve(node.arguments[0].text)
    // A worker: `new Worker(new URL('./x.ts', import.meta.url))`.
    if (ts.isNewExpression(node) && node.expression.getText() === 'URL' && node.arguments?.[0] && ts.isStringLiteral(node.arguments[0])) resolve(node.arguments[0].text)
    ts.forEachChild(node, visit)
  }
  visit(src)
  return out
}

/**
 * The files a player's screens can draw from: everything the app reaches from
 * `src/main.tsx`. A file under `src/lib` that only a test or a labelling tool
 * imports is not words a player reads.
 */
/**
 * Reached by the app, but never on a player's screen: the fixture plan shows only
 * behind `?fixture`, a developer's switch, and a fault's reason for having no demo
 * is never rendered.
 */
const NOT_SHOWN = new Set(['src/lib/fixturePlan.ts', 'src/lib/faultDemoDials.ts'])

function sources() {
  const parsed = new Map(files().map((f) => [f, ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)]))
  const reached = new Set()
  const queue = [join(root, 'src', 'main.tsx')]
  while (queue.length) {
    const f = queue.pop()
    if (reached.has(f) || !parsed.has(f)) continue
    reached.add(f)
    queue.push(...importsOf(f, parsed.get(f)))
  }
  return [...reached].filter((f) => !NOT_SHOWN.has(relative(root, f).split(sep).join('/'))).sort()
}

/** The literal's words, a template's expressions written as `{…}`. */
function textOf(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((s) => '{…}' + s.literal.text).join('')
  return undefined
}

/** Whether this literal sits where code, not a player, reads it. */
function codeOnly(node) {
  for (let p = node.parent, child = node; p; child = p, p = p.parent) {
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isLiteralTypeNode(p) || ts.isCaseClause(p)) return true
    if (ts.isJsxAttribute(p)) return !PROSE_ATTRS.has(p.name.getText())
    if (ts.isPropertyAssignment(p) && child === p.initializer && CODE_KEYS.has(p.name.getText().replace(/['"]/g, ''))) return true
    if (ts.isBinaryExpression(p) && /^(===|!==|==|!=|in|instanceof)$/.test(p.operatorToken.getText())) return true
    if (ts.isElementAccessExpression(p) && child === p.argumentExpression) return true
    if (ts.isCallExpression(p)) {
      const callee = p.expression.getText()
      if (/^(console\.\w+|require|import|fetch|document\.\w+|\w+\.(querySelector\w*|getElementById|addEventListener|removeEventListener|setAttribute|getAttribute|matchMedia|postMessage|getItem|setItem|removeItem|test|match|replace|split|startsWith|endsWith|includes|indexOf|toLocaleString|toLocaleDateString)|new\s+\w*Error|Error|earcon|useCan|allow|t\.)$/.test(callee)) return true
    }
    if (ts.isNewExpression(p) && /Error|URL|RegExp|Worker|Blob|File|Date/.test(p.expression.getText())) return true
    if (ts.isThrowStatement(p)) return true
    // Stop at the statement: an assignment's own target decides nothing past it.
    if (ts.isStatement(p) && !ts.isBlock(p)) break
  }
  return false
}

/** Whether a string literal reads as prose rather than as a token. */
function prose(text) {
  const t = text.replace(/\{…\}/g, 'x').trim()
  if (!/[a-z]/.test(t) || t.length < 3) return false
  if (/^(https?:|\/|\.\.?\/|#|data:|blob:)/.test(t) || /\.(js|css|json|mp4|webm|png|svg|task|onnx|tflite|woff2)\b/.test(t)) return false
  // Code's punctuation: a semicolon stays, since a coaching line uses it.
  if (/(--|__|\bvar\(|\brgba?\(|\d(px|rem|em|ms|vh|vw|%)\b|[{}<>=]|=>|\bsans-serif\b|\.tsx?\b|\bNaN\b|^on[A-Z]\w+ )/.test(t)) return false
  const words = t.split(/\s+/).filter(Boolean)
  // One word on its own is a label or a token; the words between tags keep theirs.
  if (words.length < 2) return false
  if (words.every((w) => /^[a-z][a-z0-9-]*$/.test(w)) && !SENTENCE_WORD.test(t)) return false
  return SENTENCE_WORD.test(t) || /^[A-Z“"‘(]/.test(t)
}

/** Every line a player can read in one file, in source order, once each. */
export function linesOf(file) {
  const src = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const out = []
  const seen = new Set()
  const add = (s) => {
    const line = s.replace(/\s+/g, ' ').trim()
    if (line && !seen.has(line)) {
      seen.add(line)
      out.push(line)
    }
  }
  const visit = (node) => {
    if (ts.isJsxText(node)) {
      const t = node.getText().replace(/\s+/g, ' ').trim()
      if (/[A-Za-z]/.test(t)) add(t)
    } else {
      const text = textOf(node)
      if (text !== undefined && !codeOnly(node) && prose(text)) add(text)
    }
    ts.forEachChild(node, visit)
  }
  visit(src)
  return out
}

/** Where a file's words are seen: the screen, or the table behind several. */
export function areaOf(rel) {
  const p = rel.split(sep).join('/')
  const screen = p.match(/^src\/screens\/(?:report\/)?(\w+)\.tsx$/)?.[1]
  const SCREENS = { Home: 'Today', Glance: 'The court screen', Progress: 'Progress', Report: 'The report', Session: 'A practice video', Analyzing: 'Checking a serve', InfoPage: 'Information pages' }
  if (p.startsWith('src/screens/report/')) return 'The report'
  if (screen) return SCREENS[screen] ?? `Screen: ${screen}`
  if (p.startsWith('src/lib/analysis/')) return 'Coaching and grading tables'
  if (p.startsWith('src/components/')) return 'Shared components and sheets'
  return 'Other words from src/lib'
}

/** The whole inventory, as `docs/voice/COPY.md`. */
export function inventory() {
  const byArea = new Map()
  let total = 0
  for (const file of sources()) {
    const lines = linesOf(file)
    if (!lines.length) continue
    const rel = relative(root, file)
    const area = areaOf(rel)
    if (!byArea.has(area)) byArea.set(area, [])
    byArea.get(area).push({ file: rel.split(sep).join('/'), lines })
    total += lines.length
  }
  const order = ['The report', 'Today', 'Progress', 'The court screen', 'Checking a serve', 'A practice video', 'Information pages', 'Shared components and sheets', 'Coaching and grading tables', 'Other words from src/lib']
  const areas = [...byArea.keys()].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b))
  const md = [
    '# Every line a player can read',
    '',
    'Written by `node scripts/copy-inventory.mjs` (Voice V0.1); the gate fails',
    'when it is out of date. Lines are listed per file in source order, once',
    'each. `{…}` is a value filled in when the line is shown.',
    '',
    `${total} lines in ${[...byArea.values()].flat().length} files.`,
    '',
    '| Where | Files | Lines |',
    '|---|---|---|',
    ...areas.map((a) => `| ${a} | ${byArea.get(a).length} | ${byArea.get(a).reduce((s, f) => s + f.lines.length, 0)} |`),
    '',
  ]
  for (const area of areas) {
    md.push(`## ${area}`, '')
    for (const { file, lines } of byArea.get(area)) {
      md.push(`### ${file}`, '', ...lines.map((l) => `- ${l.replace(/\|/g, '\\|')}`), '')
    }
  }
  return { md: md.join('\n'), total, byArea }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])) {
  const { md, total } = inventory()
  if (process.argv.includes('--check')) {
    const now = existsSync(OUT) ? readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : ''
    if (now !== md) {
      console.error('docs/voice/COPY.md is out of date: run node scripts/copy-inventory.mjs')
      process.exit(1)
    }
    console.log(`COPY.md is current: ${total} lines`)
  } else {
    writeFileSync(OUT, md)
    console.log(`wrote docs/voice/COPY.md: ${total} lines`)
  }
}
