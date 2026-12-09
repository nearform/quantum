import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as React from 'react'
import { compile } from 'tailwindcss'
import { schemeTokens } from '../src/colorScheme'
import colors from '../src/colors'
import { StepsIndicator } from '../src/components/StepsIndicator'
import { fieldControlStates } from '../src/lib/fieldStates'
import { DARK_THEME, LIGHT_THEME } from '../src/tailwind-base'
import qPlugin from '../src/tailwind-plugin'
import { classesOf } from './helpers/markup'

const repoRoot = path.join(__dirname, '..')
const GENERATED = fs.readFileSync(
  path.join(repoRoot, 'src/quantum.css'),
  'utf8'
)

const blockOf = (css: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const start = css.search(new RegExp(`(^|\\n)\\s*${escaped} \\{`))
  if (start === -1) throw new Error(`no ${selector} block`)
  const open = css.indexOf('{', start)
  return css.slice(open + 1, css.indexOf('}', open))
}

const declarations = (block: string) =>
  Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim()
    ])
  )

const SEMANTIC = [
  'foreground',
  'background',
  'accent',
  'border',
  'feedback',
  'button',
  'disabled',
  'focus-ring',
  'card',
  'calendar',
  'checkbox',
  'control',
  'meter',
  'progress',
  'scrollbar',
  'separator',
  'slider',
  'steps',
  'stepper',
  'tabs',
  'track'
]

describe('semantic colour tokens switch under .dark', () => {
  const dark = declarations(blockOf(GENERATED, DARK_THEME))
  const light = declarations(blockOf(GENERATED, LIGHT_THEME))

  it('finds every semantic token that has a dark half', () => {
    expect(schemeTokens.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        'foreground',
        'background-surface',
        'accent-alt',
        'border-hover',
        'feedback-error',
        'button-primary-disabled',
        'button-secondary-border-hover',
        'button-danger-disabled'
      ])
    )
  })

  it.each(schemeTokens)(
    'redeclares --color-$name under .dark, reading the -dark alias first',
    ({ name, dark: value }) => {
      expect(dark[`--color-${name}`]).toBe(
        `var(--color-${name}-dark, ${value})`
      )
    }
  )

  it.each(schemeTokens)(
    'restores --color-$name to its light value under .light',
    ({ name, light: value }) => {
      expect(light[`--color-${name}`]).toBe(value)
    }
  )

  it.each(schemeTokens)(
    'gives --color-$name the same light value on :root and under .light',
    ({ name }) => {
      const root = declarations(blockOf(GENERATED, '@theme'))
      expect(light[`--color-${name}`]).toBe(root[`--color-${name}`])
    }
  )

  it('keeps the -dark tokens as aliases for this release', () => {
    for (const { name, dark: value } of schemeTokens) {
      expect(GENERATED).toContain(`--color-${name}-dark: ${value};`)
    }
  })

  it('leaves the raw palettes and anything without a dark half fixed', () => {
    const switched = Object.keys(dark).filter(name =>
      name.startsWith('--color-')
    )

    expect(
      switched.filter(
        name => !SEMANTIC.some(family => name.startsWith(`--color-${family}`))
      )
    ).toEqual([])
    expect(switched).not.toContain('--color-button-success')
    expect(dark['--color-grey-900']).toBeUndefined()
  })

  it('flips the focus ring edge with the rest of the scheme', () => {
    expect(light['--color-focus-ring-edge']).toBe('#000e38')
    expect(dark['--color-focus-ring-edge']).toBe(
      'var(--color-focus-ring-edge-dark, #fff)'
    )
  })

  it('drops the old --quantum-focus-ring variable', () => {
    expect(GENERATED).not.toContain('--quantum-focus-ring')
  })

  it('selects each theme by data-theme as well as the class', () => {
    expect(DARK_THEME).toBe('[data-theme="dark"], .dark')
    expect(LIGHT_THEME).toBe('[data-theme="light"], .light')
  })

  it('sets color-scheme on .dark and .light but leaves :root alone', () => {
    expect(
      [blockOf(GENERATED, DARK_THEME), blockOf(GENERATED, LIGHT_THEME)].map(
        block => block.match(/color-scheme:\s*(\w+)/)?.[1]
      )
    ).toEqual(['dark', 'light'])
    expect(GENERATED).not.toMatch(/:root[^{]*\{[^}]*color-scheme/)
  })
})

