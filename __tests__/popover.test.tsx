/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverSeparator,
  PopoverTrigger
} from '../src/components/Popover'

const Example = (props: React.ComponentProps<typeof Popover>) => (
  <>
    <Popover {...props}>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent aria-label="Filter options">
        <PopoverHeader>Filter by</PopoverHeader>
        <input aria-label="Search" />
        <PopoverFooter>
          <PopoverClose>Done</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
    <button type="button">Outside</button>
  </>
)

describe('Popover', () => {
  it('is closed until the trigger is clicked', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Filters' })

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Filter options' })
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id)
    expect(dialog.textContent).toContain('Filter by')
  })

  it('closes when the trigger is clicked again', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Filters' })

    await user.click(trigger)
    await user.click(trigger)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens from the keyboard and moves focus into the content', async () => {
    const user = userEvent.setup()
    render(<Example />)

    await user.tab()
    await user.keyboard('{Enter}')
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Filters' })

    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('closes from PopoverClose', async () => {
    const user = userEvent.setup()
    render(<Example />)

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes when the user clicks outside', async () => {
    const user = userEvent.setup()
    render(<Example />)

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(screen.getByRole('button', { name: 'Outside' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('starts open from defaultOpen', () => {
    render(<Example defaultOpen />)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  it('follows the open prop when controlled and reports requests to change', async () => {
    const user = userEvent.setup()
    const onOpenChange = jest.fn()
    const { rerender } = render(
      <Example open={false} onOpenChange={onOpenChange} />
    )

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(screen.queryByRole('dialog')).toBeNull()

    rerender(<Example open onOpenChange={onOpenChange} />)
    expect(screen.getByRole('dialog')).toBeTruthy()

    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('dialog')).toBeTruthy()

    rerender(<Example open={false} onOpenChange={onOpenChange} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('renders the content in a portal outside the trigger tree', async () => {
    const user = userEvent.setup()
    const { container } = render(<Example />)

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = screen.getByRole('dialog')
    expect(container.contains(dialog)).toBe(false)
    expect(document.body.contains(dialog)).toBe(true)
  })

  it('merges className with the panel classes', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent className="w-96">Body</PopoverContent>
      </Popover>
    )
    const classes = screen.getByRole('dialog').className.split(' ')
    expect(classes).toEqual(
      expect.arrayContaining(['w-96', 'rounded-lg', 'bg-background-surface'])
    )
  })
})

describe('PopoverSeparator', () => {
  it('draws a horizontal line that takes the width of its wrapper', () => {
    const { container } = render(<PopoverSeparator />)
    const wrapper = container.firstElementChild!
    const line = wrapper.firstElementChild!

    expect(wrapper.classList).toContain('w-full')
    expect(line.classList).toContain('h-px')
    expect(line.classList).not.toContain('w-fill')
  })

  it('draws a vertical line that stretches to the height of the row', () => {
    const { container } = render(<PopoverSeparator orientation="vertical" />)
    const wrapper = container.firstElementChild!
    const line = wrapper.firstElementChild!

    expect(wrapper.classList).toContain('self-stretch')
    expect(wrapper.classList).toContain('flex')
    expect(wrapper.classList).not.toContain('w-full')
    expect([...line.classList]).toEqual(
      expect.arrayContaining(['w-px', 'min-h-4', 'self-stretch'])
    )
    expect(line.getAttribute('data-orientation')).toBe('vertical')
  })
})
