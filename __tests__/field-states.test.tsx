import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { DateInput } from '../src/components/DateInput'
import { Input } from '../src/components/Input'
import { NativeSelect } from '../src/components/NativeSelect'
import { Password } from '../src/components/Password'
import { Select, SelectTrigger, SelectValue } from '../src/components/Select'
import { Textarea } from '../src/components/Textarea'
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
import { elementOf } from './helpers/markup'

const states: FieldState[] = ['primary', 'error', 'success']

const classList = (node: { getAttribute: (name: string) => unknown }) =>
  String(node.getAttribute('class') ?? '').split(' ')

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
      <Input variant={variant} type="text" aria-label="Name" />
    )
  ],
  [
    'Password',
    (variant: FieldState) => <Password variant={variant} aria-label="Secret" />
  ],
  [
    'DateInput',
    (variant: FieldState) => <DateInput variant={variant} aria-label="Date" />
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
    (variant: FieldState) => <Textarea variant={variant} aria-label="Notes" />
  ],
  [
    'NativeSelect',
    'select',
    (variant: FieldState) => (
      <NativeSelect
        variant={variant === 'primary' ? 'default' : variant}
        aria-label="Fruit"
      >
        <option>Apple</option>
      </NativeSelect>
    )
  ],
  [
    'SelectTrigger',
    'button',
    (variant: FieldState) => (
      <Select>
        <SelectTrigger
          variant={variant === 'primary' ? 'default' : variant}
          aria-label="Fruit"
        >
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
