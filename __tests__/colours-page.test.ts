import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

import { themeTokens } from '../src'
import type { ThemeTokenGroup } from '../src/themeTokens'
import { themeColourSections } from '../stories/themeColours'

const PAGE = fs.readFileSync(
  path.join(__dirname, '../stories/Colours.mdx'),
  'utf8'
)

const contractGroups: [string, ThemeTokenGroup][] = [
  ...Object.entries(themeTokens.color),
  ['focus-ring', themeTokens.focusRing]
]

const sectionFor = (group: string) =>
  themeColourSections.find(section => section.group === group)

describe('Colours page', () => {
  it('has a section for every colour group in the theme contract, in contract order', () => {
    expect(themeColourSections.map(({ group }) => group)).toEqual(
      contractGroups.map(([group]) => group)
    )
  })

  it.each(contractGroups)(
    'gives the %s section its purpose and one swatch per token',
    (group, { purpose, tokens }) => {
      const section = sectionFor(group)
      expect(section?.purpose).toBe(purpose)
      for (const { variable, light, dark, follows } of tokens) {
        const swatches = section?.swatches.filter(
          ({ title }) => title === variable
        )
        expect(swatches).toHaveLength(1)
        expect(swatches?.[0].colors).toEqual(
          follows
            ? { Light: `var(${follows})`, Dark: `var(${follows})` }
            : { Light: light, Dark: dark }
        )
      }
    }
  )

  it('shows the highlight followers as following --color-highlight', () => {
    const followers = Object.values(themeTokens.color).flatMap(({ tokens }) =>
      tokens.filter(({ follows }) => follows === '--color-highlight')
    )
    expect(followers.length).toBeGreaterThan(0)
    const swatches = themeColourSections.flatMap(({ swatches }) => swatches)
    for (const { variable } of followers) {
      expect(swatches.find(({ title }) => title === variable)?.subtitle).toBe(
        'Follows --color-highlight'
      )
    }
  })

  it('keeps the button fills that are one value in both modes', () => {
    const titles = sectionFor('button')?.swatches.map(({ title }) => title)
    expect(titles).toEqual(
      expect.arrayContaining([
        'button-success',
        'button-warning',
        'button-warning-hover',
        'button-danger'
      ])
    )
  })

  it('renders the generated sections', () => {
    expect(PAGE).toContain('<ThemeColourGroups>')
  })

  it('attaches every block of notes to a group the page renders', () => {
    const groups = [...PAGE.matchAll(/<ThemeColourNotes group="([^"]+)">/g)]
    expect(groups.length).toBeGreaterThan(0)
    for (const [, group] of groups) {
      expect(sectionFor(group)).toBeDefined()
    }
  })
})
