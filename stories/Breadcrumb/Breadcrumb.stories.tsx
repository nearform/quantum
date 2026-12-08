import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import {
  LongContentFrame,
  overflowingElements,
  longUrl,
  longWord
} from '../longContent'

import { BsHouse } from '@/assets'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/index'

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    layout: 'centered'
  }
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#" icon={BsHouse}>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Navigation</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Links</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const name of ['Home', 'Components', 'Navigation', 'Links']) {
      await expect(canvas.getByRole('link', { name })).toBeVisible()
    }
    await expect(canvas.getByText('Breadcrumb')).toBeVisible()
    await expect(
      canvasElement.querySelector('[data-breadcrumb-icon]')
    ).toBeVisible()
    for (const arrow of canvasElement.querySelectorAll(
      '[data-breadcrumb-back]'
    )) {
      await expect(arrow).not.toBeVisible()
    }
  }
}

export const WithoutIcon: Story = {
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export const CustomSeparator: Story = {
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export const LongContent: Story = {
  render: () => (
    <LongContentFrame className="">
      <Breadcrumb>
        <BreadcrumbList collapse={false}>
          <BreadcrumbItem>
            <BreadcrumbLink href="#" icon={BsHouse}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">{longWord}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{longUrl}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </LongContentFrame>
  ),
  play: async ({ canvasElement }) => {
    await expect(overflowingElements(canvasElement)).toEqual([])
  }
}

const steps = ['Home', 'Org', 'Team', 'Project']

const expectLinksCollapsedTo = async (
  canvasElement: HTMLElement,
  parent: string
) => {
  const canvas = within(canvasElement)
  const link = canvas.getByRole('link', { name: parent })
  await expect(link).toBeVisible()
  await expect(link.querySelector('[data-breadcrumb-back]')).toBeVisible()
  for (const name of steps.filter(step => step !== parent)) {
    await expect(
      canvas.getByRole('link', { name, hidden: true })
    ).not.toBeVisible()
  }
}

const expectCollapsedTo = async (
  canvasElement: HTMLElement,
  parent: string
) => {
  await expectLinksCollapsedTo(canvasElement, parent)
  await expect(within(canvasElement).getByText('Page')).not.toBeVisible()
}

export const MobileWithSeparators: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        {steps.map(step => (
          <React.Fragment key={step}>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{step}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </React.Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    await expectCollapsedTo(canvasElement, 'Project')
  }
}

export const MobileWithoutSeparators: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        {steps.map(step => (
          <BreadcrumbItem key={step}>
            <BreadcrumbLink href="#">{step}</BreadcrumbLink>
          </BreadcrumbItem>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    await expectCollapsedTo(canvasElement, 'Project')
  }
}

export const MobileSeparatorsInsideItems: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        {steps.map(step => (
          <BreadcrumbItem key={step}>
            <BreadcrumbLink href="#">{step}</BreadcrumbLink>
            <span aria-hidden="true">/</span>
          </BreadcrumbItem>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    await expectCollapsedTo(canvasElement, 'Project')
  }
}

export const MobileParentWithIcon: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Org</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#" icon={BsHouse}>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Home' })
    await expect(link).toBeVisible()
    await expect(link.querySelector('[data-breadcrumb-back]')).toBeVisible()
    await expect(link.querySelector('[data-breadcrumb-icon]')).not.toBeVisible()
  }
}

export const MobileShortTrail: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: args => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Home' })
    await expect(link).toBeVisible()
    await expect(link.querySelector('[data-breadcrumb-back]')).not.toBeVisible()
    await expect(within(canvasElement).getByText('Page')).toBeVisible()
  }
}

const LinksOnlyTrail = ({
  names,
  separators
}: {
  names: string[]
  separators: boolean
}) => (
  <Breadcrumb>
    <BreadcrumbList>
      {names.map((name, index) => (
        <React.Fragment key={name}>
          {separators && index > 0 && <BreadcrumbSeparator />}
          <BreadcrumbItem>
            <BreadcrumbLink href="#">{name}</BreadcrumbLink>
          </BreadcrumbItem>
        </React.Fragment>
      ))}
    </BreadcrumbList>
  </Breadcrumb>
)

export const MobileLinksOnly: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => <LinksOnlyTrail names={steps} separators />,
  play: async ({ canvasElement }) => {
    await expectLinksCollapsedTo(canvasElement, 'Team')
  }
}

export const MobileLinksOnlyWithoutSeparators: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => <LinksOnlyTrail names={steps} separators={false} />,
  play: async ({ canvasElement }) => {
    await expectLinksCollapsedTo(canvasElement, 'Team')
  }
}

export const MobileLinksOnlyShortTrail: Story = {
  globals: { viewport: { value: 'mobile1' } },
  render: () => <LinksOnlyTrail names={['Home', 'Org']} separators />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const name of ['Home', 'Org']) {
      const link = canvas.getByRole('link', { name })
      await expect(link).toBeVisible()
      await expect(
        link.querySelector('[data-breadcrumb-back]')
      ).not.toBeVisible()
    }
  }
}
