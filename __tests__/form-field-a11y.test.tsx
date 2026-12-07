/**
 * @jest-environment jsdom
 */
import { beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FieldError, FormGroup } from '../src/components/FormGroup'
import { Input } from '../src/components/Input'
import { Label } from '../src/components/Label'
import { Radio, RadioGroup } from '../src/components/Radio'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../src/components/Select'
import { Slider } from '../src/components/Slider'

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Element.prototype.scrollIntoView ??= () => {}
})

const fruitOptions = [
  <SelectTrigger key="trigger">
    <SelectValue placeholder="Choose" />
  </SelectTrigger>,
  <SelectContent key="content">
    <SelectItem value="apple">Apple</SelectItem>
  </SelectContent>
]

describe('FormGroup with a Select', () => {
  it('names the trigger from the label and describes it with the error', () => {
    render(
      <FormGroup error="Pick one">
        <Label>Fruit</Label>
        <Select>{fruitOptions}</Select>
        <FieldError />
      </FormGroup>
    )

    const trigger = screen.getByRole('combobox', {
      name: 'Fruit',
      description: 'Pick one'
    })

    expect(trigger.getAttribute('aria-invalid')).toBe('true')
  })

  it('opens the select when the label is clicked', async () => {
    const user = userEvent.setup()
    render(
      <FormGroup>
        <Label>Fruit</Label>
        <Select>{fruitOptions}</Select>
      </FormGroup>
    )

    await user.click(screen.getByText('Fruit'))

    expect(screen.getByRole('listbox')).toBeTruthy()
  })

  it('keeps an id already on the trigger and points the label at it', () => {
    render(
      <FormGroup>
        <Label>Fruit</Label>
        <Select>
          <SelectTrigger id="fruit">
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
        </Select>
      </FormGroup>
    )

    expect(screen.getByRole('combobox', { name: 'Fruit' }).id).toBe('fruit')
  })

  it('disables the select through the group', () => {
    render(
      <FormGroup disabled>
        <Label>Fruit</Label>
        <Select>{fruitOptions}</Select>
      </FormGroup>
    )

    expect(
      screen.getByRole('combobox', { name: 'Fruit' }).hasAttribute('disabled')
    ).toBe(true)
  })
})

describe('Label hintText', () => {
  it('describes the FormGroup control with the hint', () => {
    render(
      <FormGroup>
        <Label hintText="As it appears on your card">Name</Label>
        <Input type="text" variant="primary" />
      </FormGroup>
    )

    expect(
      screen.getByRole('textbox', {
        name: 'Name',
        description: 'As it appears on your card'
      })
    ).toBeTruthy()
  })

  it('publishes the hint under htmlFor-hint for a control outside a FormGroup', () => {
    render(
      <>
        <Label htmlFor="name" hintText="As it appears on your card">
          Name
        </Label>
        <input id="name" aria-describedby="name-hint" />
      </>
    )

    expect(
      screen.getByRole('textbox', {
        name: 'Name',
        description: 'As it appears on your card'
      })
    ).toBeTruthy()
  })
})

describe('Slider', () => {
  it('names each range thumb apart when labelled by its label', () => {
    render(<Slider label="Price" defaultValue={[20, 80]} />)

    const thumbs = screen.getAllByRole('slider')

    expect(thumbs).toEqual([
      screen.getByRole('slider', { name: 'Price (minimum)' }),
      screen.getByRole('slider', { name: 'Price (maximum)' })
    ])
  })

  it('names each range thumb apart when given aria-labelledby', () => {
    render(
      <>
        <span id="price">Price</span>
        <Slider aria-labelledby="price" defaultValue={[20, 80]} />
      </>
    )

    expect(screen.getByRole('slider', { name: 'Price (maximum)' })).toBeTruthy()
  })

  it('names a single thumb from the label alone', () => {
    render(<Slider label="Volume" defaultValue={[50]} />)

    expect(screen.getByRole('slider', { name: 'Volume' })).toBeTruthy()
  })

  it('describes each thumb with the hint', () => {
    render(
      <Slider label="Price" hintText="In pounds" defaultValue={[20, 80]} />
    )

    expect(
      screen.getAllByRole('slider', { description: 'In pounds' })
    ).toHaveLength(2)
  })
})

describe('RadioGroup disabled', () => {
  it('leaves an option that opts out enabled', () => {
    render(
      <RadioGroup disabled legend="Delivery">
        <Radio value="a" label="Standard" disabled={false} />
        <Radio value="b" label="Express" />
      </RadioGroup>
    )

    expect(
      screen.getByRole('radio', { name: 'Standard' }).hasAttribute('disabled')
    ).toBe(false)
  })

  it('disables the options that do not opt out', () => {
    render(
      <RadioGroup disabled legend="Delivery">
        <Radio value="a" label="Standard" disabled={false} />
        <Radio value="b" label="Express" />
      </RadioGroup>
    )

    expect(
      screen.getByRole('radio', { name: 'Express' }).hasAttribute('disabled')
    ).toBe(true)
  })

  it('lets the opted-out option be chosen', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup disabled legend="Delivery">
        <Radio value="a" label="Standard" disabled={false} />
      </RadioGroup>
    )
    const radio = screen.getByRole('radio', { name: 'Standard' })

    await user.click(radio)

    expect(radio.getAttribute('aria-checked')).toBe('true')
  })
})
