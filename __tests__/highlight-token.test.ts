import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

import { highlightFollowers } from '../src/colorScheme'
import { highlight } from '../src/colors/highlight'
import { themeTokens } from '../src'
import { ANY_THEME, DARK_THEME, LIGHT_THEME } from '../src/tailwind-base'

const GENERATED = fs.readFileSync(
  path.join(__dirname, '../src/quantum.css'),
  'utf8'
)
const OCEAN = fs.readFileSync(
  path.join(__dirname, '../docs/themes/ocean.css'),
  'utf8'
)

const blockOf = (css: string, selector: string) => {
  const start = css.indexOf(`  ${selector} {`)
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

const FOLLOWERS = [
  '--color-card-selected',
  '--color-calendar-selected',
  '--color-calendar-range-edge',
  '--color-steps-selected'
]

const luminance = (hex: string) => {
  const channels = hex
    .replace('#', '')
    .match(/../g)!
    .map(pair => parseInt(pair, 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('the highlight token', () => {
  it('is followed by the selected Card, current step and selected Calendar days', () => {
    expect(
      highlightFollowers.map(({ name }) => `--color-${name}`).sort()
    ).toEqual([...FOLLOWERS].sort())
  })

  it('is not followed by the focus ring halo', () => {
    const halo = themeTokens.focusRing.tokens.find(
      token => token.variable === '--color-focus-ring-halo'
    )
    expect(halo).toBeDefined()
    expect(halo && 'follows' in halo).toBe(false)
  })

  it('marks each follower in the contract', () => {
    const followed = Object.values(themeTokens.color)
      .flatMap(group => group.tokens)
      .filter(token => token.follows === '--color-highlight')
      .map(token => token.variable)
    expect(followed.sort()).toEqual([...FOLLOWERS].sort())
  })

  it('has the followers redeclared on every data-theme element, so a nested or custom theme resolves its own highlight', () => {
    const any = declarations(blockOf(GENERATED, ANY_THEME))
    expect(any).toEqual(
      Object.fromEntries(
        FOLLOWERS.map(name => [name, 'var(--color-highlight)'])
      )
    )
    expect(GENERATED.indexOf(`  ${ANY_THEME} {`)).toBeLessThan(
      GENERATED.indexOf(`  ${DARK_THEME} {`)
    )
  })

  it.each([
    ['@theme', '@theme'],
    ['light', LIGHT_THEME],
    ['dark', DARK_THEME]
  ])('points each follower at the highlight in %s', (_, selector) => {
    const block =
      selector === '@theme'
        ? GENERATED.slice(
            GENERATED.indexOf('@theme {'),
            GENERATED.indexOf('@layer base')
          )
        : blockOf(GENERATED, selector)
    const values = declarations(block)
    for (const name of FOLLOWERS) {
      expect(values[name]).toMatch(/^var\(--color-highlight, #[0-9a-f]{6}\)$/i)
    }
  })

  it.each([
    ['light', highlight.DEFAULT, highlight.foreground.DEFAULT],
    ['dark', highlight.dark, highlight.foreground.dark]
  ])(
    'keeps highlight-foreground at 4.5:1 on highlight in %s mode',
    (_, fill, text) => {
      expect(ratio(fill, text)).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('lets the example theme set only the highlight', () => {
    expect(OCEAN).toMatch(/--color-highlight:/)
    for (const name of FOLLOWERS) expect(OCEAN).not.toContain(`${name}:`)
  })
})
