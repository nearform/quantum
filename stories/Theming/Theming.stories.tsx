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

const LIGHT_HALO = 'rgb(232, 240, 255)'
const LIGHT_EDGE = 'rgb(22, 107, 255)'
const OVERRIDE = 'rgb(255, 0, 0)'

export const OverriddenColourReachesFocusRing: Story = {
  render: () => (
    <div className="flex gap-4 p-4">
      <Button>Default</Button>
      <div style={{ '--color-focus-ring-halo': OVERRIDE } as CSSProperties}>
        <Button>Overridden</Button>
      </div>
      <div style={{ '--color-brandBlue-10': OVERRIDE } as CSSProperties}>
        <Button>Palette</Button>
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
    const paletteRing = await ringOf('Palette')

    await expect(defaultRing).toContain(LIGHT_HALO)
    await expect(overriddenRing).toContain(OVERRIDE)
    await expect(overriddenRing).not.toContain(LIGHT_HALO)
    await expect(paletteRing).toContain(LIGHT_HALO)
    await expect(paletteRing).not.toContain(OVERRIDE)
    ;(document.activeElement as HTMLElement).blur()
  }
}

const fillOf = (canvasElement: HTMLElement, name: string) =>
  getComputedStyle(within(canvasElement).getByRole('button', { name }))
    .backgroundColor

export const DataThemeSelectsTheTheme: Story = {
  globals: { scheme: 'light', theme: 'single' },
  render: () => (
    <div className="flex gap-4 p-4">
      <Button variant="secondary">Default</Button>
      <div data-theme="dark" className="bg-background p-2">
        <Button variant="secondary">Attribute</Button>
        <div data-theme="light" className="bg-background p-2">
          <Button variant="secondary">Nested light</Button>
        </div>
      </div>
      <div className="dark bg-background p-2">
        <Button variant="secondary">Class</Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const light = fillOf(canvasElement, 'Default')
    const dark = fillOf(canvasElement, 'Attribute')

    await expect(dark).not.toBe(light)
    await expect(fillOf(canvasElement, 'Class')).toBe(light)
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
        --color-button-primary-foreground: #ffffff;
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

const RED = 'rgb(255, 0, 0)'
const MAROON = 'rgb(153, 0, 0)'
const BLUE = 'rgb(0, 0, 255)'
const LIME = 'rgb(0, 255, 0)'
const YELLOW = 'rgb(255, 255, 0)'
const WHITE = 'rgb(255, 255, 255)'

const focusRingOf = async (canvasElement: HTMLElement, name: string) => {
  const button = within(canvasElement).getByRole('button', { name })
  while (document.activeElement !== button) await userEvent.tab()
  return getComputedStyle(button).boxShadow
}

export const OverridesScopedToEachTheme: Story = {
  globals: { scheme: 'dark', theme: 'single' },
  render: () => (
    <>
      <style>{`:root:not([data-theme]), [data-theme='light'] {
        --color-button-primary: ${MAROON};
        --color-button-primary-foreground: ${WHITE};
        --color-foreground: ${MAROON};
        --color-focus-ring-edge: ${LIME};
      }
      [data-theme='dark'] {
        --color-button-primary: ${YELLOW};
      }`}</style>
      <div data-theme="dark" className="bg-background p-4 text-foreground">
        <p className="quantum-reset font-sans leading-6">Dark text</p>
        <Button>Dark</Button>
        <div data-theme="light" className="bg-background p-4 text-foreground">
          <p className="quantum-reset font-sans leading-6">Light text</p>
          <Button>Light pane</Button>
        </div>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const colourOf = (text: string) =>
      getComputedStyle(within(canvasElement).getByText(text)).color

    await expect(fillOf(canvasElement, 'Dark')).toBe(YELLOW)
    await expect(fillOf(canvasElement, 'Light pane')).toBe(MAROON)
    await expect(colourOf('Light text')).toBe(MAROON)
    await expect(colourOf('Dark text')).not.toBe(MAROON)

    const darkRing = await focusRingOf(canvasElement, 'Dark')
    const lightRing = await focusRingOf(canvasElement, 'Light pane')

    await expect(darkRing).toContain(WHITE)
    await expect(darkRing).not.toContain(LIME)
    await expect(lightRing).toContain(LIME)
    ;(document.activeElement as HTMLElement).blur()
  }
}

export const FocusRingEdgeFollowsItsScope: Story = {
  globals: { scheme: 'light', theme: 'single' },
  render: () => (
    <>
      <style>{`[data-theme='ocean'] {
        color-scheme: light;
        --color-background: #ffffff;
        --color-button-primary-foreground: #ffffff;
        --color-button-primary: #0b5c7a;
        --color-focus-ring-edge: ${BLUE};
      }`}</style>
      <div className="flex gap-4 p-4">
        <Button>Default</Button>
        <div data-theme="ocean" className="flex gap-4 bg-background p-4">
          <Button>Ocean</Button>
          <div style={{ '--color-focus-ring-edge': RED } as CSSProperties}>
            <Button>Inline</Button>
          </div>
        </div>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const defaultRing = await focusRingOf(canvasElement, 'Default')
    const oceanRing = await focusRingOf(canvasElement, 'Ocean')
    const inlineRing = await focusRingOf(canvasElement, 'Inline')

    await expect(defaultRing).toContain(LIGHT_EDGE)
    await expect(oceanRing).toContain(BLUE)
    await expect(oceanRing).toContain(LIGHT_HALO)
    await expect(inlineRing).toContain(RED)
    await expect(inlineRing).not.toContain(BLUE)
    ;(document.activeElement as HTMLElement).blur()
  }
}

export const FocusRingHaloFollowsItsScope: Story = {
  globals: { scheme: 'light', theme: 'single' },
  render: () => (
    <>
      <style>{`[data-theme='ocean'] {
        color-scheme: light;
        --color-background: #ffffff;
        --color-button-primary-foreground: #ffffff;
        --color-button-primary: #0b5c7a;
        --color-focus-ring-halo: ${BLUE};
      }`}</style>
      <div className="flex gap-4 p-4">
        <Button>Default</Button>
        <div data-theme="ocean" className="flex gap-4 bg-background p-4">
          <Button>Ocean</Button>
          <div style={{ '--color-focus-ring-halo': RED } as CSSProperties}>
            <Button>Inline</Button>
          </div>
        </div>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const defaultRing = await focusRingOf(canvasElement, 'Default')
    const oceanRing = await focusRingOf(canvasElement, 'Ocean')
    const inlineRing = await focusRingOf(canvasElement, 'Inline')

    await expect(defaultRing).toContain(LIGHT_HALO)
    await expect(oceanRing).toContain(BLUE)
    await expect(oceanRing).not.toContain(LIGHT_HALO)
    await expect(oceanRing).toContain(LIGHT_EDGE)
    await expect(inlineRing).toContain(RED)
    await expect(inlineRing).not.toContain(BLUE)
    ;(document.activeElement as HTMLElement).blur()
  }
}
