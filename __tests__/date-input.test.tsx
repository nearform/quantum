/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { enUS, fr } from 'date-fns/locale'

import { DateInput, DateInputProps } from '../src/components/DateInput'
import { DateInputDemo } from '../stories/DateInput/DateInput.example'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

let root: Root | undefined
let container: HTMLDivElement | undefined

const mount = (element: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(element)
  })
  return container
}

const rerender = (element: React.ReactElement) => {
  act(() => {
    root!.render(element)
  })
}

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  container?.remove()
  document.body.innerHTML = ''
})

const textInput = () =>
  document.querySelector<HTMLInputElement>('input[type="text"]')!

const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('input[type="hidden"]')

const type = (value: string) => {
  const input = textInput()
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value'
  )!.set!
  act(() => {
    setValue.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

const blur = () => {
  act(() => {
    textInput().focus()
    textInput().blur()
  })
}

const Controlled = (props: DateInputProps) => {
  const [date, setDate] = React.useState<Date | null>(props.value ?? null)
  return (
    <DateInput
      {...props}
      value={date}
      onValueChange={(next, details) => {
        setDate(next)
        props.onValueChange?.(next, details)
      }}
    />
  )
}

describe('DateInput', () => {
  it('shows its value in the default format', () => {
    mount(<DateInput value={new Date(2024, 5, 15)} />)

    expect(textInput().value).toBe('15/06/2024')
  })

  it('shows its value in the format it is given', () => {
    mount(<DateInput value={new Date(2024, 5, 15)} format="yyyy-MM-dd" />)

    expect(textInput().value).toBe('2024-06-15')
  })

  it.each([
    ['value', { value: new Date('2024-13-45') }],
    ['defaultValue', { defaultValue: new Date('not a date') }]
  ])('renders an empty field for an invalid Date as %s', (_, props) => {
    const onValueChange = jest.fn()
    mount(<DateInput name="start" onValueChange={onValueChange} {...props} />)

    expect(textInput().value).toBe('')
    expect(hiddenInput()!.value).toBe('')
    expect(textInput().getAttribute('aria-invalid')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('takes a typed date after an invalid Date value', () => {
    const onValueChange = jest.fn()
    mount(<DateInput value={new Date(NaN)} onValueChange={onValueChange} />)

    type('15/06/2024')

    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
      text: '15/06/2024',
      invalid: false,
      reason: null
    })
  })

  it('ignores an invalid Date as min or max', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput
        value={new Date(2024, 5, 15)}
        min={new Date(NaN)}
        max={new Date('nope')}
        onValueChange={onValueChange}
      />
    )

    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })

    expect(onValueChange).not.toHaveBeenCalled()
    expect(document.querySelector('[role="dialog"]')!.textContent).toContain(
      'June 2024'
    )
    expect(
      document.querySelector<HTMLButtonElement>(
        '[data-day="2024-06-01"] button'
      )!.disabled
    ).toBe(false)
  })

  it('reports a typed date once it is complete', () => {
    const onValueChange = jest.fn()
    mount(<DateInput onValueChange={onValueChange} />)

    type('15/06/20')
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '15/06/20',
      invalid: true,
      reason: 'format'
    })

    type('15/06/2024')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
      text: '15/06/2024',
      invalid: false,
      reason: null
    })
  })

  it('reports null when a complete date is edited into an incomplete one', () => {
    const onValueChange = jest.fn()
    mount(<Controlled onValueChange={onValueChange} />)

    type('15/06/2024')
    type('15/06/202')

    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '15/06/202',
      invalid: true,
      reason: 'format'
    })
    expect(textInput().value).toBe('15/06/202')
  })

  it('tells a cleared field apart from a rejected one', () => {
    const onValueChange = jest.fn()
    mount(<Controlled onValueChange={onValueChange} />)

    type('tomorrow')
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: 'tomorrow',
      invalid: true,
      reason: 'format'
    })

    type('')
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '',
      invalid: false,
      reason: null
    })
  })

  it('does not report again while the text stays invalid', () => {
    const onValueChange = jest.fn()
    mount(<DateInput onValueChange={onValueChange} />)

    type('1')
    type('15')
    type('15/')

    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('judges the next edit against a value the parent reset', () => {
    const onValueChange = jest.fn()
    const Harness = () => {
      const [date, setDate] = React.useState<Date | null>(null)
      return (
        <>
          <DateInput
            value={date}
            onValueChange={(next, details) => {
              setDate(next)
              onValueChange(next, details)
            }}
          />
          <button type="button" onClick={() => setDate(new Date(2024, 5, 15))}>
            reset
          </button>
        </>
      )
    }
    mount(<Harness />)

    type('tomorrow')
    act(() => {
      document
        .querySelector<HTMLButtonElement>('button:not([aria-label])')!
        .click()
    })
    expect(textInput().value).toBe('15/06/2024')
    onValueChange.mockClear()

    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })
    act(() => {
      document
        .querySelector<HTMLButtonElement>('[data-day="2024-06-15"] button')!
        .click()
    })
    expect(onValueChange).not.toHaveBeenCalled()

    type('15/06/202')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '15/06/202',
      invalid: true,
      reason: 'format'
    })
  })

  it('leaves text that names the same day to onChange', () => {
    const onValueChange = jest.fn()
    const onChange = jest.fn()
    mount(
      <Controlled
        value={new Date(2024, 5, 15)}
        onValueChange={onValueChange}
        onChange={onChange}
      />
    )

    type('15/6/2024')
    blur()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(textInput().value).toBe('15/06/2024')
  })

  it('takes a year before 1000 written out in full', () => {
    const onValueChange = jest.fn()
    mount(<DateInput onValueChange={onValueChange} />)

    type('01/01/0999')

    const expected = new Date(2024, 0, 1)
    expected.setFullYear(999)
    expect(onValueChange).toHaveBeenLastCalledWith(expected, {
      text: '01/01/0999',
      invalid: false,
      reason: null
    })
  })

  it('still reads a short year as one being typed', () => {
    const onValueChange = jest.fn()
    mount(<DateInput onValueChange={onValueChange} />)

    type('15/06/20')
    type('15/06/202')

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '15/06/20',
      invalid: true,
      reason: 'format'
    })
  })

  it('does not report a change again before the parent applies it', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput value={new Date(2024, 5, 15)} onValueChange={onValueChange} />
    )

    type('20/06/2024')
    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })
    act(() => {
      document
        .querySelector<HTMLButtonElement>('[data-day="2024-06-20"] button')!
        .click()
    })

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 20), {
      text: '20/06/2024',
      invalid: false,
      reason: null
    })
  })

  describe('with a parent that declines a change', () => {
    const declining = (value: Date | null, onValueChange = jest.fn()) => {
      mount(
        <DateInput name="start" value={value} onValueChange={onValueChange} />
      )
      return onValueChange
    }

    it('reports a revert to the date the parent holds', () => {
      const onValueChange = declining(new Date(2024, 5, 15))

      type('20/06/2024')
      type('15/06/2024')

      expect(onValueChange).toHaveBeenCalledTimes(2)
      expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
        text: '15/06/2024',
        invalid: false,
        reason: null
      })
    })

    it('reports the declined date again after a revert', () => {
      const onValueChange = declining(new Date(2024, 5, 15))

      type('20/06/2024')
      type('15/06/2024')
      type('20/06/2024')

      expect(onValueChange).toHaveBeenCalledTimes(3)
      expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 20), {
        text: '20/06/2024',
        invalid: false,
        reason: null
      })
    })

    it('stops a form submitting a date other than the one shown', () => {
      declining(new Date(2024, 5, 15))

      type('20/06/2024')

      expect(hiddenInput()!.value).toBe('2024-06-15')
      expect(textInput().validity.customError).toBe(true)

      type('15/06/2024')
      expect(textInput().validity.valid).toBe(true)
    })

    it("goes back to the parent's date on blur", () => {
      declining(new Date(2024, 5, 15))

      type('20/06/2024')
      blur()

      expect(textInput().value).toBe('15/06/2024')
      expect(textInput().validity.valid).toBe(true)
      expect(textInput().getAttribute('aria-invalid')).toBeNull()
    })

    it('clears on blur when the parent holds no date', () => {
      const onValueChange = declining(null)

      type('20/06/2024')
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(textInput().validity.customError).toBe(true)
      expect(hiddenInput()!.value).toBe('')

      blur()
      expect(textInput().value).toBe('')
      expect(textInput().validity.valid).toBe(true)
    })

    it('leaves text that is still being typed alone', () => {
      declining(new Date(2024, 5, 15))

      type('15/06/202')

      expect(textInput().value).toBe('15/06/202')
    })
  })

  it('reports a genuine change after a repeat it held back', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput value={new Date(2024, 5, 15)} onValueChange={onValueChange} />
    )

    type('20/06/2024')
    type('20/06/202')
    type('20/06/2024')

    expect(onValueChange).toHaveBeenCalledTimes(3)
  })

  it.each(['31/02/2024', '32/01/2024', 'tomorrow'])(
    'does not treat %s as a date',
    text => {
      const onValueChange = jest.fn()
      mount(<DateInput onValueChange={onValueChange} />)

      type(text)

      expect(onValueChange).toHaveBeenLastCalledWith(null, {
        text,
        invalid: true,
        reason: 'format'
      })
      expect(textInput().value).toBe(text)
    }
  )

  it('accepts single digits and writes the date out in full on blur', () => {
    const onValueChange = jest.fn()
    mount(<Controlled onValueChange={onValueChange} />)

    type('1/6/2024')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 1), {
      text: '1/6/2024',
      invalid: false,
      reason: null
    })

    blur()
    expect(textInput().value).toBe('01/06/2024')
  })

  it('does not treat a date outside min and max as a value', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput
        min={new Date(2024, 5, 1)}
        max={new Date(2024, 5, 30)}
        onValueChange={onValueChange}
      />
    )

    type('31/05/2024')
    type('01/07/2024')
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '31/05/2024',
      invalid: true,
      reason: 'range'
    })
    expect(onValueChange).toHaveBeenCalledTimes(1)

    type('30/06/2024')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 30), {
      text: '30/06/2024',
      invalid: false,
      reason: null
    })
  })

  it('accepts today when min is a time later in the day', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput
        value={new Date(2024, 5, 20)}
        min={new Date(2024, 5, 15, 14, 30)}
        onValueChange={onValueChange}
      />
    )

    type('15/06/2024')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
      text: '15/06/2024',
      invalid: false,
      reason: null
    })

    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })
    expect(
      document.querySelector<HTMLButtonElement>(
        '[data-day="2024-06-15"] button'
      )!.disabled
    ).toBe(false)
  })

  it('marks rejected text invalid on blur, and clears it once fixed', () => {
    mount(<Controlled />)

    type('31/02/2024')
    expect(textInput().getAttribute('aria-invalid')).toBeNull()

    blur()
    expect(textInput().getAttribute('aria-invalid')).toBe('true')
    expect(textInput().className).toContain('text-feedback-error')

    type('28/02/2024')
    expect(textInput().getAttribute('aria-invalid')).toBeNull()
  })

  it.each([false, 'false'] as const)(
    'marks rejected text invalid on blur even when given aria-invalid=%p',
    ariaInvalid => {
      mount(<Controlled aria-invalid={ariaInvalid} />)

      type('31/02/2024')
      blur()
      expect(textInput().getAttribute('aria-invalid')).toBe('true')
    }
  )

  it('keeps a caller asserting aria-invalid while the text is valid', () => {
    mount(<DateInput aria-invalid="grammar" value={new Date(2024, 5, 15)} />)

    expect(textInput().getAttribute('aria-invalid')).toBe('grammar')
  })

  it('stops a form submitting text it cannot send', () => {
    mount(<Controlled invalidMessage="Enter a real date" />)

    type('31/02/2024')
    expect(textInput().validity.customError).toBe(true)
    expect(textInput().validationMessage).toBe('Enter a real date')

    type('')
    expect(textInput().validity.valid).toBe(true)
  })

  it.each([
    [
      'both bounds',
      { min: new Date(2024, 5, 1), max: new Date(2024, 5, 30) },
      '31/05/2024',
      'Enter a date from 01/06/2024 to 30/06/2024'
    ],
    [
      'a minimum',
      { min: new Date(2024, 5, 1) },
      '31/05/2024',
      'Enter a date on or after 01/06/2024'
    ],
    [
      'a maximum',
      { max: new Date(2024, 5, 30) },
      '01/07/2024',
      'Enter a date on or before 30/06/2024'
    ]
  ])(
    'names the range when a real date falls outside %s',
    (_, bounds, text, message) => {
      mount(<Controlled {...bounds} />)

      type(text)

      expect(textInput().validationMessage).toBe(message)
    }
  )

  it('writes the range in the display format', () => {
    mount(<Controlled min={new Date(2024, 5, 1)} format="yyyy-MM-dd" />)

    type('2024-05-31')

    expect(textInput().validationMessage).toBe(
      'Enter a date on or after 2024-06-01'
    )
  })

  it('lets the range message be reworded', () => {
    mount(
      <Controlled
        min={new Date(2024, 5, 1)}
        rangeMessage="Pick a day in June"
        invalidMessage="Not a date"
      />
    )

    type('31/05/2024')
    expect(textInput().validationMessage).toBe('Pick a day in June')

    type('31/02/2024')
    expect(textInput().validationMessage).toBe('Not a date')
  })

  it('reports when the reason changes, even while invalid throughout', () => {
    const onValueChange = jest.fn()
    mount(
      <Controlled min={new Date(2024, 5, 1)} onValueChange={onValueChange} />
    )

    type('31/05/2024')
    type('31/05/20')

    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(onValueChange).toHaveBeenNthCalledWith(1, null, {
      text: '31/05/2024',
      invalid: true,
      reason: 'range'
    })
    expect(onValueChange).toHaveBeenNthCalledWith(2, null, {
      text: '31/05/20',
      invalid: true,
      reason: 'format'
    })
  })

  it('flags an out-of-range date on blur like any other rejected text', () => {
    mount(<Controlled max={new Date(2024, 5, 30)} />)

    type('01/07/2024')
    blur()

    expect(textInput().getAttribute('aria-invalid')).toBe('true')
  })

  it('drops a selected date that tightened bounds rule out', () => {
    const onValueChange = jest.fn()
    const element = (min: Date) => (
      <DateInput
        name="start"
        value={new Date(2024, 5, 15)}
        min={min}
        onValueChange={onValueChange}
      />
    )
    mount(element(new Date(2024, 5, 1)))
    expect(onValueChange).not.toHaveBeenCalled()

    rerender(element(new Date(2024, 6, 1)))

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith(null, {
      text: '15/06/2024',
      invalid: true,
      reason: 'range'
    })
    expect(textInput().getAttribute('aria-invalid')).toBe('true')
  })

  it('judges the selection against the bounds whatever the format', () => {
    const onValueChange = jest.fn()
    const element = (format: string) => (
      <DateInput
        value={new Date(2024, 5, 15)}
        min={new Date(2024, 5, 1)}
        max={new Date(2024, 5, 30)}
        format={format}
        onValueChange={onValueChange}
      />
    )
    mount(element('dd/MM/yyyy'))

    rerender(element('MM/dd'))

    expect(onValueChange).not.toHaveBeenCalled()
    expect(textInput().value).toBe('06/15')
  })

  it('keeps a selection on the last allowed day whatever its time', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput
        value={new Date(2024, 5, 30, 18, 0)}
        max={new Date(2024, 5, 30)}
        onValueChange={onValueChange}
      />
    )

    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('clears the posted value when tightened bounds rule it out', () => {
    const Harness = () => {
      const [min, setMin] = React.useState(new Date(2024, 5, 1))
      return (
        <>
          <Controlled name="start" value={new Date(2024, 5, 15)} min={min} />
          <button type="button" onClick={() => setMin(new Date(2024, 6, 1))}>
            tighten
          </button>
        </>
      )
    }
    mount(<Harness />)
    expect(hiddenInput()!.value).toBe('2024-06-15')

    act(() => {
      document.querySelectorAll<HTMLButtonElement>('button')[1].click()
    })

    expect(hiddenInput()!.value).toBe('')
    expect(textInput().value).toBe('15/06/2024')
  })

  it('follows a controlled value that changes from outside', () => {
    mount(<DateInput value={new Date(2024, 5, 15)} />)

    rerender(<DateInput value={new Date(2025, 0, 2)} />)
    expect(textInput().value).toBe('02/01/2025')

    rerender(<DateInput value={null} />)
    expect(textInput().value).toBe('')
  })

  it('keeps in-progress text when the parent re-creates the same date', () => {
    const Harness = () => {
      const [iso, setIso] = React.useState('2024-06-15')
      const [, setRenders] = React.useState(0)
      const [year, month, day] = iso.split('-').map(Number)
      return (
        <DateInput
          value={new Date(year, month - 1, day)}
          onValueChange={next => {
            if (next) {
              setIso(
                [
                  next.getFullYear(),
                  String(next.getMonth() + 1).padStart(2, '0'),
                  String(next.getDate()).padStart(2, '0')
                ].join('-')
              )
            }
            setRenders(count => count + 1)
          }}
        />
      )
    }
    mount(<Harness />)

    type('15/06/202')
    expect(textInput().value).toBe('15/06/202')

    type('16/06/2024')
    expect(textInput().value).toBe('16/06/2024')
  })

  it('still follows a re-created value that changes the day', () => {
    const element = (day: number) => (
      <DateInput value={new Date(2024, 5, day)} />
    )
    mount(element(15))

    rerender(element(15))
    expect(textInput().value).toBe('15/06/2024')

    rerender(element(20))
    expect(textInput().value).toBe('20/06/2024')
  })

  it('drops a re-created out-of-range date once, not on every render', () => {
    const onValueChange = jest.fn()
    const element = () => (
      <DateInput
        value={new Date(2024, 4, 31)}
        min={new Date(2024, 5, 1)}
        onValueChange={onValueChange}
      />
    )
    mount(element())

    rerender(element())
    rerender(element())

    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('keeps an unfinished date when the value is already null', () => {
    mount(<Controlled />)

    type('15/0')

    expect(textInput().value).toBe('15/0')
  })

  it('still calls an onChange of its own', () => {
    const onChange = jest.fn()
    mount(<DateInput onChange={onChange} />)

    type('1')

    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('posts the date as yyyy-MM-dd under its name', () => {
    mount(
      <Controlled
        name="start"
        format="MM/dd/yyyy"
        value={new Date(2024, 5, 15)}
      />
    )

    expect(textInput().getAttribute('name')).toBeNull()
    expect(hiddenInput()!.name).toBe('start')
    expect(hiddenInput()!.value).toBe('2024-06-15')

    type('')
    expect(hiddenInput()!.value).toBe('')
  })

  it('does not post a value while disabled', () => {
    mount(<DateInput name="start" value={new Date(2024, 5, 15)} disabled />)

    expect(hiddenInput()!.disabled).toBe(true)
  })

  it('offers no way to change a read-only value, but still posts it', () => {
    const onValueChange = jest.fn()
    mount(
      <DateInput
        name="start"
        value={new Date(2024, 5, 15)}
        readOnly
        onValueChange={onValueChange}
      />
    )

    expect(textInput().readOnly).toBe(true)
    expect(document.querySelector('button')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput()!.disabled).toBe(false)
    expect(hiddenInput()!.value).toBe('2024-06-15')
  })

  it('keeps the border on a read-only field', () => {
    mount(<DateInput value={new Date(2024, 5, 15)} readOnly />)

    const field = textInput().parentElement!
    expect(field.className).toContain(
      '[&:has(:disabled)]:border-disabled-border'
    )
    expect(field.matches(':has(:disabled)')).toBe(false)
  })

  it('posts to the form it is pointed at', () => {
    mount(<DateInput name="start" form="signup" />)

    expect(hiddenInput()!.getAttribute('form')).toBe('signup')
    expect(textInput().getAttribute('form')).toBe('signup')
  })

  it('adds no hidden input without a name', () => {
    mount(<DateInput />)

    expect(hiddenInput()).toBeNull()
  })

  it('opens a calendar on the selected month and takes a day from it', () => {
    const onValueChange = jest.fn()
    mount(
      <Controlled value={new Date(2024, 5, 15)} onValueChange={onValueChange} />
    )

    const trigger = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Choose date"]'
    )!
    act(() => {
      trigger.click()
    })

    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.textContent).toContain('June 2024')

    const day = dialog.querySelector<HTMLButtonElement>(
      '[data-day="2024-06-20"] button'
    )!
    act(() => {
      day.click()
    })

    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 20), {
      text: '20/06/2024',
      invalid: false,
      reason: null
    })
    expect(textInput().value).toBe('20/06/2024')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it("lets the demo pass a caller's onValueChange through", () => {
    const onValueChange = jest.fn()
    mount(<DateInputDemo onValueChange={onValueChange} />)

    type('15/06/2024')

    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
      text: '15/06/2024',
      invalid: false,
      reason: null
    })
    expect(textInput().value).toBe('15/06/2024')
  })

  describe('focus', () => {
    const openCalendar = () => {
      const trigger = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Choose date"]'
      )!
      act(() => {
        trigger.focus()
        trigger.click()
      })
      return trigger
    }

    const afterClose = () =>
      act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0))
      })

    const focusedDay = () =>
      document.activeElement?.closest('[data-day]')?.getAttribute('data-day')

    it('moves to the selected day when the calendar opens', () => {
      mount(<Controlled value={new Date(2024, 5, 15)} />)

      openCalendar()

      expect(focusedDay()).toBe('2024-06-15')
      expect(document.activeElement?.tagName).toBe('BUTTON')
    })

    it('moves to today when nothing is selected', () => {
      mount(<Controlled />)

      openCalendar()

      const today = new Date()
      const iso = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
      ].join('-')
      expect(focusedDay()).toBe(iso)
    })

    it('returns to the calendar button after a day is picked', async () => {
      mount(<Controlled value={new Date(2024, 5, 15)} />)
      const trigger = openCalendar()

      act(() => {
        document
          .querySelector<HTMLButtonElement>('[data-day="2024-06-20"] button')!
          .click()
      })
      await afterClose()

      expect(document.activeElement).toBe(trigger)
    })

    it('returns to the calendar button on Escape', async () => {
      mount(<Controlled value={new Date(2024, 5, 15)} />)
      const trigger = openCalendar()

      act(() => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
        )
      })
      await afterClose()

      expect(document.querySelector('[role="dialog"]')).toBeNull()
      expect(document.activeElement).toBe(trigger)
    })
  })

  it('keeps the date when the selected day is picked again', () => {
    const onValueChange = jest.fn()
    mount(
      <Controlled value={new Date(2024, 5, 15)} onValueChange={onValueChange} />
    )

    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })
    act(() => {
      document
        .querySelector<HTMLButtonElement>('[data-day="2024-06-15"] button')!
        .click()
    })

    expect(onValueChange).not.toHaveBeenCalled()
    expect(textInput().value).toBe('15/06/2024')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('disables the days outside min and max in the calendar', () => {
    mount(
      <DateInput
        value={new Date(2024, 5, 15)}
        min={new Date(2024, 5, 10)}
        max={new Date(2024, 5, 20)}
      />
    )

    act(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-label="Choose date"]')!
        .click()
    })

    const dayButton = (day: string) =>
      document.querySelector<HTMLButtonElement>(`[data-day="${day}"] button`)!
    expect(dayButton('2024-06-09').disabled).toBe(true)
    expect(dayButton('2024-06-10').disabled).toBe(false)
    expect(dayButton('2024-06-20').disabled).toBe(false)
    expect(dayButton('2024-06-21').disabled).toBe(true)
  })

  describe('locale', () => {
    const openCalendar = () => {
      act(() => {
        document.querySelector<HTMLButtonElement>('button[aria-label]')!.click()
      })
      return document.querySelector('[role="dialog"]')!
    }

    const weekdays = () =>
      Array.from(document.querySelectorAll('[role="dialog"] thead th')).map(
        cell => cell.textContent
      )

    const firstColumn = () =>
      Array.from(document.querySelectorAll('[role="dialog"] tbody tr'), row =>
        row.querySelector('[data-day]')!.getAttribute('data-day')
      )

    it('starts the week on Monday by default', () => {
      mount(<DateInput value={new Date(2024, 5, 15)} />)
      openCalendar()

      expect(weekdays()).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
      expect(firstColumn()[1]).toBe('2024-06-03')
    })

    it('writes the calendar in the locale it is given', () => {
      mount(<DateInput value={new Date(2024, 5, 15)} locale={fr} />)
      const dialog = openCalendar()

      expect(dialog.textContent).toContain('juin 2024')
      expect(weekdays()).toEqual(['lu', 'ma', 'me', 'je', 've', 'sa', 'di'])
      expect(firstColumn()[1]).toBe('2024-06-03')
      expect(dialog.querySelector('[lang]')?.getAttribute('lang')).toBe('fr')
    })

    it('takes its week start from a locale that starts on Sunday', () => {
      mount(<DateInput value={new Date(2024, 5, 15)} locale={enUS} />)
      openCalendar()

      expect(weekdays()[0]).toBe('Su')
      expect(firstColumn()[1]).toBe('2024-06-02')
    })

    it('lets calendarProps override the week start', () => {
      mount(
        <DateInput
          value={new Date(2024, 5, 15)}
          locale={fr}
          calendarProps={{ weekStartsOn: 0 }}
        />
      )
      openCalendar()

      expect(weekdays()[0]).toBe('di')
      expect(firstColumn()[1]).toBe('2024-06-02')
    })

    it('passes the other calendarProps to the calendar', () => {
      mount(
        <DateInput
          value={new Date(2024, 5, 15)}
          calendarProps={{ numberOfMonths: 2, showWeekNumber: true }}
        />
      )
      const dialog = openCalendar()

      expect(dialog.querySelectorAll('table')).toHaveLength(2)
      expect(
        dialog.querySelectorAll('[role="rowheader"]').length
      ).toBeGreaterThan(0)
    })

    it('does not report an out-of-range date again when the locale changes', () => {
      const onValueChange = jest.fn()
      const element = (locale: typeof fr) => (
        <DateInput
          value={new Date(2024, 4, 31)}
          min={new Date(2024, 5, 1)}
          locale={{ ...locale }}
          onValueChange={onValueChange}
        />
      )
      mount(element(fr))

      rerender(element(fr))
      rerender(element(enUS))

      expect(onValueChange).toHaveBeenCalledTimes(1)
    })

    it('reports an out-of-range date again when the locale changes its text', () => {
      const onValueChange = jest.fn()
      const element = (locale: typeof fr) => (
        <DateInput
          value={new Date(2030, 0, 5)}
          max={new Date(2029, 11, 31)}
          format="d MMMM yyyy"
          locale={locale}
          onValueChange={onValueChange}
        />
      )
      mount(element(enUS))
      expect(onValueChange).toHaveBeenLastCalledWith(null, {
        text: '5 January 2030',
        invalid: true,
        reason: 'range'
      })

      rerender(element(fr))

      expect(onValueChange).toHaveBeenCalledTimes(2)
      expect(onValueChange).toHaveBeenLastCalledWith(null, {
        text: '5 janvier 2030',
        invalid: true,
        reason: 'range'
      })
      expect(textInput().value).toBe('5 janvier 2030')
    })

    it('reads and writes month names in the locale', () => {
      const onValueChange = jest.fn()
      mount(
        <Controlled
          format="d MMMM yyyy"
          locale={fr}
          onValueChange={onValueChange}
        />
      )

      type('15 June 2024')
      expect(onValueChange).toHaveBeenLastCalledWith(null, {
        text: '15 June 2024',
        invalid: true,
        reason: 'format'
      })

      type('15 juin 2024')
      expect(onValueChange).toHaveBeenLastCalledWith(new Date(2024, 5, 15), {
        text: '15 juin 2024',
        invalid: false,
        reason: null
      })
    })

    it('writes a picked day and the range message in the locale', () => {
      mount(
        <Controlled
          value={new Date(2024, 5, 15)}
          format="d MMMM yyyy"
          locale={fr}
          min={new Date(2024, 5, 10)}
        />
      )
      expect(textInput().value).toBe('15 juin 2024')

      openCalendar()
      act(() => {
        document
          .querySelector<HTMLButtonElement>('[data-day="2024-06-20"] button')!
          .click()
      })
      expect(textInput().value).toBe('20 juin 2024')

      type('1 juin 2024')
      expect(textInput().validationMessage).toBe(
        'Enter a date on or after 10 juin 2024'
      )
    })
  })

  it('disables both the text and the calendar button', () => {
    mount(<DateInput disabled />)

    expect(textInput().disabled).toBe(true)
    expect(document.querySelector<HTMLButtonElement>('button')!.disabled).toBe(
      true
    )
  })
})
