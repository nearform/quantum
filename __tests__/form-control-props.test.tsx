/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import {
  CheckboxGroup,
  CheckboxGroupItem,
  useCheckboxGroup
} from '../src/components/CheckboxGroup'
import { ControlLabel } from '../src/components/ControlLabel'
import { Password } from '../src/components/Password'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  container?.remove()
})

const render = (element: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(element)
  })
  return container
}

const SelectAll = ({ values }: { values: string[] }) => {
  const group = useCheckboxGroup()
  return (
    <button
      type="button"
      data-testid="select-all"
      onClick={() => values.forEach(value => group?.toggle(value, true))}
    >
      Select all
    </button>
  )
}

const checkedValues = (el: HTMLElement) =>
  Array.from(el.querySelectorAll('button[role="checkbox"]'))
    .filter(box => box.getAttribute('aria-checked') === 'true')
    .map(box => box.getAttribute('value'))

describe('CheckboxGroup toggle', () => {
  it('keeps every change when toggle is called twice in one event', () => {
    const onValueChange = jest.fn()
    const el = render(
      <CheckboxGroup legend="Contact" onValueChange={onValueChange}>
        <CheckboxGroupItem value="a" label="A" />
        <CheckboxGroupItem value="b" label="B" />
        <SelectAll values={['a', 'b']} />
      </CheckboxGroup>
    )

    act(() => {
      el.querySelector<HTMLButtonElement>('[data-testid="select-all"]')!.click()
    })

    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b'])
    expect(checkedValues(el)).toEqual(['a', 'b'])
  })

  it('reports the merged value to a controlled group', () => {
    const onValueChange = jest.fn()
    render(
      <CheckboxGroup legend="Contact" value={[]} onValueChange={onValueChange}>
        <SelectAll values={['a', 'b']} />
      </CheckboxGroup>
    )

    act(() => {
      document
        .querySelector<HTMLButtonElement>('[data-testid="select-all"]')!
        .click()
    })

    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b'])
  })

  it('lets a controlled parent refuse a value by filtering it out', () => {
    const Parent = () => {
      const [value, setValue] = React.useState<string[]>(['a'])
      return (
        <CheckboxGroup
          legend="Contact"
          value={value}
          onValueChange={next => setValue(next.filter(v => v !== 'c'))}
        >
          <CheckboxGroupItem value="a" label="A" />
          <CheckboxGroupItem value="c" label="C" />
          <CheckboxGroupItem value="d" label="D" />
          <SelectAll values={['c', 'd']} />
        </CheckboxGroup>
      )
    }
    const el = render(<Parent />)

    act(() => {
      el.querySelector<HTMLButtonElement>('[data-testid="select-all"]')!.click()
    })

    expect(checkedValues(el)).toEqual(['a', 'd'])
  })

  it('starts a later event from the committed value', async () => {
    const onValueChange = jest.fn()
    const el = render(
      <CheckboxGroup legend="Contact" value={[]} onValueChange={onValueChange}>
        <CheckboxGroupItem value="a" label="A" />
        <CheckboxGroupItem value="b" label="B" />
      </CheckboxGroup>
    )
    const [a, b] = Array.from(
      el.querySelectorAll<HTMLButtonElement>('button[role="checkbox"]')
    )

    await act(async () => {
      a.click()
    })
    await act(async () => {
      b.click()
    })

    expect(onValueChange).toHaveBeenLastCalledWith(['b'])
  })
})

describe('Password type', () => {
  it('reveals the value even when a caller passes type', () => {
    const props = { type: 'password', defaultValue: 'secret' } as Record<
      string,
      unknown
    >
    const el = render(<Password {...props} />)
    const input = el.querySelector('input')!
    const toggle = el.querySelector('button')!

    act(() => {
      toggle.click()
    })

    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    expect(input.type).toBe('text')
  })
})

describe('ControlLabel verticalAlign', () => {
  const wrapper = (el: HTMLElement) => el.firstElementChild as HTMLElement

  it('aligns by verticalAlign and keeps it off the DOM', () => {
    const el = render(
      <ControlLabel label="Label" verticalAlign="middle">
        <input type="checkbox" />
      </ControlLabel>
    )

    expect(wrapper(el).className).toContain('items-center')
    expect(el.querySelector('[verticalalign]')).toBeNull()
  })

  it('still accepts the deprecated varticalAlign spelling', () => {
    const el = render(
      <ControlLabel label="Label" varticalAlign="bottom">
        <input type="checkbox" />
      </ControlLabel>
    )

    expect(wrapper(el).className).toContain('items-end')
  })

  it('prefers verticalAlign over varticalAlign', () => {
    const el = render(
      <ControlLabel label="Label" verticalAlign="middle" varticalAlign="bottom">
        <input type="checkbox" />
      </ControlLabel>
    )

    expect(wrapper(el).className).toContain('items-center')
  })
})
