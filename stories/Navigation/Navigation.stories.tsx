import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import {
  LongContentFrame,
  overflowingElements,
  longTitle,
  longWord
} from '../longContent'

import { BsPeople } from '@/assets'
import { Navigation, NavigationLink } from '@/index'

const meta = {
  title: 'Components/Navigation',
  component: Navigation,
  parameters: {
    layout: 'padded'
  }
} satisfies Meta<typeof Navigation>

export default meta
type Story = StoryObj<typeof meta>

const links = ['General', 'Members', 'Plans', 'Billing']

export const Default: Story = {
  render: args => (
    <Navigation aria-label="Settings" {...args}>
      {links.map(link => (
        <NavigationLink key={link} href="#">
          {link}
        </NavigationLink>
      ))}
    </Navigation>
  )
}

export const WithActiveLink: Story = {
  render: args => (
    <Navigation aria-label="Settings" {...args}>
      {links.map((link, index) => (
        <NavigationLink key={link} href="#" active={index === 0}>
          {link}
        </NavigationLink>
      ))}
    </Navigation>
  )
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame className="">
      <Navigation>
        <NavigationLink href="#" active>
          {longWord}
        </NavigationLink>
        <NavigationLink href="#">
          <BsPeople className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
          Members
        </NavigationLink>
      </Navigation>
      <Navigation>
        <NavigationLink href="#">
          <span>{longTitle}</span>
        </NavigationLink>
      </Navigation>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
    const links = Array.from(canvasElement.querySelectorAll('a'))
    const heights = links.map(link => link.getBoundingClientRect().height)
    for (const link of links) {
      await expect(link.querySelector('[data-truncate]')).not.toBeNull()
    }
    await expect(new Set(heights).size).toBe(1)
  }
}
