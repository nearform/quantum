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
