import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

import colors from '../src/colors'
import { colors as palette } from '../src/colors/base'
import theme from '../src/theme'

type Node = { [key: string]: string | Node }

const tokenNames = (node: Node, prefix: string[] = []): string[] =>
  Object.entries(node).flatMap(([key, value]) => {
    if (key === 'dark' && typeof value === 'string') return []
    const next = key === 'DEFAULT' ? prefix : [...prefix, key]
    return typeof value === 'string'
      ? [next.join('-')]
      : tokenNames(value, next)
  })

const PALETTE_RAMPS = [
  ...Object.keys(palette),
  'primary',
  'secondary',
  'white',
  'black',
  'transparent',
  'current'
]

const COLOUR_TOKENS = tokenNames(colors as unknown as Node).filter(
  name =>
    !PALETTE_RAMPS.some(ramp => name === ramp || name.startsWith(`${ramp}-`))
)
const SHADOW_SCALE = ['DEFAULT', 'sm', 'md', 'lg', 'xl', '2xl', 'none']
const SHADOW_TOKENS = Object.keys(theme.boxShadow).filter(
  name => !SHADOW_SCALE.includes(name)
)

const DEPRECATED_COLOURS = [
  'accent-hover',
  'accent-focus',
  'feedback-danger',
  'button-primary-selected',
  'button-secondary-border-focus',
  'button-secondary-border-selected',
  'button-tertiary-selected',
  'button-success-selected',
  'button-warning-selected',
  'button-danger-focus',
  'button-danger-selected'
]
const DEPRECATED_SHADOWS = ['blue', 'brandGreen10']

const KEPT_COLOURS: string[] = []
const KEPT_SHADOWS: string[] = []

const COLOUR_UTILITIES = [
  'bg',
  'text',
  'border',
  'border-x',
  'border-y',
  'border-t',
  'border-r',
  'border-b',
  'border-l',
  'border-s',
  'border-e',
  'ring',
  'ring-offset',
  'inset-ring',
  'outline',
  'fill',
  'stroke',
  'divide',
  'decoration',
  'accent',
  'caret',
  'placeholder',
  'from',
  'via',
  'to',
  'shadow'
]

const SRC = path.join(__dirname, '../src')
const GENERATED = new Set(['quantum.css'])
const sources = (fs.readdirSync(SRC, { recursive: true }) as string[])
  .filter(file => /\.(tsx?|css)$/.test(file) && !GENERATED.has(file))
  .map(file => fs.readFileSync(path.join(SRC, file), 'utf8'))
  .join('\n')

const candidates = new Set(
  [...sources.matchAll(/[!\w:./[\]-]+/g)].map(([word]) =>
    word
      .replace(/^.*:/, '')
      .replace(/^!|!$/g, '')
      .replace(/\/[\w.[\]]+$/, '')
  )
)

const usedAsUtility = (name: string, utilities: string[]) =>
  utilities.some(utility => candidates.has(`${utility}-${name}`))

const colourUsed = (name: string) =>
  usedAsUtility(name, COLOUR_UTILITIES) ||
  new RegExp(`--color-${name}(?![\\w-])`).test(sources)

const shadowUsed = (name: string) =>
  usedAsUtility(name, ['shadow']) ||
  new RegExp(`--shadow-${name}(?![\\w-])`).test(sources)

describe('unused theme tokens', () => {
  it('reads the tokens to check from the theme', () => {
    expect(COLOUR_TOKENS).toEqual(
      expect.arrayContaining(['foreground-muted', 'button-primary-hover'])
    )
    expect(COLOUR_TOKENS).not.toContain('grey-500')
    expect(COLOUR_TOKENS).not.toContain('foreground-muted-dark')
    expect(SHADOW_TOKENS).toContain('brandGreen')
    expect(SHADOW_TOKENS).not.toContain('md')
  })

  it('recognises a token used through a variant or opacity modifier', () => {
    expect(colourUsed('button-primary-hover')).toBe(true)
    expect(colourUsed('feedback-success-ring')).toBe(true)
    expect(shadowUsed('raised')).toBe(true)
  })

  it('has no colour token that nothing in src/ uses', () => {
    const unused = COLOUR_TOKENS.filter(
      name =>
        !colourUsed(name) &&
        !KEPT_COLOURS.includes(name) &&
        !DEPRECATED_COLOURS.includes(name)
    )
    expect(unused).toEqual([])
  })

  it('has no shadow token that nothing in src/ uses', () => {
    const unused = SHADOW_TOKENS.filter(
      name =>
        !shadowUsed(name) &&
        !KEPT_SHADOWS.includes(name) &&
        !DEPRECATED_SHADOWS.includes(name)
    )
    expect(unused).toEqual([])
  })

  it.each([...DEPRECATED_COLOURS, ...KEPT_COLOURS])(
    'lists colour %s only while it exists and is unused',
    name => {
      expect(COLOUR_TOKENS).toContain(name)
      expect(colourUsed(name)).toBe(false)
    }
  )

  it.each([...DEPRECATED_SHADOWS, ...KEPT_SHADOWS])(
    'lists shadow %s only while it exists and is unused',
    name => {
      expect(SHADOW_TOKENS).toContain(name)
      expect(shadowUsed(name)).toBe(false)
    }
  )
})
