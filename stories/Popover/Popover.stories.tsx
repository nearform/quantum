import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverFooter,
  PopoverScrollArea,
  PopoverHeader,
  PopoverSeparator
} from '@/components/Popover'

import {
  Button,
  Radio,
  RadioGroup,
  ControlLabel,
  Link,
  Checkbox
} from '@/index'

import { BsBoxArrowLeft } from '@/assets'

const items = [
  { label: 'First action' },
  { label: 'Second action' },
  { label: 'Third action' },
  { label: 'Fourth action' },
  { label: 'Fifth action' },
  { label: 'Sixth action' },
  { label: 'Seventh action' },
  { label: 'Eighth action' }
]

const meta = {
  title: 'Components/Popover',
  component: Popover,
  parameters: {
    layout: 'centered'
  }
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: props => (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="space-y-1 pb-1">
          {items.map(({ label }) => (
            <Link key={label}>{label}</Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export const HeaderFooterAndScrollingContent: Story = {
  render: props => (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader className="pl-1.5">
          <h1 className="font-semibold text-sm">Name</h1>
          <h2 className="font-normal text-sm">Name@email.com</h2>
        </PopoverHeader>
        <PopoverScrollArea className="h-40">
          <div className="space-y-1 pb-1">
            {items.map(({ label }) => (
              <Link key={label}>{label}</Link>
            ))}
          </div>
        </PopoverScrollArea>
        <PopoverFooter>
          <Link icon={BsBoxArrowLeft}>Sign out</Link>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  )
}

export const WithVerticalSeparator: Story = {
  render: props => (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="space-y-1 pb-1">
          {items.slice(0, 3).map(({ label }) => (
            <Link key={label}>{label}</Link>
          ))}
        </div>
        <PopoverFooter className="flex items-center gap-3">
          <Link>Settings</Link>
          <PopoverSeparator orientation="vertical" />
          <Link icon={BsBoxArrowLeft}>Sign out</Link>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  )
}

export const WithCheckboxes: Story = {
  render: props => (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex flex-col space-y-4 pl-2 py-2">
          <ControlLabel htmlFor="option1" label="Unchecked and label">
            <Checkbox id="option1" value="option1" />
          </ControlLabel>
          <ControlLabel htmlFor="option2" label="Checked and label">
            <Checkbox id="option2" value="option2" checked={true} />
          </ControlLabel>
          <ControlLabel htmlFor="option3" label="With label and hint">
            <Checkbox id="option3" value="option3" />
          </ControlLabel>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export const WithRadioGroup: Story = {
  render: props => (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        {/* The column and the gaps are the group's own now; `className`
            lands on its `<fieldset>`, so what is left here is the padding. */}
        <RadioGroup className="pl-2 py-2" defaultValue="option2">
          <ControlLabel htmlFor="option1" label="Unchecked and label">
            <Radio id="option1" value="option1" />
          </ControlLabel>
          <ControlLabel htmlFor="option2" label="Checked and label">
            <Radio id="option2" value="option2" />
          </ControlLabel>
          <ControlLabel htmlFor="option3" label="With label and hint">
            <Radio id="option3" value="option3" />
          </ControlLabel>
        </RadioGroup>
      </PopoverContent>
    </Popover>
  )
}
