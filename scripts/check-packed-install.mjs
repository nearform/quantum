import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const SINGLE_COPY = ['@radix-ui/react-direction']

const root = path.resolve(import.meta.dirname, '..')
const windows = process.platform === 'win32'
const npm = windows ? 'npm.cmd' : 'npm'
const run = (args, cwd) =>
  execFileSync(npm, windows ? args.map(arg => `"${arg}"`) : args, {
    cwd,
    encoding: 'utf8',
    shell: windows,
    stdio: ['ignore', 'pipe', 'inherit']
  })

if (!fs.existsSync(path.join(root, 'dist'))) {
  console.error('dist/ is missing. Run npm run build first.')
  process.exit(1)
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'quantum-packed-'))
try {
  const [{ filename }] = JSON.parse(
    run(
      ['pack', '--ignore-scripts', '--json', '--pack-destination', work],
      root
    )
  )
  const app = path.join(work, 'app')
  fs.mkdirSync(app)
  fs.writeFileSync(
    path.join(app, 'package.json'),
    JSON.stringify({ name: 'packed-install-check', private: true })
  )
  run(
    [
      'install',
      '--no-audit',
      '--no-fund',
      '--ignore-scripts',
      path.join(work, filename),
      'react',
      'react-dom'
    ],
    app
  )

  const problems = []
  for (const name of SINGLE_COPY) {
    const copies = JSON.parse(run(['query', `[name='${name}']`], app))
    const listed = copies.map(copy => `${copy.location}@${copy.version}`)
    console.log(`${name}: ${listed.join(', ') || 'not installed'}`)
    if (copies.length !== 1) {
      problems.push(
        `${name} resolves to ${copies.length} copies in a fresh install (${listed.join(', ')}). ` +
          `Quantum and the Radix primitives must share one copy, or they read different React contexts. ` +
          `Check the range in package.json lets npm dedupe it with the version the primitives depend on.`
      )
    }
  }

  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true })
}
