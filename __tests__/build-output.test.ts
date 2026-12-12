import { describe, expect, it } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'
import pkg from '../package.json'
import { describeIfBuilt } from './helpers/built'

const dist = path.join(__dirname, '../dist')

const sourceMaps = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceMaps(full)
    return entry.name.endsWith('.js.map') ? [full] : []
  })

describe('package exports', () => {
  it.each(Object.entries(pkg.exports).filter(([key]) => !key.endsWith('.css')))(
    '%s has types for import and require',
    (_, target) => {
      expect(target).toEqual({
        import: { types: expect.any(String), default: expect.any(String) },
        require: { types: expect.any(String), default: expect.any(String) }
      })
    }
  )

  it('maps every subpath in typesVersions to its require types', () => {
    const expected = Object.fromEntries(
      Object.entries(pkg.exports).flatMap(([key, target]) =>
        key === '.' || typeof target === 'string'
          ? []
          : [[key.slice(2), [target.require.types.slice(2)]]]
      )
    )
    expect(pkg.typesVersions).toEqual({ '*': expected })
  })
})

describeIfBuilt(dist)('built package', () => {
  it.each(
    Object.entries(pkg.exports).flatMap(([key, target]) =>
      typeof target === 'string'
        ? [[key, target]]
        : [
            [key, target.import.types],
            [key, target.import.default],
            [key, target.require.types],
            [key, target.require.default]
          ]
    )
  )('%s ships %s', (_, file) => {
    expect(fs.existsSync(path.join(__dirname, '..', file))).toBe(true)
  })

  it('marks the ESM build with the package sideEffects', () => {
    const esm = JSON.parse(
      fs.readFileSync(path.join(dist, 'esm/package.json'), 'utf8')
    )
    expect(esm).toEqual({ type: 'module', sideEffects: pkg.sideEffects })
  })

  it('embeds the source in every source map', () => {
    const maps = sourceMaps(dist)
    expect(maps.length).toBeGreaterThan(0)
    for (const file of maps) {
      const map = JSON.parse(fs.readFileSync(file, 'utf8'))
      expect({ file, embedded: map.sourcesContent?.length }).toEqual({
        file,
        embedded: map.sources.length
      })
    }
  })

  it('minifies global.css', () => {
    const css = fs.readFileSync(path.join(dist, 'global.css'), 'utf8')
    expect(css.split('\n').length).toBeLessThan(10)
    expect(css).toContain('font-family:Quantum Inter')
    expect(css).toContain('url(./fonts/inter-latin-wght-normal.woff2)')
  })
})
