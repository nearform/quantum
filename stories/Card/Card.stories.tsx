import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Card, CardDescription, CardTitle, SelectableCard } from '@/index'
import {
  LongContentFrame,
  overflowingElements,
  longTitle,
  longUrl,
  longWord
} from '../longContent'

import {
  CardDemo,
  CardStates,
  FilledCardDemo,
  LinkCardDemo,
  SelectableCardDemo,
  SwitchCardDemo
} from './Card.example'

const meta = {
  title: 'Components/Card',
  component: CardDemo,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    variant: {
      options: ['outline', 'filled'],
      control: 'inline-radio'
    },
    interactive: { control: 'boolean' },
    selected: { control: 'boolean' }
  }
} satisfies Meta<typeof CardDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    variant: 'outline'
  }
}

export const Filled: Story = {
  render: () => <FilledCardDemo />
}

export const States: Story = {
  render: () => <CardStates />
}

export const AsLink: Story = {
  render: () => <LinkCardDemo />
}

export const Selectable: Story = {
  render: () => <SelectableCardDemo />
}

export const WithSwitch: Story = {
  render: () => <SwitchCardDemo />
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame>
      <Card className="w-full">
        <CardTitle>{longTitle}</CardTitle>
        <CardDescription>
          Attached: {longWord}.pdf, shared from {longUrl}
        </CardDescription>
      </Card>
      <SelectableCard
        className="w-full"
        title={longTitle}
        description={longUrl}
      />
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
  }
}
