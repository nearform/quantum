import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen } from 'storybook/test'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/Popover'
import { Button, Link, SortAndShow, SortAndShowControl } from '@/index'
import { AppHeaderDemo } from '../AppHeader/AppHeader.example'
import { DateInputDemo } from '../DateInput/DateInput.example'
import { ModalFormDemo } from '../Modal/ModalForm.example'
import { ModalInfoDemo } from '../Modal/ModalInfo.example'
import { SelectDemo } from '../Select/Select.example'
import { SplitButtonDemo } from '../SplitButton/SplitButton.example'
import { ToolTipDemo } from '../Tooltip/Tooltip.example'
import { WebsiteHeaderDemo } from '../WebsiteHeader/WebsiteHeader.example'

const meta = {
  title: 'Tests/Open overlays',
  tags: ['!dev', '!autodocs']
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ModalInfo: Story = {
  render: () => <ModalInfoDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
    await expect(await screen.findByRole('dialog')).toBeVisible()
  }
}

export const ModalForm: Story = {
  render: () => <ModalFormDemo />,
  play: ModalInfo.play
}

export const PopoverMenu: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="space-y-1 pb-1">
          <Link>First action</Link>
          <Link>Second action</Link>
        </div>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Popover' }))
    await expect(await screen.findByRole('dialog')).toBeVisible()
  }
}

export const Select: Story = {
  parameters: {
    a11y: { config: { rules: [{ id: 'aria-hidden-focus', enabled: false }] } }
  },
  render: () => <SelectDemo example="small" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'))
    await expect(await screen.findByRole('listbox')).toBeVisible()
  }
}

export const SortAndShowMenu: Story = {
  render: () => (
    <SortAndShow>
      <SortAndShowControl
        label="Sort by"
        defaultValue="newest"
        options={[
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' }
        ]}
      />
    </SortAndShow>
  ),
  parameters: Select.parameters,
  play: Select.play
}

export const SplitButtonMenu: Story = {
  render: () => <SplitButtonDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'More save options' })
    )
    await expect(await screen.findByRole('menu')).toBeVisible()
  }
}

export const DateInputCalendar: Story = {
  render: () => <DateInputDemo labelText="Date of birth" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Choose date' }))
    await expect(await screen.findByRole('grid')).toBeVisible()
  }
}

export const Tooltip: Story = {
  render: () => <ToolTipDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover over me' }))
    await expect(await screen.findByRole('tooltip')).toBeInTheDocument()
  }
}

export const WebsiteHeaderMenu: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => <WebsiteHeaderDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    await expect(
      canvas.getByRole('button', { name: 'Close menu' })
    ).toBeVisible()
  }
}

export const AppHeaderMenu: Story = {
  globals: WebsiteHeaderMenu.globals,
  render: () => <AppHeaderDemo />,
  play: WebsiteHeaderMenu.play
}
