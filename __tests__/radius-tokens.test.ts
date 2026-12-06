import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import { cn } from '../src/lib/utils'
import theme from '../src/theme'

const COMPONENTS = path.join(__dirname, '../src/components')
const THEME = fs.readFileSync(
  path.join(__dirname, '../src/quantum.css'),
  'utf8'
)

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) && !/\.stories\.tsx?$/.test(entry.name)
      ? [full]
      : []
  })

const radiusClasses = sourceFiles(COMPONENTS).flatMap(file =>
  [
    ...fs
      .readFileSync(file, 'utf8')
      .matchAll(
        /(?<=^|[\s'"`:!])rounded(?:-(?:[trbl]|tl|tr|bl|br|s|e|ss|se|es|ee))?-([a-z0-9]+)(?=[\s'"`!]|$)/gm
      )
  ].map(match => ({ file: path.relative(COMPONENTS, file), size: match[1] }))
)

const roles = Object.keys(theme.extend.borderRadius)

describe('corner radius roles', () => {
  it('defines inset, control and surface', () => {
    expect(roles).toEqual(['inset', 'control', 'surface'])
  })

  it.each(roles)('rounded-%s resolves to a --radius token', role => {
    expect(THEME).toContain(`--radius-${role}:`)
  })

  it('finds the role radii used by components', () => {
    const used = new Set(radiusClasses.map(({ size }) => size))
    for (const role of roles) expect(used).toContain(role)
  })

  it('keeps components off the xl and larger radii', () => {
    const oversized = radiusClasses
      .filter(({ size }) => /^\d*xl$/.test(size))
      .map(({ file, size }) => `${file}: rounded-${size}`)
    expect(oversized).toEqual([])
  })

  it.each([
    ['rounded-surface rounded-none', 'rounded-none'],
    ['rounded-control rounded-full', 'rounded-full'],
    ['rounded-lg rounded-control', 'rounded-control'],
    ['rounded-l-control rounded-l-none', 'rounded-l-none'],
    ['rounded-tl-inset rounded-tl-lg', 'rounded-tl-lg']
  ])('cn lets a later radius override a role: %s', (input, expected) => {
    expect(cn(input)).toBe(expected)
  })
})
