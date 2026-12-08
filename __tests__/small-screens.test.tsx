/**
 * @jest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { BsHouse } from '../src/assets'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '../src/components/Breadcrumb'
import { Calendar } from '../src/components/Calendar'
import { CodeBlock } from '../src/components/CodeBlock'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  tabsListVariants,
  tabsTriggerVariants,
  tabsVariants
} from '../src/components/Tabs'

const resizeCallbacks: (() => void)[] = []
const resizeTargets = new Set<Element>()

beforeAll(() => {
  globalThis.ResizeObserver = class {
    constructor(callback: () => void) {
      resizeCallbacks.push(callback)
    }
    observe(target: Element) {
      resizeTargets.add(target)
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

const restores: (() => void)[] = []

afterEach(() => {
  restores.splice(0).forEach(restore => restore())
  resizeCallbacks.splice(0)
  resizeTargets.clear()
})

const stub = <T extends object>(
  target: T,
  key: string,
  descriptor: PropertyDescriptor
) => {
  const original = Object.getOwnPropertyDescriptor(target, key)
  Object.defineProperty(target, key, { configurable: true, ...descriptor })
  restores.push(() => {
    if (original) Object.defineProperty(target, key, original)
    else delete (target as Record<string, unknown>)[key]
  })
}

const rect = (left: number, width: number) =>
  ({
    left,
    right: left + width,
    width,
    top: 0,
    bottom: 40,
    height: 40,
    x: left,
    y: 0,
    toJSON: () => ({})
  }) as DOMRect

const tabValues = ['one', 'two', 'three', 'four', 'five', 'six']

const layOut = (list: HTMLElement) => {
  stub(list, 'clientWidth', { get: () => 300 })
  stub(list, 'scrollWidth', { get: () => 600 })
  let scrollLeft = 0
  stub(list, 'scrollLeft', {
    get: () => scrollLeft,
    set: (value: number) => {
      scrollLeft = Math.min(Math.max(value, 0), 300)
    }
  })
  stub(list, 'getBoundingClientRect', { value: () => rect(0, 300) })
  screen.getAllByRole('tab').forEach((tab, index) => {
    stub(tab, 'getBoundingClientRect', {
      value: () => rect(index * 100 - list.scrollLeft, 100)
    })
  })
}

const renderTabs = (
  orientation: 'horizontal' | 'vertical' = 'horizontal',
  defaultValue = 'one'
) =>
  render(
    <Tabs defaultValue={defaultValue} orientation={orientation}>
      <TabsList aria-label="Sections">
        {tabValues.map(value => (
          <TabsTrigger key={value} value={value}>
            {value}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabValues.map(value => (
        <TabsContent key={value} value={value}>
          {value}
        </TabsContent>
      ))}
    </Tabs>
  )

const resync = async (list: HTMLElement) => {
  await act(async () => {
    list.setAttribute('data-state', 'resync')
  })
}

describe('TabsList overflow', () => {
  it('scrolls horizontally and marks the end edge when tabs overflow', async () => {
    renderTabs()
    const list = screen.getByRole('tablist')
    layOut(list)
    await resync(list)

    expect(list.className).toContain(
      'data-[orientation=horizontal]:overflow-x-auto'
    )
    expect(list.hasAttribute('data-overflow-start')).toBe(false)
    expect(list.hasAttribute('data-overflow-end')).toBe(true)
  })

  it('marks the start edge once scrolled to the end', async () => {
    renderTabs()
    const list = screen.getByRole('tablist')
    layOut(list)

    list.scrollLeft = 300
    fireEvent.scroll(list)

    expect(list.hasAttribute('data-overflow-start')).toBe(true)
    expect(list.hasAttribute('data-overflow-end')).toBe(false)
  })

  it('scrolls a newly selected tab into view', async () => {
    const user = userEvent.setup()
    renderTabs()
    const list = screen.getByRole('tablist')
    layOut(list)

    await user.click(screen.getByRole('tab', { name: 'four' }))

    expect(list.scrollLeft).toBe(132)
  })

  it('keeps a manual scroll when other content in the list changes', async () => {
    renderTabs()
    const list = screen.getByRole('tablist')
    layOut(list)

    list.scrollLeft = 300
    await act(async () => {
      screen.getByRole('tab', { name: 'two' }).append(' (3)')
    })

    expect(list.scrollLeft).toBe(300)
  })

  it('scrolls the selected tab clear of the fade when the list narrows', async () => {
    renderTabs('horizontal', 'three')
    const list = screen.getByRole('tablist')
    layOut(list)

    act(() => resizeCallbacks.forEach(callback => callback()))

    expect(list.scrollLeft).toBe(32)
  })

  it('watches each tab so the fades follow content width changes', () => {
    renderTabs()

    screen
      .getAllByRole('tab')
      .forEach(tab => expect(resizeTargets.has(tab)).toBe(true))
    expect(resizeTargets.has(screen.getByRole('tablist'))).toBe(true)
  })

  it('only lets a horizontal root shrink below its content', () => {
    renderTabs('vertical')
    const root = screen.getByRole('tablist').parentElement!

    expect(root.className).toContain('data-[orientation=horizontal]:min-w-0')
    expect(root.classList).not.toContain('min-w-0')
  })

  it('keeps the overflow styling out of the exported variants', () => {
    const exported = [
      tabsVariants(),
      tabsListVariants(),
      tabsTriggerVariants()
    ].join(' ')

    expect(exported).not.toMatch(/min-w-0|overflow|mask-image|snap|scroll/)
  })

  it('leaves a vertical list alone', async () => {
    renderTabs('vertical')
    const list = screen.getByRole('tablist')
    layOut(list)
    await resync(list)

    expect(list.hasAttribute('data-overflow-start')).toBe(false)
    expect(list.hasAttribute('data-overflow-end')).toBe(false)
  })
})

const renderTrail = (collapse?: boolean) =>
  render(
    <Breadcrumb>
      <BreadcrumbList collapse={collapse}>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components" icon={BsHouse}>
            Components
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )

describe('Breadcrumb on small screens', () => {
  it('collapses to the item before the current page below sm by default', () => {
    renderTrail()

    expect(screen.getByRole('list').className).toContain(
      'max-sm:[&:has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])>li:not([role=presentation]):has(~li_[aria-current=page]):not(:has(~li:not([role=presentation])~li_[aria-current=page]))]:inline-flex'
    )
  })

  it('only collapses trails of three or more steps, ignoring separators', () => {
    renderTrail()

    expect(screen.getByRole('list').className).toContain(
      ':has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])'
    )
  })

  it('hides the custom icon on the collapsed parent', () => {
    renderTrail()

    expect(screen.getByRole('list').className).toContain(
      '_[data-breadcrumb-icon]]:hidden'
    )
  })

  it('keeps the full trail when collapse is false', () => {
    renderTrail(false)

    expect(screen.getByRole('list').className).not.toContain('max-sm:')
  })

  it('renders a hidden back arrow in each link', () => {
    renderTrail()
    const link = screen.getByRole('link', { name: 'Components' })
    const arrow = link.querySelector('[data-breadcrumb-back]')!

    expect(arrow.getAttribute('aria-hidden')).toBe('true')
    expect(arrow.getAttribute('class')).toContain('hidden')
    expect(link.textContent).toBe('Components')
  })

  it('marks the custom icon so the collapse can hide it', () => {
    renderTrail()
    const link = screen.getByRole('link', { name: 'Components' })
    const icon = link.querySelector('[data-breadcrumb-icon]')!

    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(
      link.querySelector('[data-breadcrumb-back] ~ [data-breadcrumb-icon]')
    ).not.toBeNull()
  })
})

describe('Calendar with two months', () => {
  it('stacks the months below sm', () => {
    const { container } = render(
      <Calendar numberOfMonths={2} defaultMonth={new Date(2026, 0, 1)} />
    )
    const months = container
      .querySelectorAll('table')[0]
      .closest('.sm\\:flex-row')

    expect(months?.classList).toContain('flex-col')
    expect(months?.querySelectorAll('table')).toHaveLength(2)
  })
})

describe('CodeBlock in a flex parent', () => {
  it('can shrink below its longest line', () => {
    render(<CodeBlock label="Snippet">{'x'.repeat(200)}</CodeBlock>)
    const figure = screen.getByRole('figure')

    expect(figure.classList).toContain('min-w-0')
    expect(figure.classList).toContain('max-w-full')
  })
})
