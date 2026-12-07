/**
 * @jest-environment jsdom
 */
import { beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { overlay, overlaySurface } from '../src/lib/overlay'
import { Accordion } from '../src/components/Accordion'
import { Calendar } from '../src/components/Calendar'
import { DateInput } from '../src/components/DateInput'
import { Modal, ModalContent, ModalTitle } from '../src/components/Modal'
import { Popover, PopoverContent } from '../src/components/Popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../src/components/Select'
import { SplitButton, SplitButtonItem } from '../src/components/SplitButton'
import { Toast, ToastProvider, ToastViewport } from '../src/components/Toast'
import { Tooltip } from '../src/components/Tooltip'

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.releasePointerCapture = () => {}
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const classesOf = (element: Element | null) =>
  (element?.getAttribute('class') ?? '').split(/\s+/)

const expectRecipe = (element: Element | null, recipe: string[]) => {
  expect(classesOf(element)).toEqual(expect.arrayContaining(recipe))
}

describe('overlay recipe', () => {
  it('edges the surface with the overlay border token at 1px', () => {
    expect(overlaySurface).toContain('border')
    expect(overlaySurface).toContain('border-border-overlay')
    expect(overlaySurface).toContain('dark:border-border-overlay-dark')
    expect(overlaySurface).not.toContain('border-2')
  })

  it('lifts the surface to the overlay elevation and stacking layer', () => {
    expect(overlay).toEqual(
      expect.arrayContaining([...overlaySurface, 'shadow-overlay', 'z-overlay'])
    )
  })
})

describe('floating surfaces share the overlay recipe', () => {
  it('Select content', () => {
    render(
      <Select open value="a">
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Apple</SelectItem>
        </SelectContent>
      </Select>
    )

    expectRecipe(
      screen.getByRole('listbox').closest('[data-side], [role="listbox"]'),
      overlay
    )
  })

  it('Popover content', () => {
    render(
      <Popover open>
        <PopoverContent aria-label="Filters">Body</PopoverContent>
      </Popover>
    )

    expectRecipe(screen.getByRole('dialog', { name: 'Filters' }), overlay)
  })

  it('SplitButton menu', async () => {
    const user = userEvent.setup()
    render(
      <SplitButton label="Save">
        <SplitButtonItem>Save as draft</SplitButtonItem>
      </SplitButton>
    )

    await user.click(screen.getAllByRole('button')[1])

    expectRecipe(screen.getByRole('menu'), overlay)
  })

  it('Calendar takes the surface without the elevation', () => {
    const { container } = render(<Calendar />)
    const root = container.firstElementChild

    expectRecipe(root, overlaySurface)
    expect(classesOf(root)).not.toContain('bg-background-alt')
    expect(classesOf(root)).not.toContain('shadow-overlay')
  })

  it('DateInput lifts its calendar to the overlay elevation', async () => {
    const user = userEvent.setup()
    render(<DateInput />)

    await user.click(screen.getByRole('button', { name: 'Choose date' }))
    const popover = screen.getByRole('dialog')

    expect(classesOf(popover)).toEqual(
      expect.arrayContaining(['z-overlay', 'shadow-overlay', 'rounded-lg'])
    )
    expectRecipe(popover.firstElementChild, overlaySurface)
  })

  it('Modal content and overlay sit on the overlay layer', () => {
    render(
      <Modal open>
        <ModalContent aria-describedby={undefined}>
          <ModalTitle>Title</ModalTitle>
        </ModalContent>
      </Modal>
    )
    const dialog = screen.getByRole('dialog')

    expect(classesOf(dialog)).toEqual(
      expect.arrayContaining(['z-overlay', 'shadow-overlay'])
    )
    expect(classesOf(dialog)).not.toContain('z-50')
  })

  it('Tooltip sits on the overlay layer', () => {
    render(
      <Tooltip content="Help">
        <button type="button">Hover</button>
      </Tooltip>
    )

    act(() => screen.getByRole('button', { name: 'Hover' }).focus())
    const content = document.querySelector(
      '[data-radix-popper-content-wrapper] > *'
    )

    expect(classesOf(content)).toContain('z-overlay')
    expect(classesOf(content)).not.toContain('z-50')
  })
})

describe('raised surfaces', () => {
  it('Accordion uses the raised elevation', () => {
    const { container } = render(<Accordion type="single" />)

    expect(classesOf(container.firstElementChild)).toContain('shadow-raised')
  })

  it('Toast uses the raised elevation above the overlay layer', () => {
    render(
      <ToastProvider>
        <Toast open title="Saved" />
        <ToastViewport />
      </ToastProvider>
    )

    expect(classesOf(document.querySelector('ol'))).toContain('z-toast')
    expect(classesOf(document.querySelector('li'))).toContain('shadow-raised')
  })
})
