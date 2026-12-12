import type { Meta, StoryObj } from '@storybook/react-vite'

import { PasswordDemo as Password } from './Password.example'

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Form/Password',
  component: Password,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered'
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  argTypes: {
    size: {
      options: ['sm', 'default', 'lg'],
      control: 'inline-radio',
      description: 'The height of the field: 36px, 40px or 48px'
    },
    disabled: {
      options: [true, false, 'indeterminate'],
      control: { type: 'radio' }
    },
    className: {
      controle: 'text',
      description: 'Alter the className to change the style'
    }
  }
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
} satisfies Meta<typeof Password>

export default meta
type Story = StoryObj<typeof meta>

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
export const PasswordDefault: Story = {
  args: {
    label: 'Password'
  }
}

export const WithoutToggleMask: Story = {
  args: {
    value: 'secret',
    toggleMask: false,
    label: 'Password'
  }
}

export const Disabled: Story = {
  args: {
    value: 'secret',
    disabled: true,
    label: 'Password'
  }
}

export const Error: Story = {
  args: {
    label: 'Password',
    error: 'Password must be at least 12 characters'
  }
}

export const Small: Story = {
  args: {
    size: 'sm',
    label: 'Password'
  }
}

export const Large: Story = {
  args: {
    size: 'lg',
    label: 'Password'
  }
}
