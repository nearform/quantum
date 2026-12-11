import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const SINGLE_COPY = ['@radix-ui/react-direction']
const CONSUMER_TOOLS = [
  'typescript@5.9.3',
  '@types/react@19',
  '@types/react-dom@19',
  'esbuild@0.28.2',
  'tailwindcss@4'
]
const PACKAGE = '@nearform/quantum'
const SUBPATHS = ['', '/icons', '/theme-init', '/tailwind-plugin']
const TREE_SHAKEN = [
  ['', 'Button'],
  ['/icons', 'BsSearch']
]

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
      'react-dom',
      ...CONSUMER_TOOLS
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

  problems.push(
    ...checkTypes(app),
    ...checkRuntime(app),
    ...checkTreeShaking(app)
  )

  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true })
}

function consumerSource() {
  return SUBPATHS.map(
    (subpath, i) => `import * as entry${i} from '${PACKAGE}${subpath}'`
  )
    .concat(
      `export const entries = [${SUBPATHS.map((_, i) => `entry${i}`).join(', ')}]`
    )
    .join('\n')
}

function checkTypes(app) {
  const problems = []
  const tsc = path.join(app, 'node_modules/typescript/bin/tsc')
  const setups = [
    ['node10', 'commonjs', 'node10', 'consumer.ts'],
    ['node16 require', 'node16', 'node16', 'consumer.cts'],
    ['node16 import', 'node16', 'node16', 'consumer.mts'],
    ['bundler', 'esnext', 'bundler', 'consumer.ts']
  ]
  for (const [label, module, moduleResolution, file] of setups) {
    const dir = path.join(app, `types-${label.replace(' ', '-')}`)
    fs.mkdirSync(dir)
    fs.writeFileSync(path.join(dir, file), consumerSource())
    fs.writeFileSync(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          module,
          moduleResolution,
          target: 'es2022',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: []
        },
        files: [file]
      })
    )
    try {
      execFileSync(process.execPath, [tsc, '-p', dir], {
        cwd: dir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      })
      console.log(`types (${label}): ok`)
    } catch (error) {
      problems.push(
        `TypeScript 5 can't resolve the package under moduleResolution ${label}:\n${error.stdout}`
      )
    }
  }
  return problems
}

function checkRuntime(app) {
  const problems = []
  const script = `
    import { createRequire } from 'node:module'
    import path from 'node:path'
    const require = createRequire(path.join(process.cwd(), 'index.js'))
    const subpaths = ${JSON.stringify(SUBPATHS)}
    const result = {}
    for (const subpath of subpaths) {
      const name = '${PACKAGE}' + subpath
      const required = require.resolve(name)
      const imported = new URL(import.meta.resolve(name)).pathname
      require(name)
      await import(name)
      result[subpath || '.'] = { required, imported }
    }
    console.log(JSON.stringify(result))
  `
  const resolved = JSON.parse(
    execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: app,
      encoding: 'utf8'
    })
  )
  for (const [subpath, { required, imported }] of Object.entries(resolved)) {
    const cjs = required.split(path.sep).join('/')
    const esm = decodeURIComponent(imported)
    const isEsm = file => file.includes('/dist/esm/')
    console.log(`runtime ${subpath}: require ok, import ok`)
    if (isEsm(cjs)) {
      problems.push(`require('${PACKAGE}${subpath}') loads ESM: ${cjs}`)
    }
    if (!isEsm(esm)) {
      problems.push(`import '${PACKAGE}${subpath}' loads CommonJS: ${esm}`)
    }
  }
  return problems
}

function checkTreeShaking(app) {
  const problems = []
  const esbuild = path.join(app, 'node_modules/esbuild/bin/esbuild')
  const outfile = path.join(app, 'bundle.js')
  const bundleSize = source => {
    execFileSync(
      process.execPath,
      [
        esbuild,
        `--outfile=${outfile}`,
        '--bundle',
        '--minify',
        '--format=esm',
        '--platform=browser',
        '--external:react',
        '--external:react-dom',
        '--external:react/jsx-runtime',
        '--log-level=error'
      ],
      { cwd: app, input: source }
    )
    return fs.statSync(outfile).size
  }
  for (const [subpath, name] of TREE_SHAKEN) {
    const entry = `${PACKAGE}${subpath}`
    const one = bundleSize(`export { ${name} } from '${entry}'`)
    const all = bundleSize(`export * from '${entry}'`)
    const share = one / all
    console.log(
      `tree-shaking ${entry}: { ${name} } is ${one} of ${all} bytes (${(share * 100).toFixed(1)}%)`
    )
    if (share > 0.25) {
      problems.push(
        `Importing { ${name} } from ${entry} bundles ${(share * 100).toFixed(1)}% of the whole entry, so it isn't tree-shaking. Check sideEffects and the ESM build.`
      )
    }
  }
  return problems
}
