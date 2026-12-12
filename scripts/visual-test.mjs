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

const VITEST_LIMIT = 'timeout 1200'

const STORY_FILES = 'visual-regression/story-files.txt'

const recordBase = [
  'set -e',
  'npm ci --no-audit --no-fund',
  'if [ "$(node scripts/visual-affected.mjs select)" = none ]; then exit 0; fi',
  `node scripts/visual-affected.mjs files > ${STORY_FILES}`,
  `cd /base && npm ci --no-audit --no-fund`,
  `VISUAL_BASELINE=true ${VITEST_LIMIT} npx vitest run --project visual --update=all --passWithNoTests $(cat /work/${STORY_FILES})`,
  'mkdir -p /work/visual-regression/baseline',
  'if [ -d visual-regression/baseline ]; then cp -R visual-regression/baseline/. /work/visual-regression/baseline/; fi'
].join('\n')

const compareBranch = [
  'set -e',
  'npm ci --no-audit --no-fund',
  'echo "Comparing with $(ls visual-regression/baseline | wc -l) base screenshots"',
  `${VITEST_LIMIT} npx vitest run --project visual --update=none --passWithNoTests $(cat ${STORY_FILES}) --reporter=default --reporter=json --reporter=./scripts/visual-run-end-reporter.mjs --outputFile.json=visual-regression/results.json "$@"`
].join('\n')

const runInContainer = (script, scriptArgs = []) => {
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
      'VISUAL_TEST=true',
      '-e',
      'STORYBOOK_DISABLE_TELEMETRY=1',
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
      script,
      'sh',
      ...scriptArgs
    ],
    { stdio: 'inherit' }
  )
  if (error) throw error
  return status ?? 1
}

console.log(`Comparing against ${base.slice(0, 7)} (${baseRef})`)

const baseStatus = runInContainer(recordBase)
if (baseStatus !== 0) process.exit(baseStatus)

const { mode } = JSON.parse(
  readFileSync('visual-regression/selection.json', 'utf8')
)
if (mode === 'none') process.exit(0)

const status = runInContainer(compareBranch, args)

const RESULTS = 'visual-regression/results.json'

const RUN_END = 'visual-regression/run-end.json'

if (!reportOnly || status === 0 || !existsSync(RESULTS)) {
  process.exit(status ?? 1)
}

const storyFile = path => path.replace(/^.*?\/stories\//, '')

const { testResults } = JSON.parse(readFileSync(RESULTS, 'utf8'))

const failed = testResults.flatMap(file =>
  file.assertionResults
    .filter(test => test.status === 'failed')
    .map(test => ({
      ...test,
      label: [storyFile(file.name), ...test.ancestorTitles, test.title].join(
        ' › '
      )
    }))
)
const fileErrors = testResults
  .filter(
    file =>
      file.status === 'failed' &&
      (file.message ||
        !file.assertionResults.some(test => test.status === 'failed'))
  )
  .map(
    file =>
      `${storyFile(file.name)}: ${file.message?.split('\n')[0] || 'failed to run'}`
  )
const runErrors = (() => {
  if (!existsSync(RUN_END)) return ['Vitest did not finish the run']
  const { reason, unhandledErrors } = JSON.parse(readFileSync(RUN_END, 'utf8'))
  return [
    ...(reason === 'interrupted' ? ['the run was interrupted'] : []),
    ...unhandledErrors.map(message => `unhandled error: ${message}`)
  ]
})()
const otherFailures = failed
  .filter(
    test =>
      !test.failureMessages.every(message =>
        message.includes('Visual mismatch')
      )
  )
  .map(test => test.label)

const nonVisual = [...runErrors, ...fileErrors, ...otherFailures]

if (failed.length === 0 || nonVisual.length > 0) {
  for (const failure of nonVisual) console.error(`Failed: ${failure}`)
  process.exit(status ?? 1)
}

const changed = failed.map(test => test.label)
writeFileSync(
  'visual-regression/changed-stories.txt',
  `${changed.join('\n')}\n`
)
console.log(
  `${changed.length} stor${changed.length === 1 ? 'y has' : 'ies have'} visual changes to review:\n${changed.map(name => `  ${name}`).join('\n')}`
)
