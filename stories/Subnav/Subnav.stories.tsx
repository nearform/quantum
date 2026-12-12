import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import {
  LongContentFrame,
  overflowingElements,
  longUrl,
  longWord
} from '../longContent'

import {
  Subnav,
  SubnavHeading,
  SubnavItem,
  SubnavLink,
  SubnavList
} from '@/index'

const meta = {
  title: 'Components/Subnav',
  component: Subnav,
  parameters: {
    layout: 'centered'
  }
} satisfies Meta<typeof Subnav>

export default meta
type Story = StoryObj<typeof meta>

const links = [
  'Overview',
  'Getting started',
  'Installation',
  'Theming',
  'Dark mode',
  'Accessibility',
  'Changelog'
]

export const Default: Story = {
  render: args => (
    <Subnav className="w-52 px-6 py-8" {...args}>
      <SubnavHeading>Sub nav heading</SubnavHeading>
      <SubnavList>
        {links.map(link => (
          <SubnavItem key={link}>
            <SubnavLink href="#">{link}</SubnavLink>
          </SubnavItem>
        ))}
      </SubnavList>
    </Subnav>
  )
}

export const WithActiveLink: Story = {
  render: args => (
    <Subnav className="w-52 px-6 py-8" {...args}>
      <SubnavHeading>Sub nav heading</SubnavHeading>
      <SubnavList>
        {links.map((link, index) => (
          <SubnavItem key={link}>
            <SubnavLink href="#" active={index === 2}>
              {link}
            </SubnavLink>
          </SubnavItem>
        ))}
      </SubnavList>
    </Subnav>
  )
}

export const WithoutHeading: Story = {
  args: {
    'aria-label': 'Documentation'
  },
  render: args => (
    <Subnav className="w-52 px-6 py-8" {...args}>
      <SubnavList>
        {links.slice(0, 4).map(link => (
          <SubnavItem key={link}>
            <SubnavLink href="#">{link}</SubnavLink>
          </SubnavItem>
        ))}
      </SubnavList>
    </Subnav>
  )
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame>
      <Subnav className="w-full p-4">
        <SubnavHeading>{longWord}</SubnavHeading>
        <SubnavList>
          <SubnavItem>
            <SubnavLink href="#" active>
              {longUrl}
            </SubnavLink>
          </SubnavItem>
          <SubnavItem>
            <SubnavLink href="#">Overview</SubnavLink>
          </SubnavItem>
        </SubnavList>
      </Subnav>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
  }
}
