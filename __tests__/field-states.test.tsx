import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { DateInput } from '../src/components/DateInput'
import { Input } from '../src/components/Input'
import { NativeSelect } from '../src/components/NativeSelect'
import { Password } from '../src/components/Password'
import { Select, SelectTrigger, SelectValue } from '../src/components/Select'
import { Textarea } from '../src/components/Textarea'
import { Checkbox } from '../src/components/Checkbox'
import { Radio, RadioGroup } from '../src/components/Radio'
import { background } from '../src/colors/background'
import { colors } from '../src/colors/base'
import { feedback } from '../src/colors/feedback'
import {
  type FieldState,
  fieldControlDisabled,
  fieldControlStates,
  fieldDisabled,
  fieldTextDisabled,
  fieldTextStates,
  fieldWrapperDisabled,
  fieldWrapperStates
} from '../src/lib/fieldStates'
import { classesOf, elementOf } from './helpers/markup'

const luminance = (hex: string) =>
  [0, 2, 4]
    .map(
      i =>
        parseInt(
          hex.length === 4
            ? hex
                .slice(1)
                .replace(/./g, c => c + c)
                .slice(i, i + 2)
            : hex.slice(i + 1, i + 3),
          16
        ) / 255
    )
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)

const ratioOf = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const states: FieldState[] = ['primary', 'error', 'success']

const classList = (node: { getAttribute: (name: string) => unknown }) =>
  String(node.getAttribute('class') ?? '').split(' ')

const stateProps = (state: FieldState) =>
  state === 'error' ? { invalid: true } : { variant: state }

const triggerProps = (state: FieldState) =>
  state === 'error'
    ? { invalid: true }
    : { variant: state === 'primary' ? ('default' as const) : state }

const otherStates = (state: FieldState) => states.filter(s => s !== state)

const stateOnly = (
  table: Record<FieldState, string[]>,
  state: FieldState
): string[] =>
  table[state].filter(c => !otherStates(state).some(s => table[s].includes(c)))

describe.each([
  [
    'Input',
    (variant: FieldState) => (
      <Input {...stateProps(variant)} type="text" aria-label="Name" />
    )
  ],
  [
    'Password',
    (variant: FieldState) => (
      <Password {...stateProps(variant)} aria-label="Secret" />
    )
  ],
  [
    'DateInput',
    (variant: FieldState) => (
      <DateInput {...stateProps(variant)} aria-label="Date" />
    )
  ]
] as const)('%s', (_name, render) => {
  it.each(states)('draws the shared %s wrapper and value text', state => {
    const input = elementOf(render(state), 'input')
    const wrapper = classList(input.parentNode!)
    const text = classList(input)

    expect(wrapper).toEqual(expect.arrayContaining(fieldWrapperStates[state]))
    expect(wrapper).toEqual(expect.arrayContaining(fieldWrapperDisabled))
    expect(text).toEqual(expect.arrayContaining(fieldTextStates[state]))
    expect(text).toEqual(expect.arrayContaining(fieldTextDisabled))

    for (const other of otherStates(state)) {
      expect(wrapper).not.toEqual(
        expect.arrayContaining(stateOnly(fieldWrapperStates, other))
      )
    }
  })
})

const controls = [
  [
    'Textarea',
    'textarea',
    (variant: FieldState) => (
      <Textarea {...stateProps(variant)} aria-label="Notes" />
    )
  ],
  [
    'NativeSelect',
    'select',
    (variant: FieldState) => (
      <NativeSelect {...triggerProps(variant)} aria-label="Fruit">
        <option>Apple</option>
      </NativeSelect>
    )
  ],
  [
    'SelectTrigger',
    'button',
    (variant: FieldState) => (
      <Select>
        <SelectTrigger {...triggerProps(variant)} aria-label="Fruit">
          <SelectValue placeholder="Fruit" />
        </SelectTrigger>
      </Select>
    )
  ]
] as const

