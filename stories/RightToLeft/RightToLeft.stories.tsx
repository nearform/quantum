import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { BsPlus } from 'react-icons/bs'
import {
  BackLink,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Calendar,
  ControlLabel,
  Meter,
  Pagination,
  ProgressBar,
  Slider,
  Switch
} from '@/index'

const meta = {
  title: 'Tests/Right-to-left',
  parameters: { layout: 'padded' },
  globals: { dir: 'rtl', theme: 'single' }
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const rect = (el: Element) => el.getBoundingClientRect()

const isMirrored = (el: Element) => getComputedStyle(el).scale.startsWith('-1')

export const Controls: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-6">
      <Button startSideChild={<BsPlus data-testid="button-icon" />}>
        Add item
      </Button>
      <ControlLabel htmlFor="rtl-switch-off" label="Notifications">
        <Switch id="rtl-switch-off" />
      </ControlLabel>
      <ControlLabel htmlFor="rtl-switch-on" label="Updates">
        <Switch id="rtl-switch-on" defaultChecked />
      </ControlLabel>
      <div className="w-64">
        <Slider defaultValue={[25]} aria-label="Volume" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    const button = canvas.getByRole('button', { name: 'Add item' })
    const icon = canvas.getByTestId('button-icon')
    const label = within(button).getByText('Add item')
    await expect(rect(icon).left).toBeGreaterThan(rect(label).right)

    const thumbOf = (name: string) => {
      const control = canvas.getByRole('switch', { name })
      return {
        control: rect(control),
        thumb: rect(control.querySelector('span')!)
      }
    }
    const off = thumbOf('Notifications')
    await expect(off.control.right - off.thumb.right).toBeLessThan(
      off.thumb.left - off.control.left
    )
    const on = thumbOf('Updates')
    await expect(on.thumb.left - on.control.left).toBeLessThan(
      on.control.right - on.thumb.right
    )

    const slider = canvas.getByRole('slider', { name: 'Volume' })
    const track = rect(
      canvasElement.querySelector('span[data-orientation="horizontal"]')!
    )
    await expect(track.right - rect(slider).right).toBeLessThan(
      rect(slider).left - track.left
    )
  }
}

export const Navigation: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-6">
      <BackLink href="#">Back</BackLink>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator data-testid="separator" />
          <BreadcrumbItem>
            <BreadcrumbPage>Settings</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Pagination
        currentPage={2}
        numberOfItemsPerPage={10}
        totalNumberOfFilteredItems={50}
        onPageChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    const back = canvas.getByRole('link', { name: 'Back' })
    await expect(isMirrored(back.querySelector('svg')!)).toBe(true)

    const separator = canvas.getByTestId('separator')
    await expect(isMirrored(separator.querySelector('svg')!)).toBe(true)
    await expect(rect(canvas.getByText('Home')).left).toBeGreaterThan(
      rect(canvas.getByText('Settings')).right
    )

    const previous = canvas.getByRole('button', { name: /previous/i })
    const next = canvas.getByRole('button', { name: /next/i })
    await expect(rect(previous).left).toBeGreaterThan(rect(next).right)
    await expect(isMirrored(previous.querySelector('svg')!)).toBe(true)
  }
}

export const Progress: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <ProgressBar value={30} aria-label="Upload" />
      <Meter
        max={100}
        segments={[{ label: 'Used', value: 40 }]}
        marker={{ at: 0.8, label: 'Limit' }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    const track = canvas.getByRole('progressbar', { name: 'Upload' })
    const fill = track.querySelector('span')!
    await expect(Math.abs(rect(fill).right - rect(track).right)).toBeLessThan(1)

    const marker = canvas.getByRole('button', { name: 'Limit' })
    const bar = marker.parentElement!
    const markerCentre = rect(marker).left + rect(marker).width / 2
    await expect(
      Math.abs(markerCentre - (rect(bar).right - rect(bar).width * 0.8))
    ).toBeLessThan(1)
  }
}

export const CalendarRange: Story = {
  render: () => (
    <Calendar
      mode="range"
      defaultMonth={new Date(2024, 5, 1)}
      selected={{ from: new Date(2024, 5, 10), to: new Date(2024, 5, 12) }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const grid = canvas.getByRole('grid')
    await expect(grid.closest('[dir="rtl"]')).not.toBeNull()

    const previous = canvas.getByRole('button', { name: /previous month/i })
    const next = canvas.getByRole('button', { name: /next month/i })
    await expect(rect(previous).left).toBeGreaterThan(rect(next).right)
    await expect(isMirrored(previous.querySelector('svg')!)).toBe(true)

    const day = (n: number) =>
      canvas.getByRole('button', {
        name: new RegExp(`\\b${n} June 2024\\b`)
      })
    await expect(rect(day(10)).left).toBeGreaterThan(rect(day(12)).right)
  }
}

const pointsRight = (svg: SVGElement) =>
  svg.querySelector('path')!.getAttribute('d')!.startsWith('M1 8') !==
  isMirrored(svg)

export const CalendarNavLayouts: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      {([undefined, 'around', 'after'] as const).map(navLayout => (
        <section
          key={navLayout ?? 'default'}
          aria-label={navLayout ?? 'default'}
        >
          <Calendar defaultMonth={new Date(2024, 5, 1)} navLayout={navLayout} />
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const layout of ['default', 'around', 'after']) {
      const calendar = within(
        within(canvasElement).getByRole('region', { name: layout })
      )
      const previous = calendar.getByRole('button', { name: /previous month/i })
      const next = calendar.getByRole('button', { name: /next month/i })
      await expect({
        layout,
        previous: pointsRight(previous.querySelector('svg')!),
        next: pointsRight(next.querySelector('svg')!)
      }).toEqual({ layout, previous: true, next: false })
    }
  }
}
