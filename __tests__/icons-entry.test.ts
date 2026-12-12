import { describe, expect, it } from '@jest/globals'
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

import * as entryPoint from '../src/index'
import * as iconsEntry from '../src/icons'
import { describeIfBuilt } from './helpers/built'

const repoRoot = path.join(__dirname, '..')
const isIconName = (name: string) =>
  /^Bs[A-Z0-9]/.test(name) || name.endsWith('Icon')

describe('icon exports', () => {
  it('keeps icons out of the main entry', () => {
    expect(Object.keys(entryPoint).filter(isIconName)).toEqual([])
  })

  it('exports the Bootstrap and brand icons from the icons entry', () => {
    expect(iconsEntry).toEqual(
      expect.objectContaining({
        BsSearch: expect.any(Function),
        BsCheckCircleFill: expect.any(Function),
        OpenSourceIcon: expect.any(Function)
      })
    )
  })

  it('exports nothing but icons from the icons entry', () => {
    expect(Object.keys(iconsEntry).filter(name => !isIconName(name))).toEqual(
      []
    )
  })
})

const distEntry = path.join(repoRoot, 'dist/icons.js')

describeIfBuilt(distEntry)(
  'the published @nearform/quantum/icons entry',
  () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')
    )
    const exported = pkg.exports['./icons']

    it.each([
      ['import', exported.import],
      ['require', exported.require]
    ])('ships the %s entry and its types', (_how, target) => {
      expect(fs.existsSync(path.join(repoRoot, target.default))).toBe(true)
      expect(fs.existsSync(path.join(repoRoot, target.types))).toBe(true)
    })

    it('loads the same icons through ESM and CJS', () => {
      const result = JSON.parse(
        execFileSync(
          process.execPath,
          [
            '--input-type=module',
            '-e',
            `
          import { createRequire } from 'node:module'
          const require = createRequire(${JSON.stringify(distEntry)})
          const cjs = require(${JSON.stringify(distEntry)})
          const esm = await import(${JSON.stringify(
            path.join(repoRoot, exported.import.default)
          )})
          process.stdout.write(JSON.stringify({
            same: Object.keys(cjs).sort().join() === Object.keys(esm).sort().join(),
            brand: typeof esm.OpenSourceIcon,
            count: Object.keys(esm).length
          }))
        `
          ],
          { cwd: repoRoot, encoding: 'utf8' }
        )
      )
      expect(result).toEqual({
        same: true,
        brand: 'function',
        count: Object.keys(iconsEntry).length
      })
    })
  }
)
