import { describe, expect, it } from '@jest/globals'
import { readFileSync } from 'node:fs'
import theme from '../src/theme'

describe('the sans font stack', () => {
  const sans = theme.fontFamily.sans

  it("prefers the consumer's Inter, then falls back to the bundled copy", () => {
    expect(sans.slice(0, 3)).toEqual([
      "'Inter'",
      "'Inter Variable'",
      "'Quantum Inter'"
    ])
  })

  it('falls back to a system sans-serif', () => {
    expect(sans).toContain('sans-serif')
  })
})

describe('the published stylesheet', () => {
  const css = readFileSync('src/global.css', 'utf8')

  it('loads the bundled Inter', () => {
    expect(css.startsWith("@import './fonts.css';")).toBe(true)
  })

  it('makes no third-party font request', () => {
    expect(css).not.toMatch(/@import\s+url\(/)
    expect(css).not.toContain('fonts.googleapis.com')
  })
})

describe('the bundled Inter', () => {
  const fonts = readFileSync('src/fonts.css', 'utf8')
  const fontsource = readFileSync(
    require.resolve('@fontsource-variable/inter/wght.css'),
    'utf8'
  )

  it("is fontsource's variable Inter under its own family name", () => {
    expect(fonts).toBe(
      fontsource
        .split("'Inter Variable'")
        .join("'Quantum Inter'")
        .split('url(./files/')
        .join('url(./fonts/')
    )
  })

  it('covers every weight the components use', () => {
    expect(fonts).toContain('font-weight: 100 900;')
  })
})

describe.each(['preview-head.html', 'manager-head.html'])(
  'Storybook %s',
  file => {
    const head = readFileSync(`.storybook/${file}`, 'utf8')

    it('loads the bundled Inter', () => {
      expect(head).toContain('<link href="./fonts.css" rel="stylesheet" />')
    })

    it('makes no third-party font request', () => {
      expect(head).not.toMatch(/https?:\/\//)
    })
  }
)
