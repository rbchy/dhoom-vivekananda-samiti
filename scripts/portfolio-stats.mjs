#!/usr/bin/env node
// Counts this project's automated tests and writes portfolio-stats.json at the top of the repository.
// The portfolio site (rbchy.github.io/rbchy), the resume and the GitHub profile README read that file,
// so their numbers follow this project by themselves.
//
//   node scripts/portfolio-stats.mjs          # write portfolio-stats.json
//   node scripts/portfolio-stats.mjs --print  # only show the numbers
//
// What is counted (the same tests that CI runs):
//   e2e  Playwright tests as CI runs them (every test × every browser project: desktop, phone, iPhone, Firefox)
//   db   database security checks (pg_temp.check / pg_temp.expect calls in supabase/tests/*.sql)
//   unit Vitest tests + node --test tests of the Supabase functions
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const run = (cmd, args, env = {}) => execFileSync(cmd, args, { encoding: 'utf8', env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] })

// Playwright, listed the way CI runs it
const list = run('npx', ['playwright', 'test', '--list'], { CI: 'true', PW_ALL_BROWSERS: '1' })
const e2e = Number(list.match(/^Total: (\d+) tests?/m)?.[1])
const unique = Number(run('npx', ['playwright', 'test', '--list', '--project=desktop']).match(/^Total: (\d+) tests?/m)?.[1])

// Database checks: calls of the two check helpers, not their definitions
let db = 0
for (const file of readdirSync('supabase/tests').filter(f => f.endsWith('.sql'))) {
  const sql = readFileSync(join('supabase/tests', file), 'utf8')
  const calls = (sql.match(/pg_temp\.(check|expect)\(/g) || []).length
  const definitions = (sql.match(/function\s+pg_temp\.(check|expect)\(/g) || []).length
  db += calls - definitions
}

// Unit tests
const vitest = JSON.parse(run('npx', ['vitest', 'list', '--json'])).length
let nodeTests = 0
for (const dir of readdirSync('supabase/functions')) {
  const file = join('supabase/functions', dir, 'lib.test.mjs')
  try { readFileSync(file) } catch { continue }
  nodeTests += Number(run('node', ['--test', file]).match(/^# tests (\d+)/m)?.[1] || 0)
}
const unit = vitest + nodeTests

for (const [name, n] of Object.entries({ e2e, unique, db, unit })) {
  if (!Number.isInteger(n) || n <= 0) { console.error(`could not count ${name} tests`); process.exit(1) }
}
const tests = e2e + db + unit
const fmt = n => n.toLocaleString('en-US')
const stats = {
  name: 'dhoom-vivekananda-samiti',
  tests,
  result: `${fmt(tests)} / ${fmt(tests)} (${fmt(e2e)} Playwright E2E · ${fmt(db)} DB security · ${fmt(unit)} unit)`,
  breakdown: { e2e, e2e_unique: unique, e2e_browsers: ['desktop Chrome', 'phone', 'iPhone (WebKit)', 'Firefox'], db, unit },
  stack: 'React 19 · Vite · Supabase · PostgreSQL RLS · GitHub Actions · GitHub Pages',
  live: 'https://rbchy.github.io/dhoom-vivekananda-samiti/',
  counted_from: 'main branch after a green CI run'
}
if (process.argv.includes('--print')) { console.log(JSON.stringify(stats, null, 2)); process.exit(0) }
writeFileSync('portfolio-stats.json', JSON.stringify(stats, null, 2) + '\n')
console.log(`portfolio-stats.json: ${stats.result}`)
