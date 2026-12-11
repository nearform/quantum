import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const typescriptPkg = require.resolve('@typescript/native/package.json')
const tsc = join(dirname(typescriptPkg), require(typescriptPkg).bin.tsc)
const postcss = require.resolve('postcss-cli/index.js')

const run = (bin, args, env = process.env) =>
  execFileSync(process.execPath, [bin, ...args], { stdio: 'inherit', env })

run(tsc, ['-p', 'tsconfig.build.json'])
run(tsc, ['-p', 'tsconfig.build.plugin-cjs.json'])
run(tsc, ['-p', 'tsconfig.build.esm.json'])
const { sideEffects } = JSON.parse(readFileSync('package.json', 'utf8'))
writeFileSync(
  'dist/esm/package.json',
  `${JSON.stringify({ type: 'module', sideEffects }, null, 2)}\n`
)
for (const css of ['global.css', 'preflight.css']) {
  run(postcss, [`src/${css}`, '-o', `dist/${css}`], {
    ...process.env,
    NODE_ENV: 'production'
  })
}

const fontFiles = require.resolve('@fontsource-variable/inter/package.json')
mkdirSync('dist/fonts', { recursive: true })
for (const [, file] of readFileSync('src/fonts.css', 'utf8').matchAll(
  /url\(\.\/fonts\/([^)]+)\)/g
)) {
  copyFileSync(
    join(dirname(fontFiles), 'files', file),
    join('dist/fonts', file)
  )
}
copyFileSync(join(dirname(fontFiles), 'LICENSE'), 'dist/fonts/LICENSE')
copyFileSync('src/fonts.css', 'dist/fonts.css')
