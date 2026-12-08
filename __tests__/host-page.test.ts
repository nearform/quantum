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

const CLASS_SELECTOR = /\.[A-Za-z_\\-]/

const selectorsWithoutAClass = (css: string) => {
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
        ...rule.selectors.filter(selector => !CLASS_SELECTOR.test(selector))
      )
    }
  })
  return selectors
}

describeIfBuilt(path.join(dist, 'global.css'))('global.css', () => {
  it('styles no element that has not opted in with a class', () => {
    expect(selectorsWithoutAClass(read('global.css'))).toEqual([])
  })
})

describe('the Tailwind plugin', () => {
  it('styles no element that has not opted in with a class', async () => {
    const compiler = await compile('@plugin "quantum";\n@tailwind base;', {
      base: repoRoot,
      loadModule: async () => ({
        path: path.join(repoRoot, 'src/tailwind-plugin.ts'),
        base: repoRoot,
        module: qPlugin
      })
    })

    expect(selectorsWithoutAClass(compiler.build([]))).toEqual([])
  })
})

describeIfBuilt(path.join(dist, 'preflight.css'))('preflight.css', () => {
  it('resets the whole page', () => {
    expect(selectorsWithoutAClass(read('preflight.css'))).toEqual(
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
