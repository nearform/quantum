import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'

import { Badge, Button } from '@/index'

const meta = {
  title: 'Tests/Host page',
  tags: ['!dev', '!autodocs'],
  parameters: {
    resetIndependence: { disable: true },
    pointerCursor: { disable: true },
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            selector: '*:not([data-host-page] > button)'
          }
        ]
      }
    }
  }
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const KeepsBrowserDefaults: Story = {
  render: () => (
    <div data-host-page>
      <h1>Host heading</h1>
      <h2>Host subheading</h2>
      <p>Host paragraph.</p>
      <ul>
        <li>Host bullet</li>
      </ul>
      <button type="button">Host button</button>
      <Button>Quantum button</Button>
      <Badge>Quantum badge</Badge>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const host of canvasElement.querySelectorAll('[data-host-page]')) {
      const style = (selector: string) =>
        getComputedStyle(host.querySelector(selector)!)

      await expect(style('h1').fontSize).toBe('32px')
      await expect(style('h1').fontWeight).toBe('700')
      await expect(style('h2').marginTop).not.toBe('0px')
      await expect(style('p').marginTop).toBe('16px')
      await expect(style('ul').listStyleType).toBe('disc')
      await expect(style('ul').paddingLeft).toBe('40px')
      await expect(style(':scope > button').borderTopWidth).not.toBe('0px')
      await expect(getComputedStyle(host).boxSizing).toBe('content-box')

      const quantumButton = getComputedStyle(
        within(host as HTMLElement).getByRole('button', {
          name: 'Quantum button'
        })
      )
      await expect(quantumButton.fontFamily).toMatch(/Inter/)
      await expect(quantumButton.cursor).toBe('pointer')
    }
  }
}
