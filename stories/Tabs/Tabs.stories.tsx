import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from '@/index'
import { LongContentFrame, overflowingElements, longWord } from '../longContent'

import { TabsDemo, TabsStates } from './Tabs.example'

const meta = {
  title: 'Components/Tabs',
  component: TabsDemo,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    orientation: {
      options: ['horizontal', 'vertical'],
      control: 'inline-radio'
    },
    size: {
      options: ['md', 'sm'],
      control: 'inline-radio'
    },
    activationMode: {
      options: ['automatic', 'manual'],
      control: 'inline-radio'
    },
    withCount: { control: 'boolean' },
    withIcons: { control: 'boolean' },
    withDisabled: { control: 'boolean' }
  }
} satisfies Meta<typeof TabsDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal'
  }
}

export const Vertical: Story = {
  args: {
    orientation: 'vertical'
  }
}

export const Small: Story = {
  args: {
    size: 'sm'
  }
}

export const WithCount: Story = {
  args: {
    withCount: true
  }
}

export const WithIcons: Story = {
  args: {
    withIcons: true
  }
}

export const Disabled: Story = {
  args: {
    withDisabled: true
  }
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TabsStates size="md" />
      <TabsStates size="sm" />
    </div>
  )
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame className="">
      <Tabs defaultValue="long">
        <TabsList aria-label="Long tab labels">
          <TabsTrigger value="long" count={12}>
            {longWord}
          </TabsTrigger>
          <TabsTrigger value="short">Inbox {5}</TabsTrigger>
          <TabsTrigger value="element">
            <span>Notifications and alerts</span>
            <Badge>3</Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="long" className="p-4 text-sm">
          The long panel.
        </TabsContent>
        <TabsContent value="short" className="p-4 text-sm">
          The overview panel.
        </TabsContent>
        <TabsContent value="element" className="p-4 text-sm">
          The notifications panel.
        </TabsContent>
      </Tabs>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
  }
}
