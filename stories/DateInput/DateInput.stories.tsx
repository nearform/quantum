import type { Meta, StoryObj } from '@storybook/react-vite'
import { de } from 'date-fns/locale'
import { expect, screen } from 'storybook/test'

import { DateInputDemo as DateInput } from './DateInput.example'

const meta = {
  title: 'Form/DateInput',
  component: DateInput,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    variant: {
      options: ['primary', 'success'],
      control: 'inline-radio'
    },
    size: {
      options: ['sm', 'default', 'lg'],
      control: 'inline-radio',
      description: 'The height of the field: 36px, 40px or 48px'
    },
    format: {
      control: 'text',
      description: 'A date-fns format string for the typed and shown date'
    },
    value: { control: false },
    locale: { control: false },
    calendarProps: { control: false },
    min: { control: false },
    max: { control: false }
  }
} satisfies Meta<typeof DateInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    label: 'Date of birth'
  }
}

export const WithValue: Story = {
  parameters: { visual: { open: 'click' } },
  args: {
    label: 'Start date',
    value: new Date(2024, 5, 15)
  }
}

export const WithHelpText: Story = {
  args: {
    label: 'Start date',
    hint: 'The first day you are available'
  }
}

export const MinAndMax: Story = {
  parameters: { visual: { open: 'click' } },
  args: {
    label: 'Appointment',
    hint: 'Any day in June 2024',
    value: new Date(2024, 5, 10),
    min: new Date(2024, 5, 1),
    max: new Date(2024, 5, 30)
  }
}

export const CustomFormat: Story = {
  args: {
    label: 'Start date',
    format: 'yyyy-MM-dd',
    value: new Date(2024, 5, 15)
  }
}

export const Localised: Story = {
  args: {
    label: 'Startdatum',
    format: 'd. MMMM yyyy',
    formatHint: 'Zum Beispiel 15. Juni 2024',
    calendarLabel: 'Datum auswählen',
    invalidMessage: 'Geben Sie ein gültiges Datum ein',
    locale: de,
    value: new Date(2024, 5, 15)
  }
}

export const WithCalendarProps: Story = {
  args: {
    label: 'Start date',
    value: new Date(2024, 5, 15),
    calendarProps: { showWeekNumber: true, fixedWeeks: true }
  }
}

export const Error: Story = {
  args: {
    label: 'Date of birth',
    hint: 'Enter a date in the past',
    error: 'Date of birth must be in the past'
  }
}

export const Success: Story = {
  args: {
    label: 'Date of birth',
    variant: 'success',
    value: new Date(1990, 0, 1)
  }
}

export const Disabled: Story = {
  args: {
    label: 'Date of birth',
    disabled: true,
    value: new Date(1990, 0, 1)
  }
}

export const Small: Story = {
  args: {
    label: 'Date of birth',
    size: 'sm'
  }
}

export const Large: Story = {
  args: {
    label: 'Date of birth',
    size: 'lg'
  }
}

const phoneLandscape = {
  name: 'Phone landscape',
  styles: { width: '667px', height: '375px' },
  type: 'mobile'
} as const

export const ShortViewport: Story = {
  args: {
    label: 'Start date',
    value: new Date(2024, 5, 15),
    calendarProps: { showWeekNumber: true, fixedWeeks: true }
  },
  parameters: { viewport: { options: { phoneLandscape } } },
  globals: { viewport: { value: 'phoneLandscape' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Choose date' }))
    const dialog = await screen.findByRole('dialog', { name: 'Choose date' })
    const previous = await screen.findByRole('button', {
      name: /previous month/i
    })
    const overlay = dialog.getBoundingClientRect()
    const button = previous.getBoundingClientRect()
    await expect(overlay.top).toBeGreaterThanOrEqual(0)
    await expect(overlay.bottom).toBeLessThanOrEqual(window.innerHeight)
    await expect(button.top).toBeGreaterThanOrEqual(overlay.top)
    await expect(button.bottom).toBeLessThanOrEqual(overlay.bottom)
  }
}
