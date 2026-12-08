import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stepper, StepperItem, StepperNav } from '@/index'

const steps = [
  { id: 'one', title: 'This is step one' },
  { id: 'two', title: 'This is step two' },
  { id: 'three', title: 'This is step three' },
  { id: 'four', title: 'This is step four' },
  { id: 'five', title: 'This is step five' }
]

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: {
    layout: 'centered'
  },
  args: {
    currentStep: 0
  },
  argTypes: {
    currentStep: {
      control: { type: 'number', min: 0, max: steps.length - 1 }
    }
  },
  render: args => (
    <Stepper {...args} className="w-[880px] max-w-full">
      {steps.map(step => (
        <StepperItem
          key={step.id}
          title={step.title}
          description="Short description"
        />
      ))}
    </Stepper>
  )
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Completed: Story = {
  args: {
    currentStep: 2
  }
}

export const Vertical: Story = {
  args: {
    currentStep: 2,
    orientation: 'vertical'
  },
  render: args => (
    <Stepper {...args} className="w-[480px] max-w-full">
      {steps.map(step => (
        <StepperItem
          key={step.id}
          title={step.title}
          description="Short description"
        />
      ))}
    </Stepper>
  )
}

export const NotStarted: Story = {
  args: {
    currentStep: null,
    orientation: 'vertical'
  },
  render: Vertical.render
}

export const ItemStatus: Story = {
  args: {
    currentStep: null,
    orientation: 'vertical'
  },
  render: args => (
    <Stepper {...args} className="w-[480px] max-w-full">
      <StepperItem title="Create the project" status="complete" />
      <StepperItem title="Invite your team" />
      <StepperItem title="Connect a repository" status="complete" />
      <StepperItem
        title="Set up billing"
        description="Optional for trial accounts"
      />
    </Stepper>
  )
}

const NavDemo = ({ indicator }: { indicator: 'dots' | 'counter' }) => {
  const [currentStep, setCurrentStep] = React.useState(0)

  return (
    <StepperNav
      currentStep={currentStep}
      totalSteps={indicator === 'dots' ? 5 : 2}
      onStepChange={setCurrentStep}
      indicator={indicator}
    />
  )
}

export const NavWithDots: Story = {
  render: () => <NavDemo indicator="dots" />
}

export const NavWithCounter: Story = {
  render: () => <NavDemo indicator="counter" />
}

const WizardDemo = () => {
  const [currentStep, setCurrentStep] = React.useState(0)

  return (
    <div className="flex w-[880px] max-w-full flex-col gap-6">
      <Stepper currentStep={currentStep}>
        {steps.map(step => (
          <StepperItem
            key={step.id}
            title={step.title}
            description="Short description"
          />
        ))}
      </Stepper>
      <StepperNav
        currentStep={currentStep}
        totalSteps={steps.length}
        onStepChange={setCurrentStep}
      />
    </div>
  )
}

export const WithNav: Story = {
  render: () => <WizardDemo />
}
