import { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import {
  WebsiteHeaderDemo,
  WebsiteHeaderWithoutMobileMenuDemo
} from './WebsiteHeader.example'

const meta = {
  title: 'Components/Website Header',
  component: WebsiteHeaderDemo,
  parameters: {
    layout: 'fullscreen'
  }
} satisfies Meta<typeof WebsiteHeaderDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutMobileMenu: Story = {
  render: () => WebsiteHeaderWithoutMobileMenuDemo()
}

export const MobileMenuKeyboard: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Open menu' })
    toggle.focus()
    await userEvent.keyboard('{Enter}')

    const menu = document.getElementById(toggle.getAttribute('aria-controls')!)
    await expect(menu).toBeVisible()

    await userEvent.tab()
    await expect(menu).toContainElement(document.activeElement as HTMLElement)

    await userEvent.keyboard('{Escape}')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveFocus()
  }
}

export const MobileMenuKeyboardWithoutIds: Story = {
  args: { linkMenu: false },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Open menu' })
    await expect(toggle).not.toHaveAttribute('aria-controls')
    toggle.focus()
    await userEvent.keyboard('{Enter}')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await userEvent.tab()
    await expect(toggle).not.toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveFocus()
  }
}
