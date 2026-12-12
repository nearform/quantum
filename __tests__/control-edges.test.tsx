/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Checkbox } from '../src/components/Checkbox'
import { Input } from '../src/components/Input'
import { Select, SelectTrigger, SelectValue } from '../src/components/Select'
import { Slider } from '../src/components/Slider'
import { Table, TableBody, TableCell, TableRow } from '../src/components/Table'
import { Textarea } from '../src/components/Textarea'
import { switchesInDark } from './helpers/colorScheme'

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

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
  document.body.innerHTML = ''
})

const mount = (element: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(element)
  })
}

const classesOf = (element: Element | null | undefined) => {
  if (!element) throw new Error(`not found in ${document.body.innerHTML}`)
  return (element.getAttribute('class') ?? '').split(/\s+/)
}

/**
 * `border-subtle` is a divider token, within 1.1:1 of the light page and 1.7:1
 * of the dark surface, so a field outlined with it is hard to find. The outline
 * of these fields takes `border`, the token Checkbox and
 * Radio already use for their edge, which `contrast.test.ts` holds to 3:1.
 */
describe('field outlines', () => {
  it.each([
    ['Input', () => <Input type="text" variant="primary" aria-label="Name" />],
    ['Textarea', () => <Textarea variant="primary" aria-label="Message" />],
    [
      'Select',
      () => (
        <Select>
          <SelectTrigger aria-label="Colour">
            <SelectValue placeholder="Pick one" />
          </SelectTrigger>
        </Select>
      )
    ]
  ])('outlines %s with the border token in both modes', (_name, render) => {
    mount(render())

    const outlined = container!.querySelector('[class~="border-border"]')

    expect(switchesInDark('border-border')).toBe(true)
    expect(
      classesOf(outlined).filter(name => name.startsWith('dark:border-'))
    ).toEqual([])
    expect(classesOf(outlined)).not.toContain('border-border-subtle')
  })

  it.each([
    ['Input', () => <Input type="text" variant="primary" aria-label="Name" />],
    ['Textarea', () => <Textarea variant="primary" aria-label="Message" />],
    [
      'Select',
      () => (
        <Select>
          <SelectTrigger aria-label="Colour">
            <SelectValue placeholder="Pick one" />
          </SelectTrigger>
        </Select>
      )
    ]
  ])('strengthens the %s outline on hover in dark mode', (_name, render) => {
    mount(render())

    const outlined = container!.querySelector(
      '[class~="hover:border-border-hover"]'
    )

    expect(switchesInDark('hover:border-border-hover')).toBe(true)
    expect(
      classesOf(outlined).filter(name => name.startsWith('dark:hover:border-'))
    ).toEqual([])
  })
})

describe('Checkbox in a selected table row', () => {
  it('uses the selected-row edge token inside a selected row', () => {
    mount(
      <Table>
        <TableBody>
          <TableRow selected>
            <TableCell>
              <Checkbox aria-label="Select row" />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )

    expect(classesOf(container!.querySelector('[role="checkbox"]'))).toContain(
      '[tr[data-state=selected]_&]:enabled:border-checkbox-selected-row'
    )
  })

  it('keeps the error edge on an invalid box', () => {
    mount(<Checkbox aria-label="Accept" aria-invalid />)

    expect(
      classesOf(container!.querySelector('[role="checkbox"]'))
    ).not.toContain('dark:[tr[data-state=selected]_&]:border-grey-400')
  })
})

describe('Slider track', () => {
  it('paints the track from the track token in both modes', () => {
    mount(<Slider defaultValue={[50]} aria-label="Volume" />)

    // A thumb sits in a positioning wrapper beside the track, inside the root
    const thumb = container!.querySelector('[role="slider"]')
    const track = thumb?.parentElement?.parentElement?.firstElementChild

    expect(classesOf(track)).toContain('bg-track')
    expect(classesOf(track).filter(name => name.startsWith('dark:'))).toEqual(
      []
    )
  })
})
