import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, waitFor, within } from 'storybook/test'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/Popover'
import {
  Button,
  ButtonGroup,
  Link,
  Modal,
  ModalContent,
  ModalTitle,
  ModalTrigger,
  Select as QuantumSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SortAndShow,
  SortAndShowControl,
  SplitButton,
  SplitButtonItem
} from '@/index'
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
  render: () => <DateInputDemo label="Date of birth" />,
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

const NESTED_THEMES = ['light', 'dark'] as const

const NestedPane = ({ theme }: { theme: string }) => (
  <section
    data-theme={theme}
    aria-label={`${theme} pane`}
    className="flex flex-wrap items-start gap-4 bg-background p-4 text-foreground"
  >
    <div
      data-testid="surface"
      className="h-6 w-6 rounded-sm bg-background-surface"
    />
    <QuantumSelect>
      <SelectTrigger aria-label={`${theme} select`} className="w-40">
        <SelectValue placeholder="Pick one" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="easy">Easy</SelectItem>
        <SelectItem value="hard">Hard</SelectItem>
      </SelectContent>
    </QuantumSelect>
    <Popover>
      <PopoverTrigger asChild>
        <Button>{`${theme} popover`}</Button>
      </PopoverTrigger>
      <PopoverContent aria-label={`${theme} popover content`}>
        Popover body
      </PopoverContent>
    </Popover>
    <SplitButton label="Save" menuLabel={`${theme} save options`}>
      <SplitButtonItem>Save as draft</SplitButtonItem>
    </SplitButton>
    <Modal>
      <ModalTrigger asChild>
        <Button>{`${theme} modal`}</Button>
      </ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalTitle className="p-6">Modal in the {theme} pane</ModalTitle>
      </ModalContent>
    </Modal>
  </section>
)

export const NestedThemes: Story = {
  parameters: Select.parameters,
  render: () => (
    <div className="grid gap-4">
      {NESTED_THEMES.map(theme => (
        <NestedPane key={theme} theme={theme} />
      ))}
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const background = (element: Element) =>
      getComputedStyle(element).backgroundColor

    for (const theme of NESTED_THEMES) {
      const pane = within(canvas.getByRole('region', { name: `${theme} pane` }))
      const surface = background(pane.getByTestId('surface'))

      const openAndCompare = async (
        name: string,
        open: () => Promise<void>,
        role: 'listbox' | 'dialog' | 'menu'
      ) =>
        step(`${name} in the ${theme} pane`, async () => {
          await waitFor(
            async () => {
              if (!screen.queryByRole(role)) await open()
              await expect(screen.getByRole(role)).toBeVisible()
            },
            { timeout: 3000 }
          )
          const overlay = screen.getByRole(role)
          await expect(overlay.closest('[data-theme]')).toHaveAttribute(
            'data-theme',
            theme
          )
          await expect(background(overlay)).toBe(surface)
          await userEvent.keyboard('{Escape}')
          await waitFor(() => expect(screen.queryByRole(role)).toBeNull())
        })

      await openAndCompare(
        'Select',
        () => userEvent.click(pane.getByRole('combobox')),
        'listbox'
      )
      await openAndCompare(
        'Popover',
        () =>
          userEvent.click(
            pane.getByRole('button', { name: `${theme} popover` })
          ),
        'dialog'
      )
      await openAndCompare(
        'SplitButton menu',
        () =>
          userEvent.click(
            pane.getByRole('button', { name: `${theme} save options` })
          ),
        'menu'
      )
      await openAndCompare(
        'Modal',
        () =>
          userEvent.click(pane.getByRole('button', { name: `${theme} modal` })),
        'dialog'
      )
    }
  }
}

export const ButtonGroupLastChild: Story = {
  parameters: Select.parameters,
  render: () => (
    <div className="flex gap-4">
      <ButtonGroup aria-label="Popover group">
        <Button>Save</Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button>More</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="More options">
            Popover body
          </PopoverContent>
        </Popover>
      </ButtonGroup>
      <ButtonGroup aria-label="Select group" variant="secondary">
        <Button>Save</Button>
        <QuantumSelect>
          <SelectTrigger aria-label="Difficulty" className="w-40">
            <SelectValue placeholder="Pick one" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
          </SelectContent>
        </QuantumSelect>
      </ButtonGroup>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const checkGroup = async (
      group: string,
      trigger: HTMLElement,
      role: 'dialog' | 'listbox'
    ) =>
      step(`${group} keeps its trigger as the rounded last child`, async () => {
        const element = canvas.getByRole('group', { name: group })
        await userEvent.click(trigger)
        await screen.findByRole(role)
        await expect(element.lastElementChild).toBe(trigger)
        await expect(element.children).toHaveLength(2)
        await expect(getComputedStyle(trigger).borderEndEndRadius).not.toBe(
          '0px'
        )
        await userEvent.keyboard('{Escape}')
        await waitFor(() => expect(screen.queryByRole(role)).toBeNull())
      })

    await checkGroup(
      'Popover group',
      canvas.getByRole('button', { name: 'More' }),
      'dialog'
    )
    await checkGroup(
      'Select group',
      canvas.getByRole('combobox', { name: 'Difficulty' }),
      'listbox'
    )
  }
}
