/**
 * @jest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '../src/components/Select'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.releasePointerCapture = () => {}
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  container?.remove()
  document.body.innerHTML = ''
})

const mountOpen = () => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(
      <Select defaultOpen>
        <SelectTrigger aria-label="Difficulty">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Level</SelectLabel>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    )
  })
  const items = Array.from(
    document.querySelectorAll<HTMLElement>('[role="option"]')
  )
  const label = document.querySelector<HTMLElement>(
    '[role="group"] > :first-child'
  )!
  return { items, label }
}

const classesOf = (el: Element) => el.className.split(/\s+/)

describe('SelectItem highlighted indicator', () => {
  it('pairs the fill with a 2px inset ring in the focus ring colour', () => {
    const { items } = mountOpen()
    expect(items).toHaveLength(2)
    const classes = classesOf(items[0])

    expect(classes).toContain('data-[highlighted]:bg-background-alt')
    expect(classes).toContain('dark:data-[highlighted]:bg-background-alt-dark')
    expect(classes).toContain('data-[highlighted]:inset-ring-2')
    expect(classes).toContain(
      'data-[highlighted]:inset-ring-(--quantum-focus-ring)'
    )
  })

  it('does not draw an outer ring, outline or separate focus-visible ring', () => {
    const { items } = mountOpen()
    const classes = classesOf(items[0])

    expect(classes.filter(c => c.includes('shadow-'))).toEqual([])
    expect(classes.filter(c => /outline-(2|current)/.test(c))).toEqual([])
    expect(classes.filter(c => c.includes('focus-visible:'))).toEqual([])
  })

  it('keeps the viewport padding tight because the inset ring cannot clip', () => {
    const { items } = mountOpen()
    const viewport = items[0].closest('[data-radix-select-viewport]')!

    expect(classesOf(viewport)).toContain('p-1')
    expect(classesOf(items[0]).filter(c => c.startsWith('scroll-m'))).toEqual(
      []
    )
  })

  it('keeps items clear of the overlay scrollbar when the list scrolls', () => {
    const { items } = mountOpen()
    const viewport = items[0].closest('[data-radix-select-viewport]')!

    expect(classesOf(viewport.parentElement!)).toContain('group/scroll')
    expect(classesOf(viewport)).toContain(
      'group-has-[>[data-orientation=vertical][data-state=visible]]/scroll:pr-4'
    )
  })
})

describe('SelectLabel', () => {
  it('reads as a muted group heading rather than an option', () => {
    const { label } = mountOpen()
    const classes = classesOf(label)

    expect(label.textContent).toBe('Level')
    expect(label.getAttribute('role')).not.toBe('option')
    expect(classes).toEqual(
      expect.arrayContaining([
        'text-xs',
        'font-medium',
        'text-foreground-muted',
        'dark:text-foreground-muted-dark'
      ])
    )
    expect(classes).not.toContain('text-sm')
    expect(classes).not.toContain('font-semibold')
  })
})
