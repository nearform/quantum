import { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'

import {
  AppHeaderDemo,
  AppHeaderTwoUnpairedMenusDemo,
  AppHeaderWithoutMobileMenuDemo
} from './AppHeader.example'

const meta = {
  title: 'Components/App Header',
  component: AppHeaderDemo,
  parameters: {
    layout: 'fullscreen'
  }
} satisfies Meta<typeof AppHeaderDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutMobileMenu: Story = {
  render: () => AppHeaderWithoutMobileMenuDemo()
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

export const TwoUnpairedMenusKeyboard: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => AppHeaderTwoUnpairedMenusDemo(),
  play: async ({ canvas, userEvent }) => {
    const first = within(canvas.getByRole('region', { name: 'First' }))
    const second = within(canvas.getByRole('region', { name: 'Second' }))
    const firstToggle = first.getByRole('button', { name: 'Open menu' })
    const secondToggle = second.getByRole('button', { name: 'Open menu' })

    await userEvent.click(firstToggle)
    await userEvent.click(secondToggle)
    await expect(firstToggle).toHaveAttribute('aria-expanded', 'true')
    await expect(secondToggle).toHaveAttribute('aria-expanded', 'true')

    first.getByRole('link', { name: 'Projects' }).focus()
    await userEvent.keyboard('{Escape}')
    await expect(firstToggle).toHaveAttribute('aria-expanded', 'false')
    await expect(firstToggle).toHaveFocus()
  }
}

export const UnpairedMenuOpenedByCode: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => AppHeaderTwoUnpairedMenusDemo({ secondOpen: true }),
  play: async ({ canvas, userEvent }) => {
    const first = within(canvas.getByRole('region', { name: 'First' }))
    const second = within(canvas.getByRole('region', { name: 'Second' }))
    const firstToggle = first.getByRole('button', { name: 'Open menu' })
    await userEvent.click(firstToggle)
    await expect(firstToggle).toHaveAttribute('aria-expanded', 'true')

    const secondToggle = second.getByRole('button', { name: 'Close menu' })
    second.getByRole('link', { name: 'Projects' }).focus()
    await userEvent.keyboard('{Escape}')
    await expect(secondToggle).toHaveAttribute('aria-expanded', 'false')
    await expect(firstToggle).not.toHaveFocus()
  }
}
