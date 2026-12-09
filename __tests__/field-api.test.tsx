import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { DateInput } from '../src/components/DateInput'
import { FieldError, FormGroup } from '../src/components/FormGroup'
import { Label } from '../src/components/Label'
import { Input } from '../src/components/Input'
import { NativeSelect } from '../src/components/NativeSelect'
import { Password } from '../src/components/Password'
import { Select, SelectTrigger, SelectValue } from '../src/components/Select'
import { Textarea } from '../src/components/Textarea'
import { fieldControlStates, fieldWrapperStates } from '../src/lib/fieldStates'
import { classesOf, elementOf } from './helpers/markup'

type FieldProps = {
  id?: string
  hint?: React.ReactNode
  error?: React.ReactNode
  invalid?: boolean
  'aria-invalid'?: boolean | 'true' | 'false'
}

const textFields = [
  ['Input', 'input', (p: FieldProps) => <Input aria-label="Name" {...p} />],
  [
    'Password',
    'input',
    (p: FieldProps) => <Password aria-label="Secret" {...p} />
  ],
  [
    'DateInput',
    'input',
    (p: FieldProps) => <DateInput aria-label="Date" {...p} />
  ],
  [
    'Textarea',
    'textarea',
    (p: FieldProps) => <Textarea aria-label="Notes" {...p} />
  ]
] as const

describe('Input without variant or type', () => {
  it('draws the primary field rather than an unstyled one', () => {
    const wrapper = classesOf(<Input placeholder="Search" />, 'div')

    expect(wrapper).toEqual(expect.arrayContaining(fieldWrapperStates.primary))
  })

  it('leaves the type to the browser', () => {
    const input = elementOf(<Input placeholder="Search" />, 'input')

    expect(input.getAttribute('type')).toBeUndefined()
  })
})

describe.each(textFields)('%s field text', (_name, selector, render) => {
  it('shows the hint and describes the control with it', () => {
    const html = elementOf(render({ id: 'f', hint: 'Help' }))

    expect(html.querySelector('#f-field-hint')?.textContent).toBe('Help')
    expect(
      html.querySelector(selector)?.getAttribute('aria-describedby')
    ).toContain('f-field-hint')
  })

  it('replaces the hint with the error and flags the control', () => {
    const html = elementOf(render({ id: 'f', hint: 'Help', error: 'Wrong' }))
    const control = html.querySelector(selector)!
    const message = html.querySelector('#f-field-error')!

    expect(html.querySelector('#f-field-hint')).toBeNull()
    expect(message.textContent).toBe('Wrong')
    expect(message.getAttribute('role')).toBe('alert')
    expect(control.getAttribute('aria-describedby')).toContain('f-field-error')
    expect(control.getAttribute('aria-invalid')).toBe('true')
  })

  it('shows an error without the flag when invalid is false', () => {
    const html = elementOf(render({ id: 'f', error: 'Wrong', invalid: false }))

    expect(html.querySelector('#f-field-error')?.textContent).toBe('Wrong')
    expect(
      html.querySelector(selector)?.getAttribute('aria-invalid')
    ).toBeUndefined()
  })

  it('drops an incoming aria-invalid when invalid is false', () => {
    const control = elementOf(
      render({ invalid: false, 'aria-invalid': true }),
      selector
    )

    expect(control.getAttribute('aria-invalid')).toBeUndefined()
  })

  it('flags the control from invalid alone', () => {
    const control = elementOf(render({ invalid: true }), selector)

    expect(control.getAttribute('aria-invalid')).toBe('true')
  })

  it('takes the error state from aria-invalid', () => {
    const html = elementOf(render({ 'aria-invalid': true }))
    const styled =
      selector === 'textarea'
        ? html.querySelector('textarea')!
        : html.querySelector('input')!.parentNode!
    const classes = (styled.getAttribute('class') ?? '').split(' ')

    expect(classes).toEqual(
      expect.arrayContaining(
        selector === 'textarea'
          ? fieldControlStates.error
          : fieldWrapperStates.error
      )
    )
  })
})

