import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { Button } from '../src/components/Button'
import { ButtonGroup } from '../src/components/ButtonGroup'
import palette from '../src/colors'
import { button } from '../src/colors/button'
import { colors } from '../src/colors/base'
import { switchesInDark } from './helpers/colorScheme'
import { classesOf } from './helpers/markup'

const groupClasses = (variant?: 'primary' | 'secondary') =>
  classesOf(<ButtonGroup variant={variant}>{null}</ButtonGroup>)

const buttonClasses = (variant: 'primary' | 'secondary') =>
  classesOf(<Button variant={variant}>One</Button>)

const hexOf = (suffix: string, mode: 'light' | 'dark'): string | undefined => {
  let node: unknown = palette
  for (const segment of suffix.split('-')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[segment]
  }
  if (typeof node === 'object' && node !== null) {
    const pair = node as Record<string, unknown>
    node = mode === 'dark' && 'dark' in pair ? pair.dark : pair.DEFAULT
  }
  return typeof node === 'string' ? node.toLowerCase() : undefined
}

const memberColours = (classNames: string[], property: 'bg' | 'text') =>
  parse(
    classNames,
    new RegExp(`^(dark:)?\\[&>\\*(:([a-z-]+))?\\]:${property}-(.+)$`)
  )

const buttonColours = (classNames: string[], property: 'bg' | 'text') =>
  parse(classNames, new RegExp(`^(dark:)?(([a-z-]+):)?${property}-(.+)$`))

const parse = (classNames: string[], pattern: RegExp) =>
  classNames.flatMap(name => {
    const match = name.match(pattern)
    if (!match) return []
    const mode = match[1] ? 'dark' : 'light'
    const hex = hexOf(match[4], mode)
    return hex
      ? [{ mode, state: match[3] ?? '', hex, switches: switchesInDark(name) }]
      : []
  })

const primary = groupClasses('primary')
const secondary = groupClasses('secondary')

describe.each([
  ['primary', primary] as const,
  ['secondary', secondary] as const
])('the %s ButtonGroup and the Button it holds', (variant, group) => {
  const member = buttonClasses(variant)

  it.each(['bg', 'text'] as const)(
    'reaches for the same %s token as the Button in every shared state',
    property => {
      const fromButton = buttonColours(member, property)
      const disagreements = memberColours(group, property).filter(painted =>
        fromButton.some(
          own =>
            own.mode === painted.mode &&
            own.state === painted.state &&
            own.hex !== painted.hex
        )
      )

      expect(disagreements).toEqual([])
    }
  )

  it('takes its dark surfaces from tokens that switch with the theme', () => {
    const fixedTokensInDarkMode = group
      .filter(name => /^dark:\[&>\*[^\]]*\]:bg-button-/.test(name))
      .filter(name => !switchesInDark(name))

    expect(fixedTokensInDarkMode).toEqual([])
  })

  it('pairs every member surface it paints in light mode with a dark one', () => {
    const painted = memberColours(group, 'bg')
    const unpaired = painted
      .filter(({ mode, switches }) => mode === 'light' && !switches)
      .filter(
        light =>
          !painted.some(
            dark => dark.mode === 'dark' && dark.state === light.state
          )
      )
      .map(({ state }) => state || 'resting')

    expect(unpaired).toEqual([])
  })

  it('paints nothing on the group box itself', () => {
    expect(group.filter(name => /^(dark:)?bg-/.test(name))).toEqual([])
  })
})

describe('ButtonGroup focus', () => {
  it('keeps the primary fill on focus and leaves the ring to show it', () => {
    expect(primary).toContain('[&>*:focus]:bg-button-primary-focus')
    expect(button.primary.focus.DEFAULT).toBe(button.primary.DEFAULT)
    expect(button.primary.focus.dark).toBe(button.primary.dark)
  })

  it.each([
    ['primary', primary],
    ['secondary', secondary]
  ])('draws the ring on keyboard focus for %s', (_variant, group) => {
    expect(group).toContain('[&>*:focus-visible]:focus-ring')
    expect(group).not.toContain('[&>*:focus]:focus-ring')
  })

  it('draws the same ring in dark mode', () => {
    expect(
      secondary.filter(c => c.startsWith('dark:') && c.includes('shadow'))
    ).toEqual([])
  })

  it('gives that ring room to paint', () => {
    expect(primary).not.toContain('overflow-hidden')
    expect(primary).toContain('[&>*:focus]:z-10')
  })
})

describe('ButtonGroup in dark mode', () => {
  it('switches through tokens rather than dark: classes', () => {
    expect(
      [...primary, ...secondary].filter(name => name.startsWith('dark:'))
    ).toEqual([])
  })

  it('rests on brand green in both themes', () => {
    expect(primary).toContain('[&>*]:bg-button-primary')
    expect(button.primary.DEFAULT).toBe(colors.brandAlt['100'])
    expect(button.primary.dark).toBe(colors.brandAlt['100'])
  })

  it('keeps one text colour across surfaces that are all light', () => {
    expect(primary).toContain('[&>*]:text-button-primary-foreground')
    expect(
      primary.filter(name => /^\[&>\*:[a-z-]+\]:text-/.test(name))
    ).toEqual(['[&>*:disabled]:text-disabled-foreground'])
  })
})

const AA_TEXT = 4.5

const luminance = (hex: string) => {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map(c => c + c)
          .join('')
      : value

  const [r, g, b] = [0, 2, 4]
    .map(i => parseInt(full.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const ratioOf = (fg: string, bg: string) => {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100
}

describe('primary ButtonGroup text against its surfaces', () => {
  it.each([
    ['resting', button.primary.foreground.dark, button.primary.dark],
    ['hover', button.primary.foreground.dark, button.primary.hover.dark],
    [
      'light-mode resting',
      button.primary.foreground.DEFAULT,
      button.primary.DEFAULT
    ],
    [
      'light-mode hover',
      button.primary.foreground.DEFAULT,
      button.primary.hover.DEFAULT
    ]
  ])('clears AA on %s', (_state, text, surface) => {
    expect(ratioOf(text, surface)).toBeGreaterThanOrEqual(AA_TEXT)
  })

  it('records the ratios its dark surfaces were chosen for', () => {
    expect({
      resting: ratioOf(button.primary.foreground.dark, button.primary.dark),
      hover: ratioOf(button.primary.foreground.dark, button.primary.hover.dark)
    }).toEqual({ resting: 11.38, hover: 16.4 })
  })
})
