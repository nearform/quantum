/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as RadioGroup from '@radix-ui/react-radio-group'
import * as Select from '@radix-ui/react-select'

import { Button } from '../src/components/Button'
import { HeroButton } from '../src/components/HeroButton'
import { IconButton } from '../src/components/IconButton'
import {
  Modal,
  ModalContent,
  ModalTitle,
  ModalTrigger
} from '../src/components/Modal'

type Handlers = {
  role?: React.AriaRole
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>
  onPointerEnter?: React.PointerEventHandler<HTMLButtonElement>
  'aria-disabled'?: boolean | 'true' | 'false'
}

const components = [
  ['Button', (props: Handlers) => <Button {...props}>Delete</Button>],
  [
    'IconButton',
    (props: Handlers) => <IconButton icon={<svg />} label="Delete" {...props} />
  ],
  [
    'HeroButton',
    (props: Handlers) => <HeroButton {...props}>Delete</HeroButton>
  ]
] as const

const classList = (element: HTMLElement) => Array.from(element.classList)

describe.each(components)('aria-disabled %s', (_name, Component) => {
  const setup = (props: Handlers = {}) => {
    const handlers = {
      onClick: jest.fn(),
      onKeyDown: jest.fn(),
      onPointerEnter: jest.fn()
    }
    render(
      <form onSubmit={event => event.preventDefault()}>
        <Component aria-disabled="true" {...handlers} {...props} />
      </form>
    )
    const button = props.role
      ? screen.getByRole(props.role)
      : screen.getByRole('button', { name: 'Delete' })
    return { button, handlers }
  }

  it('does not run onClick when hovered and clicked', async () => {
    const user = userEvent.setup()
    const { button, handlers } = setup()

    await user.hover(button)
    await user.click(button)

    expect(handlers.onPointerEnter).toHaveBeenCalledTimes(1)
    expect(handlers.onClick).not.toHaveBeenCalled()
  })

  it('prevents the default action of a click', () => {
    const { button } = setup()

    const click = createEvent.click(button)
    fireEvent(button, click)

    expect(click.defaultPrevented).toBe(true)
  })

  it.each(['{Enter}', ' '])(
    'does not run onClick or onKeyDown for %j',
    async key => {
      const user = userEvent.setup()
      const { button, handlers } = setup()

      button.focus()
      await user.keyboard(key)

      expect(handlers.onClick).not.toHaveBeenCalled()
      expect(handlers.onKeyDown).not.toHaveBeenCalled()
    }
  )

  it.each(['ArrowDown', 'ArrowUp'])(
    'passes %s to onKeyDown and keeps its default action',
    key => {
      const { button, handlers } = setup()

      const keyDown = createEvent.keyDown(button, { key })
      fireEvent(button, keyDown)

      expect(handlers.onKeyDown).toHaveBeenCalledTimes(1)
      expect(keyDown.defaultPrevented).toBe(false)
    }
  )

  it.each([
    ['aria-haspopup', 'menu'],
    ['role', 'combobox']
  ] as const)(
    'swallows ArrowDown on a popup trigger with %s',
    (attribute, value) => {
      const { button, handlers } = setup({ [attribute]: value } as Handlers)

      const keyDown = createEvent.keyDown(button, { key: 'ArrowDown' })
      fireEvent(button, keyDown)

      expect(handlers.onKeyDown).not.toHaveBeenCalled()
      expect(keyDown.defaultPrevented).toBe(true)
    }
  )

  it.each(['true', 'false'] as const)(
    'passes ArrowDown on for a disclosure with aria-expanded %s',
    expanded => {
      const { button, handlers } = setup({
        'aria-expanded': expanded
      } as Handlers)

      const keyDown = createEvent.keyDown(button, { key: 'ArrowDown' })
      fireEvent(button, keyDown)

      expect(handlers.onKeyDown).toHaveBeenCalledTimes(1)
      expect(keyDown.defaultPrevented).toBe(false)
    }
  )

  it('passes ArrowDown on when aria-haspopup is "false"', () => {
    const { button, handlers } = setup({
      'aria-haspopup': 'false'
    } as Handlers)

    fireEvent.keyDown(button, { key: 'ArrowDown' })

    expect(handlers.onKeyDown).toHaveBeenCalledTimes(1)
  })

  it('still passes other keys to onKeyDown', async () => {
    const user = userEvent.setup()
    const { button, handlers } = setup()

    button.focus()
    await user.keyboard('{Escape}')

    expect(handlers.onKeyDown).toHaveBeenCalledTimes(1)
  })

  it('does not run onPointerDown, onMouseDown or onAuxClick', () => {
    const onPointerDown = jest.fn()
    const onMouseDown = jest.fn()
    const onAuxClick = jest.fn()
    render(
      <Component
        aria-disabled="true"
        {...({ onPointerDown, onMouseDown, onAuxClick } as Handlers)}
      />
    )
    const button = screen.getByRole('button', { name: 'Delete' })

    fireEvent.pointerDown(button)
    fireEvent.mouseDown(button)
    fireEvent(button, new MouseEvent('auxclick', { bubbles: true, button: 1 }))

    expect(onPointerDown).not.toHaveBeenCalled()
    expect(onMouseDown).not.toHaveBeenCalled()
    expect(onAuxClick).not.toHaveBeenCalled()
  })

  it('does not let a click reach a clickable ancestor', async () => {
    const user = userEvent.setup()
    const onRowClick = jest.fn()
    render(
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a clickable row is the case under test
      <div onClick={onRowClick}>
        <Component aria-disabled="true" />
      </div>
    )

    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it.each([
    ['does not open', true],
    ['still opens', false]
  ] as const)(
    '%s a DropdownMenu trigger when aria-disabled is %j',
    async (_outcome, ariaDisabled) => {
      const user = userEvent.setup()
      render(
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Component aria-disabled={ariaDisabled} />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content>
              <DropdownMenu.Item>Confirm</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )
      const trigger = screen.getByRole('button', { name: 'Delete' })

      await user.pointer({ keys: '[MouseLeft>]', target: trigger })
      if (!ariaDisabled) {
        expect(screen.getByRole('menu')).toBeTruthy()
        return
      }
      await user.pointer({ keys: '[/MouseLeft]', target: trigger })
      trigger.focus()
      await user.keyboard('{ArrowDown}')
      await user.keyboard('{ArrowUp}')

      expect(screen.queryByRole('menu')).toBeNull()
    }
  )

  it('does not open a Select trigger from the keyboard', async () => {
    Element.prototype.scrollIntoView ??= () => {}
    Element.prototype.hasPointerCapture ??= () => false
    const user = userEvent.setup()
    render(
      <Select.Root>
        <Select.Trigger asChild>
          <Component aria-disabled="true" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Content>
            <Select.Viewport>
              <Select.Item value="one">
                <Select.ItemText>One</Select.ItemText>
              </Select.Item>
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    )
    const trigger = screen.getByRole('combobox')

    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{ArrowUp}')

    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('stays focusable', async () => {
    const user = userEvent.setup()
    const { button } = setup()

    await user.tab()

    expect(document.activeElement).toBe(button)
  })

  it('accepts a boolean aria-disabled', async () => {
    const user = userEvent.setup()
    const { button, handlers } = setup({ 'aria-disabled': true })

    await user.click(button)

    expect(handlers.onClick).not.toHaveBeenCalled()
  })

  it.each([false, 'false'] as const)(
    'runs onClick when aria-disabled is %j',
    async value => {
      const user = userEvent.setup()
      const { button, handlers } = setup({ 'aria-disabled': value })

      await user.click(button)
      button.focus()
      await user.keyboard('{Enter}')

      expect(handlers.onClick).toHaveBeenCalledTimes(2)
    }
  )

  it('shows the default cursor rather than a pointer', () => {
    const { button } = setup()

    expect(classList(button)).toContain('aria-disabled:cursor-default')
  })
})

describe('aria-disabled tertiary', () => {
  it.each([
    ['Button', () => <Button variant="tertiary">Delete</Button>],
    [
      'IconButton',
      () => <IconButton variant="tertiary" icon={<svg />} label="Delete" />
    ]
  ] as const)(
    '%s keeps a transparent background on hover and press',
    (_name, renderButton) => {
      render(renderButton())
      const classes = classList(screen.getByRole('button'))

      expect(classes).toContain('aria-disabled:bg-transparent')
      expect(classes.filter(name => name.startsWith('dark:'))).toEqual([])
    }
  )
})

describe.each([
  ['Button', Button],
  ['HeroButton', HeroButton]
] as const)('aria-disabled asChild %s', (_name, Component) => {
  it('does not run the child onClick or onKeyDown', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const onKeyDown = jest.fn()
    const onChildClick = jest.fn()
    const onChildKeyDown = jest.fn()
    render(
      <Component asChild aria-disabled="true" onClick={onClick}>
        <a href="#pay" onClick={onChildClick} onKeyDown={onChildKeyDown}>
          Pay
        </a>
      </Component>
    )
    const link = screen.getByRole('link', { name: 'Pay' })

    await user.click(link)
    link.focus()
    await user.keyboard('{Enter}')

    expect(onClick).not.toHaveBeenCalled()
    expect(onChildClick).not.toHaveBeenCalled()
    expect(onChildKeyDown).not.toHaveBeenCalled()
    expect(onKeyDown).not.toHaveBeenCalled()
  })

  it('does not follow a middle-click, an href or a parent click', () => {
    const onAuxClick = jest.fn()
    const onRowClick = jest.fn()
    render(
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a clickable row is the case under test
      <div onClick={onRowClick} onAuxClick={onRowClick}>
        <Component asChild aria-disabled="true">
          <a href="/delete" onAuxClick={onAuxClick}>
            Delete
          </a>
        </Component>
      </div>
    )
    const link = screen.getByRole('link', { name: 'Delete' })

    const auxClick = new MouseEvent('auxclick', {
      bubbles: true,
      cancelable: true,
      button: 1
    })
    fireEvent(link, auxClick)
    fireEvent.click(link)

    expect(auxClick.defaultPrevented).toBe(true)
    expect(onAuxClick).not.toHaveBeenCalled()
    expect(onRowClick).not.toHaveBeenCalled()
    expect(link.getAttribute('href')).toBeNull()
    expect(link.tabIndex).toBe(0)
  })

  it('does not open a DropdownMenu trigger child', async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu.Root>
        <Component asChild aria-disabled="true">
          <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
        </Component>
        <DropdownMenu.Portal>
          <DropdownMenu.Content>
            <DropdownMenu.Item>Confirm</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    )
    const trigger = screen.getByRole('button', { name: 'Open' })

    await user.click(trigger)
    trigger.focus()
    await user.keyboard('{ArrowDown}')

    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('does not open a ModalTrigger', async () => {
    const user = userEvent.setup()
    render(
      <Modal>
        <Component asChild aria-disabled="true">
          <ModalTrigger>Open</ModalTrigger>
        </Component>
        <ModalContent>
          <ModalTitle>Dialog</ModalTitle>
        </ModalContent>
      </Modal>
    )
    const trigger = screen.getByRole('button', { name: 'Open' })

    await user.click(trigger)
    trigger.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('still opens a ModalTrigger when not aria-disabled', async () => {
    const user = userEvent.setup()
    render(
      <Modal>
        <Component asChild>
          <ModalTrigger>Open</ModalTrigger>
        </Component>
        <ModalContent>
          <ModalTitle>Dialog</ModalTitle>
        </ModalContent>
      </Modal>
    )

    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})

describe.each([
  ['Button', () => <Button aria-disabled="true">Free</Button>],
  [
    'IconButton',
    () => <IconButton aria-disabled="true" icon={<svg />} label="Free" />
  ],
  ['HeroButton', () => <HeroButton aria-disabled="true">Free</HeroButton>]
] as const)('aria-disabled %s in a roving focus group', (_name, renderItem) => {
  it('lets ArrowDown move focus to the next item', async () => {
    render(
      <RadioGroup.Root aria-label="Plan" orientation="vertical">
        <RadioGroup.Item value="free" asChild>
          {renderItem()}
        </RadioGroup.Item>
        <RadioGroup.Item value="pro">Pro</RadioGroup.Item>
      </RadioGroup.Root>
    )
    const [disabled, next] = screen.getAllByRole('radio')

    await act(async () => {
      disabled.focus()
      fireEvent.keyDown(disabled, { key: 'ArrowDown' })
      await new Promise(resolve => setTimeout(resolve))
    })

    expect(document.activeElement).toBe(next)
  })
})

describe.each([
  ['Button', () => <Button aria-disabled="true">More</Button>],
  [
    'IconButton',
    () => <IconButton aria-disabled="true" icon={<svg />} label="More" />
  ],
  ['HeroButton', () => <HeroButton aria-disabled="true">More</HeroButton>]
] as const)('aria-disabled %s as a submenu trigger', (_name, renderItem) => {
  it('lets ArrowDown move focus to the next menu item', async () => {
    render(
      <DropdownMenu.Root open>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content>
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger asChild>
                {renderItem()}
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent>
                  <DropdownMenu.Item>Nested</DropdownMenu.Item>
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>
            <DropdownMenu.Item>Rename</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    )
    const [disabled, next] = screen.getAllByRole('menuitem')

    await act(async () => {
      disabled.focus()
      fireEvent.keyDown(disabled, { key: 'ArrowDown' })
      await new Promise(resolve => setTimeout(resolve))
    })

    expect(disabled.getAttribute('aria-haspopup')).toBe('menu')
    expect(document.activeElement).toBe(next)
  })

  it('still does not open a root trigger placed inside a menu', async () => {
    render(
      <div role="menu" aria-label="Toolbar">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>{renderItem()}</DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content>
              <DropdownMenu.Item>Rename</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    )
    const trigger = screen.getByRole('button')

    await act(async () => {
      trigger.focus()
      fireEvent.keyDown(trigger, { key: 'ArrowDown' })
      await new Promise(resolve => setTimeout(resolve))
    })

    expect(screen.queryByRole('menuitem')).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })
})
