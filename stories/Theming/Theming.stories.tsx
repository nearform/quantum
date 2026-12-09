import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '@/index'

const meta = {
  title: 'Tests/Theming',
  tags: ['!dev', '!autodocs']
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const BRAND_GREEN = 'rgb(3, 229, 164)'
const OVERRIDE = 'rgb(255, 0, 0)'

export const OverriddenColourReachesFocusRing: Story = {
  render: () => (
    <div className="flex gap-4 p-4">
      <Button>Default</Button>
      <div style={{ '--color-brandGreen-100': OVERRIDE } as CSSProperties}>
        <Button>Overridden</Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const ringOf = async (name: string) => {
      const button = canvas.getByRole('button', { name })
      while (document.activeElement !== button) await userEvent.tab()
      return getComputedStyle(button).boxShadow
    }

    const defaultRing = await ringOf('Default')
    const overriddenRing = await ringOf('Overridden')

    await expect(defaultRing).toContain(BRAND_GREEN)
    await expect(overriddenRing).toContain(OVERRIDE)
    await expect(overriddenRing).not.toContain(BRAND_GREEN)
  }
}

const fillOf = (canvasElement: HTMLElement, name: string) =>
  getComputedStyle(within(canvasElement).getByRole('button', { name }))
    .backgroundColor

export const DataThemeSelectsTheTheme: Story = {
  globals: { scheme: 'light', theme: 'single' },
  render: () => (
    <div className="flex gap-4 p-4">
      <Button>Default</Button>
      <div data-theme="dark" className="bg-background p-2">
        <Button>Attribute</Button>
        <div data-theme="light" className="bg-background p-2">
          <Button>Nested light</Button>
        </div>
      </div>
      <div className="dark bg-background p-2">
        <Button>Class</Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const light = fillOf(canvasElement, 'Default')
    const dark = fillOf(canvasElement, 'Attribute')

    await expect(dark).not.toBe(light)
    await expect(fillOf(canvasElement, 'Class')).toBe(dark)
    await expect(fillOf(canvasElement, 'Nested light')).toBe(light)
    await expect(
      getComputedStyle(
        canvasElement.querySelector<HTMLElement>('[data-theme="dark"]')!
      ).colorScheme
    ).toBe('dark')
  }
}

const OCEAN = 'rgb(11, 92, 122)'

export const CustomThemeBlock: Story = {
  globals: { scheme: 'dark', theme: 'single' },
  render: () => (
    <>
      <style>{`[data-theme='ocean'] {
        color-scheme: light;
        --color-background: #ffffff;
        --color-foreground: #0b2530;
        --color-foreground-inverse: #ffffff;
        --color-button-primary: #0b5c7a;
      }`}</style>
      <div data-theme="ocean" className="bg-background p-4 text-foreground">
        <Button>Ocean</Button>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const scope = canvasElement.querySelector<HTMLElement>(
      '[data-theme="ocean"]'
    )!

    await expect(fillOf(canvasElement, 'Ocean')).toBe(OCEAN)
    await expect(getComputedStyle(scope).colorScheme).toBe('light')
    await expect(getComputedStyle(scope).backgroundColor).toBe(
      'rgb(255, 255, 255)'
    )
  }
}
