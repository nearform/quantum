import * as React from 'react'
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { setTheme, ThemeToggle } from '@/index'

const subscribeToPage = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  })
  return () => observer.disconnect()
}

const pageTheme = () =>
  document.documentElement.getAttribute('data-theme') ?? undefined

const Surface = ({ children }: { children: React.ReactNode }) => {
  const theme = React.useSyncExternalStore(subscribeToPage, pageTheme)
  const surface = React.useRef<HTMLDivElement>(null)
  const [inPane, setInPane] = React.useState(false)

  React.useLayoutEffect(() => {
    setInPane(surface.current?.closest('[data-color-pane]') != null)
  }, [])

  React.useEffect(
    () => () => {
      document.documentElement.removeAttribute('data-theme')
    },
    []
  )

  return (
    <div
      ref={surface}
      data-theme={inPane ? undefined : theme}
      className="box-border flex w-80 items-center justify-between gap-4 rounded-lg border border-border bg-background p-4 text-foreground"
    >
      <span className="font-sans text-sm">Page surface</span>
      {children}
    </div>
  )
}

const withSurface: Decorator = Story => (
  <Surface>
    <Story />
  </Surface>
)

const meta = {
  title: 'Utility/ThemeToggle',
  component: ThemeToggle,
  decorators: [withSurface],
  globals: { theme: 'single' },
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    variant: {
      control: 'radio',
      options: ['primary', 'secondary', 'tertiary', 'success', 'danger']
    },
    size: {
      control: 'radio',
      options: ['xs', 'sm', 'md', 'lg']
    },
    shape: {
      control: 'inline-radio',
      options: ['rounded', 'circle']
    }
  }
} satisfies Meta<typeof ThemeToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button')
    const surface = canvas.getByText('Page surface').parentElement!
    const background = () => getComputedStyle(surface).backgroundColor
    const before = button.getAttribute('aria-label')
    const startBackground = background()

    await expect(surface.dataset.theme).toBe(
      before === 'Use dark theme' ? 'light' : 'dark'
    )

    await userEvent.click(button)
    await expect(button.getAttribute('aria-label')).not.toBe(before)
    await expect(document.documentElement.dataset.theme).toBe(
      before === 'Use dark theme' ? 'dark' : 'light'
    )
    await expect(background()).not.toBe(startBackground)

    await userEvent.click(button)
    await expect(button.getAttribute('aria-label')).toBe(before)
    await expect(background()).toBe(startBackground)
  }
}

export const DarkToolbar: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { scheme: 'dark', theme: 'single' },
  play: async context => {
    await expect(document.body.dataset.theme).toBe('dark')
    await Default.play?.(context)
  }
}

export const OceanPair: Story = {
  args: {
    themes: ['ocean-light', 'ocean-dark'],
    light: 'ocean-light',
    dark: 'ocean-dark'
  },
  beforeEach: () => {
    const stored = localStorage.getItem('theme')
    setTheme('ocean-light')
    return () => {
      if (stored === null) localStorage.removeItem('theme')
      else localStorage.setItem('theme', stored)
    }
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button')
    const page = document.documentElement
    const surface = canvas.getByText('Page surface').parentElement!
    const background = () => getComputedStyle(surface).backgroundColor
    const lightBackground = background()

    await expect(page.dataset.theme).toBe('ocean-light')
    await expect(button).toHaveAccessibleName('Use dark theme')

    await userEvent.click(button)
    await expect(page.dataset.theme).toBe('ocean-dark')
    await expect(button).toHaveAccessibleName('Use light theme')
    await expect(background()).not.toBe(lightBackground)

    await userEvent.click(button)
    await expect(page.dataset.theme).toBe('ocean-light')
    await expect(background()).toBe(lightBackground)
  }
}

export const Circle: Story = {
  args: {
    shape: 'circle'
  }
}

export const Sizes: Story = {
  render: props => (
    <div className="flex items-center gap-2">
      <ThemeToggle {...props} size="xs" />
      <ThemeToggle {...props} size="sm" />
      <ThemeToggle {...props} size="md" />
      <ThemeToggle {...props} size="lg" />
    </div>
  )
}
