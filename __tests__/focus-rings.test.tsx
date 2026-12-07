import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { Button } from '../src/components/Button'
import { Chip } from '../src/components/Chip'
import { Input } from '../src/components/Input'
import { NativeSelect } from '../src/components/NativeSelect'
import { Textarea } from '../src/components/Textarea'
import { accent } from '../src/colors/accent'
import { background } from '../src/colors/background'
import { button } from '../src/colors/button'
import { colors } from '../src/colors/base'
import baseStyles from '../src/tailwind-base'
import { classesOf, elementOf } from './helpers/markup'

const AA_NON_TEXT = 3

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

const halo = colors.brandGreen[100]
const darkHalo = colors.brandGreen[10]
const ring = {
  light: baseStyles[':root']['--quantum-focus-ring'],
  dark: baseStyles['.dark']['--quantum-focus-ring']
} as const

const retiredShadows = ['shadow-green', 'shadow-red', 'shadow-blue']

describe.each([
  ['success', button.success.focus.DEFAULT],
  ['danger', button.danger.DEFAULT]
] as const)('%s Button focus ring', (variant, focusFill) => {
  const classes = classesOf(<Button variant={variant}>Save</Button>)

  it('uses the library focus ring', () => {
    expect(classes).toContain('focus-visible:shadow-brandGreen')
    expect(classes).not.toContain('focus:shadow-brandGreen')
    expect(
      classes.filter(c => retiredShadows.some(s => c.endsWith(s)))
    ).toEqual([])
  })

  it('keeps the outer ring at 3:1 against the page in both modes', () => {
    expect(ratioOf(ring.light, background.DEFAULT)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
    expect(ratioOf(ring.dark, background.dark)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
  })

  it('keeps the halo at 3:1 against the fill it surrounds', () => {
    expect(ratioOf(halo, focusFill)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    expect(ratioOf(halo, button[variant].DEFAULT)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
  })
})

const allClassesOf = (element: React.ReactElement) => {
  const root = elementOf(element)
  return [root, ...root.querySelectorAll('*')].flatMap(node =>
    (node.getAttribute('class') ?? '').split(' ')
  )
}

describe.each([
  [
    'Input',
    'focus-within',
    (variant: 'primary' | 'error' | 'success') => (
      <Input variant={variant} type="text" aria-label="Name" />
    ),
    ['primary', 'error', 'success']
  ],
  [
    'Textarea',
    'focus-within',
    (variant: 'primary' | 'error' | 'success') => (
      <Textarea variant={variant} aria-label="Notes" />
    ),
    ['primary', 'error', 'success']
  ],
  [
    'NativeSelect',
    'focus-visible',
    (variant: 'default' | 'error' | 'success') => (
      <NativeSelect variant={variant} aria-label="Fruit">
        <option>Apple</option>
      </NativeSelect>
    ),
    ['default', 'error', 'success']
  ]
] as const)('%s focus ring', (_name, modifier, render, variants) => {
  it.each(variants)('uses the library focus ring on %s', variant => {
    const classes = allClassesOf(
      (render as (v: string) => React.ReactElement)(variant)
    )

    expect(classes).toContain(`${modifier}:shadow-brandGreen`)
    expect(classes).toContain(`dark:${modifier}:shadow-brandGreen10`)
    expect(
      classes.filter(c => retiredShadows.some(s => c.endsWith(s)))
    ).toEqual([])
  })
})

describe('Chip focus ring', () => {
  const classes = classesOf(<Chip>Filter</Chip>)

  it('uses the library focus ring, with the pale halo in dark mode', () => {
    expect(classes).toContain('focus-visible:shadow-brandGreen')
    expect(classes).toContain('dark:focus-visible:shadow-brandGreen10')
    expect(
      classes.filter(c => retiredShadows.some(s => c.endsWith(s)))
    ).toEqual([])
  })

  it('clears 3:1 against the page in both modes', () => {
    expect(ratioOf(ring.light, background.DEFAULT)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
    expect(ratioOf(darkHalo, background.dark)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
  })
})

describe('Calendar focus ring surfaces', () => {
  it('clears 3:1 against the calendar surface in both modes', () => {
    expect(ratioOf(ring.light, background.alt.DEFAULT)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
    expect(ratioOf(darkHalo, background.alt.dark)).toBeGreaterThanOrEqual(
      AA_NON_TEXT
    )
  })

  it('keeps the halo at 3:1 against the light selected-day fill', () => {
    expect(ratioOf(halo, accent.DEFAULT)).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  const gap = background.alt.dark
  const TWO_COLOUR_INDICATOR = 9

  it('keeps the dark gap and halo far enough apart that one always clears 3:1', () => {
    expect(ratioOf(darkHalo, gap)).toBeGreaterThanOrEqual(TWO_COLOUR_INDICATOR)
  })

  it.each([
    ['selected day', colors.brandGreen[100], 'gap'],
    ['range edge', colors.blue[400], 'gap'],
    ['range middle', accent.alt.DEFAULT, 'halo'],
    ['calendar surface', background.alt.dark, 'halo']
  ] as const)(
    'gives the dark day ring a 3:1 band on the %s fill (%s)',
    (_name, fill, band) => {
      const colour = band === 'gap' ? gap : darkHalo
      expect(ratioOf(colour, fill)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    }
  )
})
