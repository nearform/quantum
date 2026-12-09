import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Button,
  Checkbox,
  Chip,
  DateInput,
  Input,
  Label,
  NativeSelect,
  Pagination,
  Password,
  Radio,
  RadioGroup,
  Slider,
  Switch,
  Textarea
} from '@/index'
import { Select, SelectTrigger, SelectValue } from '@/components/Select'
import { TabsDemo } from '../Tabs/Tabs.example'

const meta = {
  title: 'Tests/Disabled states',
  tags: ['!dev', '!autodocs']
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const DisabledForm = () => {
  const [page, setPage] = useState(1)
  return (
    <div className="flex w-[640px] max-w-full flex-col gap-6 font-sans">
      <div className="grid grid-cols-2 gap-4">
        <Input
          variant="primary"
          type="text"
          labelText="Input"
          defaultValue="Ada Lovelace"
          disabled
        />
        <Password labelText="Password" defaultValue="secret" disabled />
        <DateInput labelText="Date" value={new Date(2024, 5, 15)} disabled />
        <div className="flex flex-col gap-1">
          <Label htmlFor="disabled-native-select">Native select</Label>
          <NativeSelect id="disabled-native-select" defaultValue="a" disabled>
            <option value="a">Apples</option>
          </NativeSelect>
        </div>
        <Select disabled>
          <SelectTrigger aria-label="Select">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
        </Select>
        <Textarea labelText="Textarea" defaultValue="Notes" disabled />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <Checkbox id="disabled-checkbox-off" disabled />
          <Label htmlFor="disabled-checkbox-off">Unchecked</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="disabled-checkbox-on" defaultChecked disabled />
          <Label htmlFor="disabled-checkbox-on">Checked</Label>
        </div>
        <RadioGroup defaultValue="b" disabled className="flex gap-4">
          <Radio value="a" label="Radio" />
          <Radio value="b" label="Selected" />
        </RadioGroup>
        <div className="flex items-center gap-2">
          <Switch id="disabled-switch-off" disabled />
          <Label htmlFor="disabled-switch-off">Off</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="disabled-switch-on" defaultChecked disabled />
          <Label htmlFor="disabled-switch-on">On</Label>
        </div>
      </div>
      <Slider aria-label="Slider" defaultValue={[40]} disabled />
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled>Primary</Button>
        <Button variant="secondary" disabled>
          Secondary
        </Button>
        <Button variant="tertiary" disabled>
          Tertiary
        </Button>
        <Button variant="danger" disabled>
          Danger
        </Button>
        <Chip disabled>Chip</Chip>
      </div>
      <TabsDemo withDisabled />
      <Pagination
        currentPage={page}
        setCurrentPage={setPage}
        numberOfItemsPerPage={10}
        totalNumberOfFilteredItems={50}
      />
    </div>
  )
}

export const EveryControl: Story = {
  render: () => <DisabledForm />
}
