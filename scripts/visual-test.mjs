import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { resolve } from 'node:path'

const args = process.argv.slice(2)
const baseFlag = args.indexOf('--base')
const baseRef = baseFlag === -1 ? 'origin/main' : args.splice(baseFlag, 2).at(1)
const allFlag = args.indexOf('--all')
const runAll = allFlag !== -1
if (runAll) args.splice(allFlag, 1)
const reportFlag = args.indexOf('--report-only')
const reportOnly = reportFlag !== -1
if (reportOnly) args.splice(reportFlag, 1)

const git = (...gitArgs) =>
  execFileSync('git', gitArgs, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  }).trim()

const base = git('merge-base', 'HEAD', baseRef)

try {
  git('cat-file', '-e', `${base}:.storybook/visual.setup.ts`)
} catch {
  console.log(
    `Skipping visual regression: ${base.slice(0, 7)} has no visual tests to compare against yet.`
  )
  process.exit(0)
}

const baseDir = resolve('node_modules/.cache/quantum-visual-base')
rmSync(baseDir, { recursive: true, force: true })
rmSync('visual-regression', { recursive: true, force: true })
mkdirSync(baseDir, { recursive: true })
const archive = execFileSync('git', ['archive', '--format=tar', base], {
  maxBuffer: 1024 * 1024 * 1024
})
execFileSync('tar', ['-x', '-C', baseDir], { input: archive })

const changedFiles = [
  git('diff', '--name-only', '--no-renames', base),
  git('ls-files', '--others', '--exclude-standard')
].join('\n')
mkdirSync('visual-regression', { recursive: true })
writeFileSync('visual-regression/changed-files.txt', changedFiles)

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const { version } = lock.packages['node_modules/playwright']

const image = `mcr.microsoft.com/playwright:v${version}-noble`

const inContainer = [
  'set -e',
  'npm ci --no-audit --no-fund',
  'if [ "$(node scripts/visual-affected.mjs select)" = none ]; then exit 0; fi',
  'STORY_FILES=$(node scripts/visual-affected.mjs files)',
  'export VISUAL_TEST=true',
  '(cd /base && npm ci --no-audit --no-fund && VISUAL_BASELINE=true npx vitest run --project visual --update=all --passWithNoTests $STORY_FILES)',
  'mkdir -p visual-regression/baseline',
  'if [ -d /base/visual-regression/baseline ]; then cp -R /base/visual-regression/baseline/. visual-regression/baseline/; fi',
  'echo "Comparing with $(ls visual-regression/baseline | wc -l) base screenshots"',
  'npx vitest run --project visual --update=none --passWithNoTests $STORY_FILES --reporter=default --reporter=json --outputFile.json=visual-regression/results.json "$@"'
].join('\n')

console.log(`Comparing against ${base.slice(0, 7)} (${baseRef})`)

const { status, error } = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--init',
    '--ipc=host',
    '-e',
    'QUANTUM_VISUAL_CONTAINER=1',
    '-e',
    `VISUAL_ALL=${runAll}`,
    '-v',
    `${process.cwd()}:/work`,
    '-v',
    '/work/node_modules',
    '-v',
    `${baseDir}:/base`,
    '-v',
    '/base/node_modules',
    '-v',
    'quantum-visual-npm-cache:/root/.npm',
    '-w',
    '/work',
    image,
    'sh',
    '-c',
    inContainer,
    'sh',
    ...args
  ],
  { stdio: 'inherit' }
)

if (error) throw error

const RESULTS = 'visual-regression/results.json'

if (!reportOnly || status === 0 || !existsSync(RESULTS)) {
  process.exit(status ?? 1)
}

const failed = JSON.parse(readFileSync(RESULTS, 'utf8')).testResults.flatMap(
  file => file.assertionResults.filter(test => test.status === 'failed')
)
const otherFailures = failed.filter(
  test =>
    !test.failureMessages.every(message => message.includes('Visual mismatch'))
)

if (failed.length === 0 || otherFailures.length > 0) {
  for (const test of otherFailures) console.error(`Failed: ${test.fullName}`)
  process.exit(status ?? 1)
}

const changed = failed.map(test =>
  [...test.ancestorTitles, test.title].join(' › ')
)
writeFileSync(
  'visual-regression/changed-stories.txt',
  `${changed.join('\n')}\n`
)
console.log(
  `${changed.length} stor${changed.length === 1 ? 'y has' : 'ies have'} visual changes to review:\n${changed.map(name => `  ${name}`).join('\n')}`
)
