/**
 * @jest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { DateInput } from '../src/components/DateInput'
import { Modal, ModalContent, ModalTitle } from '../src/components/Modal'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '../src/components/Popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../src/components/Select'
import { SplitButton, SplitButtonItem } from '../src/components/SplitButton'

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

afterEach(() => {
  document.documentElement.removeAttribute('data-theme')
})

const themeOf = (element: Element) =>
  element.closest('[data-theme]')?.getAttribute('data-theme') ?? null

const InPane = ({
  theme,
  children
}: {
  theme: string
  children: React.ReactNode
}) => <aside data-theme={theme}>{children}</aside>

const openPopover = (
  theme: string,
  contentProps: React.ComponentProps<typeof PopoverContent> = {}
) =>
  render(
    <InPane theme={theme}>
      <Popover defaultOpen>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent aria-label="Filter options" {...contentProps}>
          Body
        </PopoverContent>
      </Popover>
    </InPane>
  )

describe('overlays opened inside a nested data-theme', () => {
  it('give Popover content the pane theme, not the page theme', () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark')
    expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
  })

  it('carry a custom theme name across', () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('ocean-dark')
    expect(themeOf(screen.getByRole('dialog'))).toBe('ocean-dark')
  })

  it('leave content unstamped when the pane theme is the page theme', () => {
    document.documentElement.dataset.theme = 'dark'
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent aria-label="Filter options">Body</PopoverContent>
      </Popover>
    )
    expect(screen.getByRole('dialog').hasAttribute('data-theme')).toBe(false)
  })

  it('keep a data-theme the consumer sets on the content', () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark', { 'data-theme': 'light' } as React.ComponentProps<
      typeof PopoverContent
    >)
    expect(screen.getByRole('dialog').getAttribute('data-theme')).toBe('light')
  })

  it('still forward the ref to the content element', () => {
    const ref = React.createRef<HTMLDivElement>()
    openPopover('dark', { ref })
    expect(ref.current).toBe(screen.getByRole('dialog'))
  })

  it('run the cleanup a forwarded callback ref returns', () => {
    const calls: Array<string> = []
    const ref = (node: HTMLDivElement | null) => {
      calls.push(node ? 'attach' : 'null')
      return () => {
        calls.push('cleanup')
      }
    }
    const { unmount } = openPopover('dark', { ref })
    unmount()
    expect(calls).toEqual(
      React.version.startsWith('18')
        ? ['attach', 'null']
        : ['attach', 'cleanup']
    )
  })

  it('call a forwarded callback ref with null when it has no cleanup', () => {
    const nodes: Array<HTMLDivElement | null> = []
    const { unmount } = openPopover('dark', {
      ref: (node: HTMLDivElement | null) => {
        nodes.push(node)
      }
    })
    const dialog = screen.getByRole('dialog')
    unmount()
    expect(nodes).toEqual([dialog, null])
  })

  it('give the Select listbox the pane theme', () => {
    document.documentElement.dataset.theme = 'dark'
    render(
      <InPane theme="light">
        <Select defaultOpen>
          <SelectTrigger aria-label="Difficulty">
            <SelectValue placeholder="Pick one" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
          </SelectContent>
        </Select>
      </InPane>
    )
    expect(themeOf(screen.getByRole('listbox'))).toBe('light')
  })

  it('give the SplitButton menu the pane theme', () => {
    document.documentElement.dataset.theme = 'light'
    render(
      <InPane theme="dark">
        <SplitButton label="Save" defaultOpen>
          <SplitButtonItem>Save as draft</SplitButtonItem>
        </SplitButton>
      </InPane>
    )
    expect(themeOf(screen.getByRole('menu'))).toBe('dark')
  })

  it('give the DateInput calendar the pane theme', async () => {
    document.documentElement.dataset.theme = 'light'
    render(
      <InPane theme="dark">
        <DateInput aria-label="Start date" />
      </InPane>
    )
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Choose date' }))
    const calendar = await screen.findByRole('dialog')
    expect(themeOf(calendar)).toBe('dark')
  })

  it('give the Modal overlay and content the pane theme', () => {
    document.documentElement.dataset.theme = 'light'
    render(
      <InPane theme="dark">
        <Modal defaultOpen>
          <ModalContent aria-describedby={undefined}>
            <ModalTitle>Title</ModalTitle>
          </ModalContent>
        </Modal>
      </InPane>
    )
    const dialog = screen.getByRole('dialog')
    expect(themeOf(dialog)).toBe('dark')
    const overlay = dialog.previousElementSibling
    expect(overlay?.getAttribute('data-theme')).toBe('dark')
  })
})
