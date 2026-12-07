/**
 * @jest-environment jsdom
 */
import { beforeAll, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Switch } from '../src/components/Switch'

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe('Switch', () => {
  it('toggles on click when uncontrolled', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    render(
      <Switch aria-label="Notifications" onCheckedChange={onCheckedChange} />
    )
    const toggle = screen.getByRole('switch', { name: 'Notifications' })

    expect(toggle.getAttribute('aria-checked')).toBe('false')
    await user.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    expect(toggle.getAttribute('data-state')).toBe('checked')
    await user.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]])
  })

  it('starts from defaultChecked', () => {
    render(<Switch aria-label="Notifications" defaultChecked />)
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })

  it('toggles from the keyboard with Space and Enter', async () => {
    const user = userEvent.setup()
    render(<Switch aria-label="Notifications" />)
    const toggle = screen.getByRole('switch')

    await user.tab()
    expect(document.activeElement).toBe(toggle)
    await user.keyboard(' ')
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    await user.keyboard('{Enter}')
    expect(toggle.getAttribute('aria-checked')).toBe('false')
  })

  it('only changes when the controlling parent updates checked', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    const { rerender } = render(
      <Switch
        aria-label="Notifications"
        checked={false}
        onCheckedChange={onCheckedChange}
      />
    )
    const toggle = screen.getByRole('switch')

    await user.click(toggle)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(toggle.getAttribute('aria-checked')).toBe('false')

    rerender(
      <Switch
        aria-label="Notifications"
        checked
        onCheckedChange={onCheckedChange}
      />
    )
    expect(toggle.getAttribute('aria-checked')).toBe('true')
  })

  it('ignores clicks and keys when disabled', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    render(
      <Switch
        aria-label="Notifications"
        disabled
        onCheckedChange={onCheckedChange}
      />
    )
    const toggle = screen.getByRole('switch')

    await user.click(toggle)
    await user.tab()
    await user.keyboard(' ')
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    expect(document.activeElement).not.toBe(toggle)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('is named by an associated label and toggles when the label is clicked', async () => {
    const user = userEvent.setup()
    render(
      <>
        <label htmlFor="notify">Email me</label>
        <Switch id="notify" />
      </>
    )

    await user.click(screen.getByText('Email me'))
    expect(
      screen
        .getByRole('switch', { name: 'Email me' })
        .getAttribute('aria-checked')
    ).toBe('true')
  })

  it('submits its value with a form when named', async () => {
    const user = userEvent.setup()
    let submitted: FormData | undefined
    render(
      <form
        onSubmit={event => {
          event.preventDefault()
          submitted = new FormData(event.currentTarget)
        }}
      >
        <Switch aria-label="Notifications" name="notify" />
        <button type="submit">Save</button>
      </form>
    )

    await user.click(screen.getByRole('switch'))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(submitted?.get('notify')).toBe('on')
  })

  it('forwards its ref to the switch button', () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Switch aria-label="Notifications" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('switch'))
  })

  it('merges className with the track classes', () => {
    render(<Switch aria-label="Notifications" className="mt-4" />)
    const classes = screen.getByRole('switch').className.split(' ')
    expect(classes).toEqual(
      expect.arrayContaining(['mt-4', 'focus-visible:shadow-brandGreen'])
    )
  })
})
