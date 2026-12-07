/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import {
  Table,
  TableBody,
  TableCell,
  TableCellAvatar,
  TableHeader,
  TableHead,
  TableRow
} from '../src/components/Table'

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

const mount = (ui: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => {
    root!.render(ui)
  })
  return container
}

describe('Table', () => {
  it('renders without bordered or divided by default', () => {
    const el = mount(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const wrapper = el.querySelector('div')!
    expect(wrapper.className).not.toContain('border-border-subtle')
    expect(wrapper.dataset.divided).toBeUndefined()
  })

  it('adds border classes when bordered is set', () => {
    const el = mount(
      <Table bordered>
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const wrapper = el.querySelector('div')!
    expect(wrapper.className).toContain('border-border-subtle')
    expect(wrapper.className).toContain('rounded-lg')
  })

  it('sets data-divided attribute when divided is set', () => {
    const el = mount(
      <Table divided>
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const wrapper = el.querySelector('div')!
    expect(wrapper.dataset.divided).toBe('')
  })

  it('makes the table fill its container so it lines up with the border', () => {
    const el = mount(
      <Table bordered>
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(el.querySelector('table')!.className).toContain('w-full')
  })

  it('lets className override the table width', () => {
    const el = mount(
      <Table className="w-auto">
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const table = el.querySelector('table')!
    expect(table.className).toContain('w-auto')
    expect(table.className).not.toContain('w-full')
  })
})

describe('TableCellAvatar', () => {
  it('exposes the avatar image when there is no name beside it', () => {
    render(<TableCellAvatar src="/ada.png" alt="Ada Lovelace" />)

    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toBeTruthy()
  })

  it('hides the avatar when the name is shown beside it', () => {
    const { container } = render(
      <TableCellAvatar src="/ada.png" name="Ada Lovelace" />
    )

    expect(screen.queryByRole('img')).toBeNull()
    expect(
      container.querySelector('span > span')!.getAttribute('aria-hidden')
    ).toBe('true')
    expect(screen.getByText('Ada Lovelace')).toBeTruthy()
  })

  it('keeps an avatar with nothing to announce hidden', () => {
    const { container } = render(<TableCellAvatar initials="AL" />)

    expect(
      container.querySelector('span > span')!.getAttribute('aria-hidden')
    ).toBe('true')
  })
})
