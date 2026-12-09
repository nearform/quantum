import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

import { themeTokensMarkdown, withThemeTokens } from '../scripts/theme-docs'
import { themeTokens } from '../src'
import colors from '../src/colors'
import { colors as palette } from '../src/colors/base'
import { schemeTokens } from '../src/colorScheme'
import { deprecatedColorTokens } from '../src/themeTokens'

const DOCS = path.join(__dirname, '../docs/theming.md')

if (process.env.QUANTUM_WRITE_THEME_CSS === '1') {
  fs.writeFileSync(DOCS, withThemeTokens(fs.readFileSync(DOCS, 'utf8')))
}

const contractColours = Object.values(themeTokens.color).flatMap(group =>
  group.tokens.map(token => token.variable.replace(/^--color-/, ''))
)

type Node = { [key: string]: string | Node }

const resolve = (node: Node, name: string): string | undefined => {
  if (name === '') {
    return typeof node.DEFAULT === 'string' ? node.DEFAULT : undefined
  }
  for (const [key, value] of Object.entries(node)) {
    if (key !== name && !name.startsWith(`${key}-`)) continue
    const rest = name.slice(key.length + 1)
    const found =
      typeof value === 'string'
        ? rest === ''
          ? value
          : undefined
        : resolve(value, rest)
    if (found !== undefined) return found
  }
  return undefined
}

const COLOUR_UTILITIES = [
  'border-x',
  'border-y',
  'border-t',
  'border-r',
  'border-b',
  'border-l',
  'border-s',
  'border-e',
  'ring-offset',
  'inset-ring',
  'bg',
  'text',
  'border',
  'ring',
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
  'to'
]

const RAW_RAMPS = [
  ...Object.keys(palette),
  'white',
  'black',
  'primary',
  'secondary'
]

