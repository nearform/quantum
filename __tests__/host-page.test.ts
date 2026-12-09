import { describe, expect, it } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'
import { compile } from 'tailwindcss'
import pkg from '../package.json'
import qPlugin from '../src/tailwind-plugin'
import { describeIfBuilt } from './helpers/built'

const repoRoot = path.join(__dirname, '..')
const dist = path.join(repoRoot, 'dist')

const read = (file: string) => fs.readFileSync(path.join(dist, file), 'utf8')

const OPT_IN_SELECTOR = /\.[A-Za-z_\\-]|\[data-theme[=\]]/

const selectorsWithoutOptIn = (css: string) => {
  const root = postcss.parse(css)
  root.walkAtRules(/keyframes$/, keyframes => {
    keyframes.remove()
  })

  const selectors: string[] = []
  root.walkRules(rule => {
    const styles = rule.some(
      node => node.type === 'decl' && !node.prop.startsWith('--')
    )
    if (styles) {
      selectors.push(
        ...rule.selectors.filter(selector => !OPT_IN_SELECTOR.test(selector))
      )
    }
  })
  return selectors
}

describeIfBuilt(path.join(dist, 'global.css'))('global.css', () => {
  it('styles no element that has not opted in with a class or data-theme', () => {
    expect(selectorsWithoutOptIn(read('global.css'))).toEqual([])
  })
})

describe('the Tailwind plugin', () => {
  it('styles no element that has not opted in with a class or data-theme', async () => {
    const compiler = await compile('@plugin "quantum";\n@tailwind base;', {
      base: repoRoot,
      loadModule: async () => ({
        path: path.join(repoRoot, 'src/tailwind-plugin.ts'),
        base: repoRoot,
        module: qPlugin
      })
    })

    expect(selectorsWithoutOptIn(compiler.build([]))).toEqual([])
  })
})

describeIfBuilt(path.join(dist, 'preflight.css'))('preflight.css', () => {
  it('resets the whole page', () => {
    expect(selectorsWithoutOptIn(read('preflight.css'))).toEqual(
      expect.arrayContaining(['*', 'html', 'h1', 'ul'])
    )
  })

  it('sets the page in the Quantum font', () => {
    expect(read('preflight.css')).toContain('"Quantum Inter"')
  })

  it('is exported', () => {
    expect(pkg.exports['./preflight.css']).toBe('./dist/preflight.css')
  })
})
