/**
 * @jest-environment jsdom
 */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest
} from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  AppHeader,
  AppHeaderLink,
  AppHeaderMenuButton,
  AppHeaderMobileMenu
} from '../src/components/AppHeader'
import {
  WebsiteHeader,
  WebsiteHeaderLink,
  WebsiteHeaderMenuButton,
  WebsiteHeaderMobileMenu
} from '../src/components/WebsiteHeader'
import { resetUnlinkedMenuWarnings } from '../src/lib/mobileMenu'

const headers = [
  [
    'AppHeader',
    AppHeader,
    AppHeaderMenuButton,
    AppHeaderMobileMenu,
    AppHeaderLink
  ],
  [
    'WebsiteHeader',
    WebsiteHeader,
    WebsiteHeaderMenuButton,
    WebsiteHeaderMobileMenu,
    WebsiteHeaderLink
  ]
] as const

describe.each(headers)(
  '%s mobile menu',
  (_, Header, MenuButton, MobileMenu, Link) => {
    const Demo = ({ initialOpen = false }: { initialOpen?: boolean }) => {
      const [open, setOpen] = React.useState(initialOpen)
      const menuId = React.useId()
      return (
        <>
          <Header>
            <MenuButton open={open} onOpenChange={setOpen} menuId={menuId} />
          </Header>
          <MobileMenu id={menuId} open={open} onOpenChange={setOpen}>
            <Link href="#a">Dashboard</Link>
            <Link href="#b">Projects</Link>
          </MobileMenu>
        </>
      )
    }

    const toggle = () => screen.getByRole('button', { name: /menu/i })

    it('opens and closes from the toggle through onOpenChange', async () => {
      const user = userEvent.setup()
      render(<Demo />)

      await user.click(toggle())
      expect(toggle().getAttribute('aria-expanded')).toBe('true')
      expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy()

      await user.click(toggle())
      expect(toggle().getAttribute('aria-expanded')).toBe('false')
      expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull()
    })

    it('points aria-controls at the menu panel id', async () => {
      const user = userEvent.setup()
      render(<Demo />)

      await user.click(toggle())
      const menu = screen.getByRole('link', {
        name: 'Dashboard'
      }).parentElement!

      expect(menu.id).not.toBe('')
      expect(toggle().getAttribute('aria-controls')).toBe(menu.id)
    })

    it('closes on Escape from inside the menu and returns focus to the toggle', async () => {
      const user = userEvent.setup()
      render(<Demo />)

      toggle().focus()
      await user.keyboard('{Enter}')
      await user.tab()
      expect(document.activeElement).toBe(
        screen.getByRole('link', { name: 'Dashboard' })
      )

      await user.keyboard('{Escape}')

      expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull()
      expect(toggle().getAttribute('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(toggle())
    })

    it('closes on Escape when focus is on the open toggle', async () => {
      const user = userEvent.setup()
      render(<Demo initialOpen />)

      toggle().focus()
      await user.keyboard('{Escape}')

      expect(toggle().getAttribute('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(toggle())
    })

    it('still calls the consumer onClick and onKeyDown handlers', async () => {
      const user = userEvent.setup()
      const onClick = jest.fn()
      const onKeyDown = jest.fn()
      const onOpenChange = jest.fn()
      render(
        <>
          <MenuButton open onClick={onClick} onOpenChange={onOpenChange} />
          <MobileMenu open onKeyDown={onKeyDown} onOpenChange={onOpenChange}>
            <Link href="#a">Dashboard</Link>
          </MobileMenu>
        </>
      )

      await user.click(toggle())
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenLastCalledWith(false)

      screen.getByRole('link', { name: 'Dashboard' }).focus()
      await user.keyboard('{Escape}')
      expect(onKeyDown).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenCalledTimes(2)
    })

    it('lets the consumer cancel the toggle with preventDefault', async () => {
      const user = userEvent.setup()
      const onOpenChange = jest.fn()
      render(
        <MenuButton
          onClick={event => event.preventDefault()}
          onOpenChange={onOpenChange}
        />
      )

      await user.click(toggle())
      expect(onOpenChange).not.toHaveBeenCalled()
    })

    it('leaves Escape alone when no onOpenChange is passed', async () => {
      const user = userEvent.setup()
      render(
        <MobileMenu open>
          <Link href="#a">Dashboard</Link>
        </MobileMenu>
      )

      screen.getByRole('link', { name: 'Dashboard' }).focus()
      await user.keyboard('{Escape}')
      expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy()
    })

    describe('unlinked menu warning', () => {
      let error: jest.Spied<typeof console.error>

      beforeEach(() => {
        resetUnlinkedMenuWarnings()
        error = jest.spyOn(console, 'error').mockImplementation(() => {})
      })

      afterEach(() => {
        error.mockRestore()
      })

      const warnings = () =>
        error.mock.calls.filter(call =>
          String(call[0]).includes('`onOpenChange` was passed without')
        )

      it('logs when the menu button gets onOpenChange without menuId', () => {
        render(<MenuButton onOpenChange={() => {}} />)
        expect(warnings()).toHaveLength(1)
        expect(String(warnings()[0][0])).toContain('`menuId`')
      })

      it('logs when the open mobile menu gets onOpenChange without id', () => {
        render(<MobileMenu open onOpenChange={() => {}} />)
        expect(warnings()).toHaveLength(1)
        expect(String(warnings()[0][0])).toContain('`id`')
      })

      it('logs once for each component when both are unlinked', () => {
        render(
          <React.StrictMode>
            <MenuButton open onOpenChange={() => {}} />
            <MobileMenu open onOpenChange={() => {}} />
          </React.StrictMode>
        )
        const messages = warnings().map(call => String(call[0]))
        expect(messages).toHaveLength(2)
        expect(messages.some(m => m.includes('`menuId`'))).toBe(true)
        expect(messages.some(m => m.includes('`id`.'))).toBe(true)
      })

      it('logs only once across later re-renders', async () => {
        const { rerender } = render(
          <MenuButton open={false} onOpenChange={() => {}} />
        )
        await Promise.resolve()
        rerender(<MenuButton open onOpenChange={() => {}} />)
        await Promise.resolve()
        rerender(<MenuButton open={false} onOpenChange={() => {}} />)
        expect(warnings()).toHaveLength(1)
      })

      it('stays quiet when the button is linked with aria-controls', () => {
        render(
          <>
            <MenuButton open onOpenChange={() => {}} aria-controls="menu" />
            <MobileMenu id="menu" open onOpenChange={() => {}} />
          </>
        )
        expect(warnings()).toHaveLength(0)
        expect(screen.getByRole('button').getAttribute('aria-controls')).toBe(
          'menu'
        )
      })

      it('stays quiet when the ids are paired', () => {
        render(<Demo initialOpen />)
        expect(warnings()).toHaveLength(0)
      })

      it('stays quiet without onOpenChange', () => {
        render(
          <>
            <MenuButton />
            <MobileMenu open />
          </>
        )
        expect(warnings()).toHaveLength(0)
      })
    })
  }
)