describe('the Tailwind plugin route', () => {
  const build = async (candidates: string[]) => {
    const compiler = await compile(
      '@plugin "quantum";\n@tailwind base;\n@tailwind utilities;',
      {
        base: repoRoot,
        loadModule: async () => ({
          path: path.join(repoRoot, 'src/tailwind-plugin.ts'),
          base: repoRoot,
          module: qPlugin
        })
      }
    )
    return compiler.build(candidates)
  }

  it('reads switching tokens through var() so .dark reaches them', async () => {
    const css = await build(['bg-accent', 'text-foreground-muted'])

    expect(css).toContain(
      `background-color: var(--color-accent, ${colors.accent.DEFAULT})`
    )
    expect(css).toContain(
      `color: var(--color-foreground-muted, ${colors.foreground.muted.DEFAULT})`
    )
  })

  it.each([
    ['bg-background/80', 'background', 'background-color', 80],
    ['hover:bg-foreground/10', 'foreground', 'background-color', 10]
  ])(
    'keeps the opacity modifier on %s',
    async (candidate, token, property, percent) => {
      const css = await build([candidate])
      const light = (
        colors[token as 'background' | 'foreground'] as {
          DEFAULT: string
        }
      ).DEFAULT

      expect(css).toContain(
        `${property}: color-mix(in oklab, var(--color-${token}, ${light}) ${percent}%, transparent)`
      )
    }
  )

  it('adds the .dark and .light blocks to the base layer', async () => {
    const css = await build([])

    expect(css).toContain(
      `--color-accent: var(--color-accent-dark, ${colors.accent.dark})`
    )
    expect(css).toContain(`--color-accent: ${colors.accent.DEFAULT}`)
    expect(blockOf(css, DARK_THEME)).toContain('color-scheme: dark')
    expect(blockOf(css, LIGHT_THEME)).toContain('color-scheme: light')
  })

  it('keeps the -dark aliases and the raw palettes as plain values', async () => {
    const css = await build(['bg-accent-dark', 'bg-brandGreen-100'])

    expect(css).toContain(`background-color: ${colors.accent.dark}`)
    expect(css).toContain(`background-color: ${colors.brandGreen['100']}`)
  })
})

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.(tsx?|mdx)$/.test(entry.name) ? [full] : []
  })

describe('components and stories', () => {
  const ALIAS = new RegExp(
    `(?:^|[\\s'"\`:])(?:[a-z]+-)?(?:${schemeTokens
      .map(({ name }) => name)
      .sort((a, b) => b.length - a.length)
      .join('|')})-dark\\b`
  )

  it('write the switching token, not its -dark alias', () => {
    const offenders = ['src/components', 'src/lib', 'stories', '.storybook']
      .flatMap(dir => sourceFiles(path.join(repoRoot, dir)))
      .flatMap(file =>
        fs
          .readFileSync(file, 'utf8')
          .split('\n')
          .map((line, i) => [`${path.relative(repoRoot, file)}:${i + 1}`, line])
      )
      .filter(([, line]) => /(?:bg|text|border|ring|fill)-/.test(line))
      .filter(([, line]) => ALIAS.test(line))
      .map(([where]) => where)

    expect(offenders).toEqual([])
  })
})

describe('what dark mode painted with a light token before tokens switched', () => {
  it('keeps the dark feedback edge on a hovered error or success field', () => {
    expect(fieldControlStates.error).toContain(
      'hover:border-feedback-error-strong'
    )
    expect(fieldControlStates.success).toContain(
      'hover:border-feedback-success-strong'
    )
    expect(colors.feedback.error.strong.dark).toBe(colors.feedback.error.dark)
    expect(colors.feedback.success.strong.dark).toBe(
      colors.feedback.success.dark
    )
  })

  it('colours each StepsIndicator dot itself rather than through the group', () => {
    const dots = classesOf(
      React.createElement(StepsIndicator, { length: 3 }),
      'svg'
    )

    expect(dots).toEqual(
      expect.arrayContaining([
        'text-accent-alt',
        'data-[selected=true]:text-steps-selected'
      ])
    )
  })

  it('keeps navy text on the pale current page in dark mode', () => {
    expect(colors.primary['100']).toBe(colors.accent.DEFAULT)
  })
})
