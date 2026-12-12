import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import {
  LongContentFrame,
  overflowingElements,
  longUrl,
  longWord
} from '../longContent'

import { BsDiagram2, BsFileEarmarkPlus, BsPeople, BsStar } from '@/assets'
import { Stat, Stats } from '@/index'

const meta = {
  title: 'Components/Stats',
  component: Stat,
  parameters: {
    layout: 'centered'
  },
  args: {
    icon: BsPeople,
    label: 'Stat',
    value: 20
  },
  argTypes: {
    icon: { control: false },
    label: { control: 'text' },
    value: { control: 'text' }
  },
  render: args => (
    <Stats>
      <Stat {...args} />
    </Stats>
  )
} satisfies Meta<typeof Stat>

export default meta
type Story = StoryObj<typeof meta>

const wrappedValues = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('dt, dd'))
    .filter(
      part =>
        part.getBoundingClientRect().height >
        parseFloat(getComputedStyle(part).lineHeight) * 1.5
    )
    .map(part => part.textContent)

const truncatedParts = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('[data-truncate]'))
    .filter(part => part.scrollWidth > part.clientWidth)
    .map(part => part.textContent)

const valuesStayOnOneLine: Story['play'] = async ({ canvasElement }) => {
  await expect(wrappedValues(canvasElement)).toEqual([])
}

export const Default: Story = {
  play: valuesStayOnOneLine
}

export const Group: Story = {
  render: () => (
    <Stats>
      <Stat icon={BsPeople} label="Contributors" value={20} />
      <Stat icon={BsFileEarmarkPlus} label="Used by" value={6} />
      <Stat icon={BsStar} label="Stars" value={7} />
      <Stat icon={BsDiagram2} label="Fork" value={3} />
    </Stats>
  ),
  play: valuesStayOnOneLine
}

export const WithoutIcon: Story = {
  args: {
    icon: undefined,
    label: 'Downloads',
    value: '1.2k'
  },
  play: valuesStayOnOneLine
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame className="">
      <Stats>
        <Stat icon={BsPeople} label={longWord} value={20} />
        <Stat icon={BsDiagram2} label={longUrl} value="1,234" />
        <Stat
          icon={BsStar}
          label="Plan"
          value="Unlimited seats (enterprise plan, billed annually in advance)"
        />
        <Stat icon={BsFileEarmarkPlus} label="Docs" value={longUrl} />
      </Stats>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
    await expect(wrappedValues(canvasElement)).toEqual([])
    await expect(truncatedParts(canvasElement)).toEqual([
      longUrl,
      'Unlimited seats (enterprise plan, billed annually in advance)',
      longUrl
    ])
  }
}