describe('a field with its own message inside a FormGroup', () => {
  it('keeps its own error in aria-describedby when the group has none', () => {
    const input = elementOf(
      <FormGroup controlId="f">
        <Input aria-label="Name" error="Wrong" />
      </FormGroup>,
      'input'
    )

    expect(input.getAttribute('aria-describedby')).toBe('f-field-error')
  })

  it('does not share an id with the group error', () => {
    const html = elementOf(
      <FormGroup controlId="f" error="Group">
        <Input aria-label="Name" error="Own" />
        <FieldError />
      </FormGroup>
    )
    const ids = html.querySelectorAll('[id]').map(el => el.getAttribute('id'))

    expect(new Set(ids).size).toBe(ids.length)
    expect(html.querySelector('input')?.getAttribute('aria-describedby')).toBe(
      'f-error f-field-error'
    )
  })

  it('does not share an id with a Label hint', () => {
    const html = elementOf(
      <FormGroup controlId="f">
        <Label hint="Group hint">Name</Label>
        <Input hint="Own hint" />
      </FormGroup>
    )
    const ids = html.querySelectorAll('[id]').map(el => el.getAttribute('id'))

    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('FormGroup error with invalid={false} on the control', () => {
  it('neither styles nor announces the control as invalid', () => {
    const html = elementOf(
      <FormGroup error="Wrong">
        <Input aria-label="Name" invalid={false} />
      </FormGroup>
    )
    const input = html.querySelector('input')!
    const wrapper = (input.parentNode!.getAttribute('class') ?? '').split(' ')

    expect(input.getAttribute('aria-invalid')).toBeUndefined()
    expect(wrapper).toEqual(expect.arrayContaining(fieldWrapperStates.primary))
  })
})

describe('FormGroup error', () => {
  it('draws the error state on an Input it wraps', () => {
    const html = elementOf(
      <FormGroup error="Wrong">
        <Input aria-label="Name" />
      </FormGroup>
    )
    const wrapper = (
      html.querySelector('input')!.parentNode!.getAttribute('class') ?? ''
    ).split(' ')

    expect(wrapper).toEqual(expect.arrayContaining(fieldWrapperStates.error))
  })
})

describe.each([
  [
    'NativeSelect',
    'select',
    (invalid?: boolean, ariaInvalid?: boolean) => (
      <NativeSelect
        aria-label="Fruit"
        invalid={invalid}
        aria-invalid={ariaInvalid}
      >
        <option>Apple</option>
      </NativeSelect>
    )
  ],
  [
    'SelectTrigger',
    'button',
    (invalid?: boolean, ariaInvalid?: boolean) => (
      <Select>
        <SelectTrigger
          aria-label="Fruit"
          invalid={invalid}
          aria-invalid={ariaInvalid}
        >
          <SelectValue placeholder="Fruit" />
        </SelectTrigger>
      </Select>
    )
  ]
] as const)('%s invalid', (_name, selector, render) => {
  it('draws the error state and sets aria-invalid', () => {
    const control = elementOf(render(true), selector)

    expect((control.getAttribute('class') ?? '').split(' ')).toEqual(
      expect.arrayContaining(fieldControlStates.error)
    )
    expect(control.getAttribute('aria-invalid')).toBe('true')
  })

  it('follows aria-invalid when invalid is unset', () => {
    const control = elementOf(render(undefined, true), selector)

    expect((control.getAttribute('class') ?? '').split(' ')).toEqual(
      expect.arrayContaining(fieldControlStates.error)
    )
  })

  it('drops an incoming aria-invalid when invalid is false', () => {
    const control = elementOf(render(false, true), selector)

    expect(control.getAttribute('aria-invalid')).toBeUndefined()
  })

  it('is not invalid by default', () => {
    const control = elementOf(render(), selector)

    expect(control.getAttribute('aria-invalid')).toBeUndefined()
  })
})
