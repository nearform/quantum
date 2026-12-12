import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { LongContentFrame, overflowingElements, longWord } from '../longContent'
import * as React from 'react'

import { BackLink } from '@/index'

const meta = {
  title: 'Components/BackLink',
  component: BackLink,
  parameters: {
    layout: 'centered'
  },
  args: {
    href: '#',
    children: 'Back'
  },
  argTypes: {
    onClick: {
      action: 'clicked'
    },
    size: {
      options: ['md', 'sm'],
      control: { type: 'radio' }
    },
    children: { control: 'text' }
  }
} satisfies Meta<typeof BackLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: {
    size: 'sm'
  }
}

export const CustomLabel: Story = {
  args: {
    children: 'Back to results'
  }
}

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }
>(({ to, children, ...props }, ref) => (
  <a ref={ref} href={to} {...props}>
    {children}
  </a>
))
RouterLink.displayName = 'RouterLink'

export const AsChild: Story = {
  args: {
    asChild: true,
    children: <RouterLink to="#">Back to Main Page</RouterLink>
  },
  argTypes: {
    children: { control: false }
  }
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame>
      <BackLink href="#">Back to {longWord}</BackLink>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
  }
}
