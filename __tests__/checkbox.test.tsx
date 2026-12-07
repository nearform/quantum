/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Checkbox } from '../src/components/Checkbox'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  container?.remove()
})

const render = (element: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(element)
  })
  return container.querySelector<HTMLButtonElement>('button[role="checkbox"]')!
}

const shownIcons = (box: HTMLElement) => {
  const indicator = box.querySelector<HTMLElement>('span[data-state]')
  if (!indicator) return []
  const state = indicator.dataset.state
  return Array.from(indicator.querySelectorAll('svg')).filter(svg => {
    const classes = svg.getAttribute('class')?.split(/\s+/) ?? []
    return (
      classes.includes('hidden') &&
      classes.includes(`group-data-[state=${state}]/checkbox:block`)
    )
  })
}

const iconOf = (box: HTMLElement) => {
  const icons = shownIcons(box)
  expect(icons).toHaveLength(1)
  return icons[0].innerHTML
}

const reference = (checked: boolean | 'indeterminate') =>
  iconOf(render(<Checkbox checked={checked} onCheckedChange={() => {}} />))

describe('Checkbox icon', () => {
  it('draws the dash for an uncontrolled defaultChecked="indeterminate"', () => {
    const dash = reference('indeterminate')
    const tick = reference(true)
    expect(dash).not.toBe(tick)

    const box = render(<Checkbox defaultChecked="indeterminate" />)

    expect(box.getAttribute('aria-checked')).toBe('mixed')
    expect(iconOf(box)).toBe(dash)
  })

  it('draws the tick for an uncontrolled defaultChecked', () => {
    const tick = reference(true)

    const box = render(<Checkbox defaultChecked />)

    expect(iconOf(box)).toBe(tick)
  })

  it('switches from dash to tick when an uncontrolled indeterminate box is clicked', () => {
    const tick = reference(true)

    const box = render(<Checkbox defaultChecked="indeterminate" />)
    act(() => {
      box.click()
    })

    expect(box.getAttribute('aria-checked')).toBe('true')
    expect(iconOf(box)).toBe(tick)
  })

  it('draws no icon when unchecked', () => {
    const box = render(<Checkbox />)

    expect(shownIcons(box)).toHaveLength(0)
  })
})
