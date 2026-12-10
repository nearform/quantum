/**
 * @jest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from '../src/components/Button'
import { ButtonGroup } from '../src/components/ButtonGroup'
import { DateInput } from '../src/components/DateInput'
import {
  Modal,
  ModalContent,
  ModalTitle,
  ModalTrigger
} from '../src/components/Modal'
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

  it('find the pane theme through a Modal trigger', async () => {
    document.documentElement.dataset.theme = 'light'
    render(
      <InPane theme="dark">
        <Modal>
          <ModalTrigger>Open</ModalTrigger>
          <ModalContent aria-describedby={undefined}>
            <ModalTitle>Title</ModalTitle>
          </ModalContent>
        </Modal>
      </InPane>
    )
    await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
    const dialog = await screen.findByRole('dialog')
    expect(themeOf(dialog)).toBe('dark')
    expect(dialog.previousElementSibling?.getAttribute('data-theme')).toBe(
      'dark'
    )
    expect(document.querySelector('[data-quantum-theme-anchor]')).toBeNull()
  })

  it('leave no anchor in the markup while a triggerless overlay is open', async () => {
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
    expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
    expect(document.querySelector('[data-quantum-theme-anchor]')).toBeNull()
    expect(document.querySelector('aside')?.children).toHaveLength(0)
    await userEvent.setup().keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.querySelector('[data-quantum-theme-anchor]')).toBeNull()
  })

  it('fall back to the anchor when a consumer id unlinks the trigger', () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark', { id: 'filters' })
    expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
  })
})

describe('an open overlay whose pane theme changes', () => {
  const pane = () => document.querySelector('aside')!

  it('follows the new pane theme', async () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark')
    pane().dataset.theme = 'ocean-dark'
    await waitFor(() =>
      expect(screen.getByRole('dialog').getAttribute('data-theme')).toBe(
        'ocean-dark'
      )
    )
  })

  it('drops its own theme once the pane matches the page', async () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark')
    pane().removeAttribute('data-theme')
    await waitFor(() =>
      expect(screen.getByRole('dialog').hasAttribute('data-theme')).toBe(false)
    )
    expect(themeOf(screen.getByRole('dialog'))).toBe('light')
  })

  it('picks up a pane theme set after it opened', async () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('light')
    pane().dataset.theme = 'dark'
    await waitFor(() =>
      expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
    )
  })

  it('still keeps a data-theme the consumer sets on the content', async () => {
    document.documentElement.dataset.theme = 'light'
    openPopover('dark', { 'data-theme': 'light' } as React.ComponentProps<
      typeof PopoverContent
    >)
    pane().dataset.theme = 'ocean-dark'
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(screen.getByRole('dialog').getAttribute('data-theme')).toBe('light')
  })

  it('keeps a data-theme the consumer sets after it was stamped', async () => {
    document.documentElement.dataset.theme = 'light'
    const { rerender } = openPopover('dark')
    expect(screen.getByRole('dialog').getAttribute('data-theme')).toBe('dark')
    rerender(
      <InPane theme="dark">
        <Popover defaultOpen>
          <PopoverTrigger>Filters</PopoverTrigger>
          <PopoverContent
            aria-label="Filter options"
            {...({ 'data-theme': 'ocean-light' } as React.ComponentProps<
              typeof PopoverContent
            >)}
          >
            Body
          </PopoverContent>
        </Popover>
      </InPane>
    )
    pane().dataset.theme = 'ocean-dark'
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(screen.getByRole('dialog').getAttribute('data-theme')).toBe(
      'ocean-light'
    )
  })

  it('follows the pane through the hidden anchor', async () => {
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
    pane().dataset.theme = 'ocean-dark'
    await waitFor(() =>
      expect(themeOf(screen.getByRole('dialog'))).toBe('ocean-dark')
    )
  })
  it('keeps following the pane when an inline callback ref re-renders a triggerless overlay', async () => {
    document.documentElement.dataset.theme = 'light'
    const nodes: (HTMLDivElement | null)[] = []
    const Controlled = ({ count }: { count: number }) => (
      <InPane theme="dark">
        <Modal open>
          <ModalContent
            aria-describedby={undefined}
            ref={node => {
              nodes.push(node)
            }}
          >
            <ModalTitle>Title {count}</ModalTitle>
          </ModalContent>
        </Modal>
      </InPane>
    )
    const { rerender } = render(<Controlled count={1} />)
    rerender(<Controlled count={2} />)
    const dialog = screen.getByRole('dialog')
    expect(nodes[nodes.length - 1]).toBe(dialog)
    pane().dataset.theme = 'ocean-dark'
    await waitFor(() => expect(themeOf(dialog)).toBe('ocean-dark'))
    expect(document.querySelector('[data-quantum-theme-anchor]')).toBeNull()
  })

  it('follows the pane after a triggerless overlay is closed and reopened', async () => {
    document.documentElement.dataset.theme = 'light'
    const Controlled = ({ open }: { open: boolean }) => (
      <InPane theme="dark">
        <Modal open={open}>
          <ModalContent aria-describedby={undefined}>
            <ModalTitle>Title</ModalTitle>
          </ModalContent>
        </Modal>
      </InPane>
    )
    const { rerender } = render(<Controlled open />)
    rerender(<Controlled open={false} />)
    rerender(<Controlled open />)
    expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
    pane().dataset.theme = 'ocean-dark'
    await waitFor(() =>
      expect(themeOf(screen.getByRole('dialog'))).toBe('ocean-dark')
    )
  })
})

describe('a triggerless overlay rendered straight into a shadow root', () => {
  const Controlled = ({
    open,
    count = 0
  }: {
    open: boolean
    count?: number
  }) => (
    <Modal open={open}>
      <ModalContent aria-describedby={undefined} ref={() => {}}>
        <ModalTitle>Title {count}</ModalTitle>
      </ModalContent>
    </Modal>
  )

  const renderInShadow = (ui: React.ReactElement) => {
    const shadowHost = document.createElement('div')
    document.body.append(shadowHost)
    const shadow = shadowHost.attachShadow({ mode: 'open' })
    const view = render(ui, {
      container: shadow as unknown as HTMLElement,
      baseElement: document.body
    })
    return { shadow, ...view }
  }

  it('keeps the anchor across re-renders while open and removes it on close', () => {
    const { shadow, rerender } = renderInShadow(<Controlled open />)
    const anchor = () => shadow.querySelector('[data-quantum-theme-anchor]')
    expect(anchor()).not.toBeNull()
    rerender(<Controlled open count={1} />)
    expect(anchor()).not.toBeNull()
    rerender(<Controlled open={false} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(anchor()).toBeNull()
    rerender(<Controlled open />)
    expect(anchor()).not.toBeNull()
  })
})

describe('overlays as the last child of a ButtonGroup', () => {
  it('leave the Popover trigger as the last child', () => {
    document.documentElement.dataset.theme = 'light'
    render(
      <InPane theme="dark">
        <ButtonGroup data-testid="group">
          <Button>Save</Button>
          <Popover defaultOpen>
            <PopoverTrigger asChild>
              <Button>More</Button>
            </PopoverTrigger>
            <PopoverContent aria-label="More options">Body</PopoverContent>
          </Popover>
        </ButtonGroup>
      </InPane>
    )
    const group = screen.getByTestId('group')
    expect(group.lastElementChild).toBe(
      screen.getByRole('button', { name: 'More' })
    )
    expect(group.children).toHaveLength(2)
    expect(themeOf(screen.getByRole('dialog'))).toBe('dark')
  })

  it('leave the Select trigger as the last child', () => {
    document.documentElement.dataset.theme = 'dark'
    render(
      <InPane theme="light">
        <ButtonGroup data-testid="group">
          <Button>Save</Button>
          <Select defaultOpen>
            <SelectTrigger aria-label="Difficulty">
              <SelectValue placeholder="Pick one" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
            </SelectContent>
          </Select>
        </ButtonGroup>
      </InPane>
    )
    const group = screen.getByTestId('group')
    expect(group.lastElementChild).toBe(
      screen.getByRole('combobox', { name: 'Difficulty', hidden: true })
    )
    expect(group.children).toHaveLength(2)
    expect(themeOf(screen.getByRole('listbox'))).toBe('light')
  })
})
