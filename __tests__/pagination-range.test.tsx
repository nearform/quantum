/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Pagination } from '../src/components/Pagination'

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

const perPage = 10

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  container?.remove()
  root = undefined
  container = undefined
})

const mount = (currentPage: number, items: number) => {
  const setCurrentPage = jest.fn<(page: React.SetStateAction<number>) => void>()
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(
      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        numberOfItemsPerPage={perPage}
        totalNumberOfFilteredItems={items}
      />
    )
  })
  return setCurrentPage
}

const currentPages = () =>
  Array.from(container!.querySelectorAll('[aria-current="page"]')).map(button =>
    Number(button.textContent)
  )

const pagesShown = () =>
  Array.from(
    container!.querySelectorAll('button[aria-label^="Go to page"]')
  ).map(button => Number(button.textContent))

const isDisabled = (label: string) =>
  container!.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
    .disabled

const click = (label: string) => {
  act(() => {
    container!
      .querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
      .click()
  })
}

describe('Pagination with an out-of-range current page', () => {
  it.each([
    [5, 20, 2],
    [12, 100, 10],
    [0, 20, 1],
    [-3, 20, 1]
  ])(
    'marks page %i of %i items as page %i, the nearest page that exists',
    (currentPage, items, shown) => {
      mount(currentPage, items)

      expect(currentPages()).toEqual([shown])
    }
  )

  it('keeps the clamped page inside the trimmed window', () => {
    mount(40, 200)

    expect(pagesShown()).toEqual([1, 16, 17, 18, 19, 20])
  })

  it.each([
    [5, 20],
    [2, 20]
  ])('disables Next on page %i of %i items', (currentPage, items) => {
    mount(currentPage, items)

    expect(isDisabled('Go to next page')).toBe(true)
  })

  it.each([
    [0, 20],
    [1, 20]
  ])('disables Previous on page %i of %i items', (currentPage, items) => {
    mount(currentPage, items)

    expect(isDisabled('Go to previous page')).toBe(true)
  })

  it('does not request a page past the last one when Next is clicked', () => {
    const setCurrentPage = mount(5, 20)

    click('Go to next page')

    expect(setCurrentPage).not.toHaveBeenCalled()
  })

  it('does not request a page below 1 when Previous is clicked', () => {
    const setCurrentPage = mount(0, 20)

    click('Go to previous page')

    expect(setCurrentPage).not.toHaveBeenCalled()
  })

  it('steps back from the last page, not from the out-of-range page', () => {
    const setCurrentPage = mount(5, 20)

    click('Go to previous page')

    expect(setCurrentPage).toHaveBeenCalledWith(1)
  })

  it('leaves the parent page alone until the user acts', () => {
    const setCurrentPage = mount(5, 20)

    expect(setCurrentPage).not.toHaveBeenCalled()
  })
})

describe('Pagination with zero items', () => {
  it('marks no page as current', () => {
    mount(3, 0)

    expect(currentPages()).toEqual([])
  })

  it.each(['Go to previous page', 'Go to next page'])('disables %s', label => {
    mount(3, 0)

    expect(isDisabled(label)).toBe(true)
  })
})

describe('Pagination with an in-range current page', () => {
  it('requests the next page when Next is clicked', () => {
    const setCurrentPage = mount(3, 100)

    click('Go to next page')

    expect(setCurrentPage).toHaveBeenCalledWith(4)
  })

  it('requests the previous page when Previous is clicked', () => {
    const setCurrentPage = mount(3, 100)

    click('Go to previous page')

    expect(setCurrentPage).toHaveBeenCalledWith(2)
  })

  it('requests the page that was clicked', () => {
    const setCurrentPage = mount(3, 100)

    click('Go to page 4')

    expect(setCurrentPage).toHaveBeenCalledWith(4)
  })
})
