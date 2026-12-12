import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

import { exampleThemeMarkdown, withExampleTheme } from '../scripts/theme-docs'
import { themeTokens } from '../src'

const DOCS = path.join(__dirname, '../docs/theming.md')
const README = path.join(__dirname, '../README.md')
const CSS = path.join(__dirname, '../docs/themes/ocean.css')

const css = fs.readFileSync(CSS, 'utf8')

if (process.env.QUANTUM_WRITE_THEME_CSS === '1') {
  fs.writeFileSync(DOCS, withExampleTheme(fs.readFileSync(DOCS, 'utf8'), css))
}

const contractTokens = [
  ...Object.values(themeTokens.color),
  themeTokens.focusRing
].flatMap(group => group.tokens)

const requiredVariables = contractTokens
  .filter(token => !token.follows)
  .map(token => token.variable)

const blocks = [...css.matchAll(/^(\S[^{]*)\{([^}]*)\}/gm)].map(
  ([, selector, body]) => ({
    selector: selector.trim(),
    declarations: [...body.matchAll(/^\s*([\w-]+):\s*([^;]+);/gm)].map(
      ([, property, value]) => ({ property, value })
    )
  })
)

describe('the example theme', () => {
  it('has a light and a dark variant, each selected by data-theme', () => {
    expect(blocks.map(block => block.selector)).toEqual([
      "[data-theme='ocean-light']",
      "[data-theme='ocean-dark']"
    ])
  })

  it.each([
    ['ocean-light', 'light'],
    ['ocean-dark', 'dark']
  ])('sets the %s color-scheme to %s', (name, scheme) => {
    const block = blocks.find(({ selector }) => selector.includes(`'${name}'`))
    expect(block?.declarations).toContainEqual({
      property: 'color-scheme',
      value: scheme
    })
  })

  it.each(blocks.map(block => [block.selector, block] as const))(
    '%s sets every token in the theme contract that has no default, and nothing else',
    (_, block) => {
      const variables = block.declarations
        .map(({ property }) => property)
        .filter(property => property.startsWith('--'))
      expect([...variables].sort()).toEqual([...requiredVariables].sort())
    }
  )

  it('is copied into the theming guide unchanged', () => {
    expect(fs.readFileSync(DOCS, 'utf8')).toContain(exampleThemeMarkdown(css))
  })

  it('is linked from the README', () => {
    expect(fs.readFileSync(README, 'utf8')).toMatch(
      /guides-theming--docs#creating-a-theme/
    )
  })
})