describe.each(controls)('%s', (_name, selector, render) => {
  it.each(states)('draws the shared %s control and value text', state => {
    const classes = classList(elementOf(render(state), selector))

    expect(classes).toEqual(expect.arrayContaining(fieldControlStates[state]))
    expect(classes).toEqual(expect.arrayContaining(fieldTextStates[state]))
    expect(classes).toEqual(expect.arrayContaining(fieldControlDisabled))
    expect(classes).toEqual(expect.arrayContaining(fieldTextDisabled))

    for (const other of otherStates(state)) {
      expect(classes).not.toEqual(
        expect.arrayContaining(stateOnly(fieldControlStates, other))
      )
    }
  })
})

describe('Textarea variant="disabled"', () => {
  const classes = classList(
    elementOf(<Textarea variant="disabled" aria-label="Notes" />, 'textarea')
  )

  it('draws the same look as a :disabled field', () => {
    const unprefixed = (list: string[]) =>
      list.map(c => c.replace(/(^|dark:)disabled:/, '$1'))

    expect(classes).toEqual(expect.arrayContaining(fieldDisabled))
    expect(unprefixed([...fieldControlDisabled, ...fieldTextDisabled])).toEqual(
      expect.arrayContaining(fieldDisabled)
    )
  })

  it('does not take on the primary value text', () => {
    expect(classes).not.toContain('text-foreground')
  })

  it('draws no hover border or focus ring', () => {
    expect(classes.filter(c => c.includes('hover:'))).toEqual([])
    expect(classes.filter(c => /(^|:)shadow-/.test(c))).toEqual([])
  })

  it('disables the textarea', () => {
    const textarea = elementOf(
      <Textarea variant="disabled" aria-label="Notes" />,
      'textarea'
    )
    expect(textarea.hasAttribute('disabled')).toBe(true)
  })

  it('leaves an explicit disabled={false} in charge', () => {
    const textarea = elementOf(
      <Textarea variant="disabled" disabled={false} aria-label="Notes" />,
      'textarea'
    )
    expect(textarea.hasAttribute('disabled')).toBe(false)
  })
})

describe('Textarea with no variant', () => {
  it('draws the primary state', () => {
    const classes = classList(
      elementOf(<Textarea aria-label="Notes" />, 'textarea')
    )
    expect(classes).toEqual(expect.arrayContaining(fieldControlStates.primary))
  })
})

describe.each(['error', 'success'] as const)('%s field tokens', state => {
  it('fills with the subtle tint in light and background-alt in dark', () => {
    expect(feedback[state].field).toEqual({
      DEFAULT: feedback[state].subtle.DEFAULT,
      dark: background.alt.dark
    })
  })

  it('switches through tokens rather than dark: classes', () => {
    const all = [...fieldWrapperStates[state], ...fieldControlStates[state]]
    expect(all).toContain(`bg-feedback-${state}-field`)
    expect(all.filter(c => c.startsWith('dark:'))).toEqual([])
  })
})

describe('invalid Checkbox and Radio border', () => {
  it('is feedback-error in light and red-400 in dark', () => {
    expect(feedback.error.border).toEqual({
      DEFAULT: feedback.error.DEFAULT,
      dark: colors.red[400]
    })
  })

  it.each([
    ['page', background.dark],
    ['surface', background.surface.dark],
    ['subtle', background.subtle.dark]
  ])('clears 3:1 on the dark %s', (_name, surface) => {
    expect(ratioOf(feedback.error.border.dark, surface)).toBeGreaterThanOrEqual(
      3
    )
  })

  it.each([
    ['Checkbox', <Checkbox key="c" aria-invalid aria-label="Agree" />],
    [
      'Radio',
      <RadioGroup key="r" invalid>
        <Radio value="a" aria-label="A" />
      </RadioGroup>
    ]
  ])('%s draws it with one class', (_name, element) => {
    const classes = classesOf(element, 'button')
    expect(classes).toContain('enabled:border-feedback-error-border')
    expect(classes.filter(c => /^dark:(border|bg)-/.test(c))).toEqual([])
  })
})