const rawRamp = new RegExp(`^(?:${RAW_RAMPS.join('|')})(?:-\\d+)?$`)
const rawColourValue =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color-mix)\(/i
const colourVariable = /var\(--color-([\w-]+?)(?:[,)])/g

const splitVariants = (word: string) => {
  let depth = 0
  let last = -1
  for (let i = 0; i < word.length; i++) {
    if (word[i] === '[') depth++
    else if (word[i] === ']') depth--
    else if (word[i] === ':' && depth === 0) last = i
  }
  return {
    variants: word.slice(0, last + 1),
    utility: word.slice(last + 1)
  }
}

const isOutsideContract = (word: string) => {
  const { variants, utility } = splitVariants(word)
  if (variants.split(':').includes('forced-colors')) return false
  const bare = utility.replace(/^!|!$/g, '')
  const prefix = COLOUR_UTILITIES.find(name => bare.startsWith(`${name}-`))
  if (!prefix) return false
  const value = bare.slice(prefix.length + 1)
  if (value.startsWith('[')) {
    if (rawColourValue.test(value)) return true
    if (/^\[[a-z]+\]$/i.test(value)) return true
    return [...value.matchAll(colourVariable)].some(
      ([, name]) => !contractColours.includes(name)
    )
  }
  return rawRamp.test(value.replace(/\/[\w.[\]]+$/, ''))
}

const SCANNED = ['components', 'lib']
const SRC = path.join(__dirname, '../src')
const sourceFiles = SCANNED.flatMap(dir =>
  (fs.readdirSync(path.join(SRC, dir), { recursive: true }) as string[])
    .filter(file => /\.tsx?$/.test(file))
    .map(file => path.posix.join(dir, file.split(path.sep).join('/')))
)

const outsideContract = (file: string) =>
  [...fs.readFileSync(path.join(SRC, file), 'utf8').matchAll(/[^\s'"`{}]+/g)]
    .map(([word]) => word.replace(/[,;]$/, ''))
    .filter(isOutsideContract)

const PENDING: Record<string, string[]> = {
  'components/Button/index.tsx': ['text-white', 'text-grey-900', 'text-white'],
  'components/Card/index.tsx': [
    'border-brandGreen-100',
    'outline-brandGreen-100',
    'has-[[data-state=checked]]:border-brandGreen-100',
    'has-[[data-state=checked]]:outline-brandGreen-100',
    'hover:border-brandGreen-100'
  ],
  'components/Checkbox/index.tsx': [
    'data-[state=checked]:text-white',
    'data-[state=indeterminate]:text-white'
  ],
  'components/Meter/index.tsx': [
    'bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,rgba(255,255,255,0.4)_2px,rgba(255,255,255,0.4)_4px)]'
  ],
  'components/Popover/index.tsx': ['bg-grey-200'],
  'components/ProgressBar/index.tsx': ['bg-grey-500'],
  'components/Radio/RadioGroupItem.tsx': ['text-white'],
  'components/Select/index.tsx': ['bg-grey-200'],
  'components/Slider/index.tsx': ['bg-grey-500'],
  'components/Switch/index.tsx': [
    'disabled:bg-grey-200',
    'data-[disabled]:bg-grey-300'
  ]
}

describe('the theme contract', () => {
  it('lists every colour that switches with the theme, less the deprecated ones', () => {
    expect([...contractColours].sort()).toEqual(
      schemeTokens
        .map(({ name }) => name)
        .filter(name => !deprecatedColorTokens.includes(name))
        .sort()
    )
  })

  it('groups colours the same way as the colors export', () => {
    for (const [family, group] of Object.entries(themeTokens.color)) {
      expect(colors).toHaveProperty(family)
      for (const { variable, light } of group.tokens) {
        const name = variable.replace(/^--color-/, '')
        expect(name === family || name.startsWith(`${family}-`)).toBe(true)
        expect(`${name}: ${resolve(colors as unknown as Node, name)}`).toBe(
          `${name}: ${light}`
        )
      }
    }
  })

  it('gives every group a one-line purpose', () => {
    const groups = [
      ...Object.values(themeTokens.color),
      themeTokens.focusRing,
      themeTokens.font,
      themeTokens.shadow
    ]
    for (const { purpose, tokens } of groups) {
      expect(purpose).toMatch(/^[A-Z].*\.$/)
      expect(purpose).not.toContain('\n')
      expect(tokens.length).toBeGreaterThan(0)
    }
  })

  it('is published in docs/theming.md', () => {
    const docs = fs.readFileSync(DOCS, 'utf8')
    expect(docs).toContain(themeTokensMarkdown())
  })
})

describe('colours outside the theme contract', () => {
  it('finds the files to check', () => {
    expect(sourceFiles.length).toBeGreaterThan(50)
    expect(sourceFiles).toContain('components/Button/index.tsx')
  })

  it.each(sourceFiles)('%s uses only contract colours', file => {
    expect(outsideContract(file)).toEqual(PENDING[file] ?? [])
  })

  it.each(Object.keys(PENDING))(
    'lists %s as pending only while the file exists',
    file => {
      expect(sourceFiles).toContain(file)
    }
  )

  it.each([
    ['bg-grey-200', true],
    ['hover:text-white', true],
    ['text-black', true],
    ['bg-primary', true],
    ['border-brandGreen-100/50', true],
    ['has-[[data-state=checked]]:outline-brandGreen-100', true],
    ['bg-[#123456]', true],
    ['text-[rgb(0,0,0)]', true],
    ['bg-[var(--color-grey-100)]', true],
    ['fill-[red]', true],
    ['!bg-white', true],
    ['bg-accent', false],
    ['text-foreground-muted', false],
    ['bg-[var(--color-accent)]', false],
    ['border-[2px]', false],
    ['text-xs', false],
    ['shadow-red', false],
    ['shadow-focus-error', false],
    ['forced-colors:bg-[CanvasText]', false],
    ['forced-colors:border-[CanvasText]', false],
    ['bg-button-primary-hover', false],
    ['bg-transparent', false],
    ['text-current', false]
  ])('flags %s: %p', (word, flagged) => {
    expect(isOutsideContract(word)).toBe(flagged)
  })
})
