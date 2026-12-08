import { describe, expect, it } from '@jest/globals'
import * as React from 'react'

import { Pagination } from '../src/components/Pagination'
import { switchesInDark } from './helpers/colorScheme'
import { classesOf } from './helpers/markup'

const render = (currentPage: number) => (
  <Pagination
    currentPage={currentPage}
    setCurrentPage={() => {}}
    numberOfItemsPerPage={10}
    totalNumberOfFilteredItems={50}
  />
)

const PAGE_FLOOR = ['bg-background']

const hoverBackgrounds = (classNames: string[]) =>
  classNames.filter(name => /(^|:)hover:bg-/.test(name))

const utilityOf = (name: string) => name.slice(name.lastIndexOf(':') + 1)

describe('Pagination hover states', () => {
  const pageNumber = classesOf(render(1), 'button[aria-label="Go to page 2"]')
  const previous = classesOf(
    render(3),
    'button[aria-label="Go to previous page"]'
  )
  const next = classesOf(render(3), 'button[aria-label="Go to next page"]')

  it.each([
    ['an unselected page number', pageNumber],
    ['the previous step', previous],
    ['the next step', next]
  ])('never hovers %s onto the page background', (_name, classNames) => {
    expect(
      hoverBackgrounds(classNames).filter(name =>
        PAGE_FLOOR.includes(utilityOf(name))
      )
    ).toEqual([])
  })

  it('gives an unselected page number a hover in both themes', () => {
    expect(pageNumber).toContain('hover:bg-button-tertiary-hover')
    expect(switchesInDark('hover:bg-button-tertiary-hover')).toBe(true)
  })

  it('keeps the accent on the current page when it is hovered', () => {
    const current = classesOf(render(2), 'button[aria-current="page"]')

    expect(hoverBackgrounds(current)).toEqual(['hover:bg-accent'])
  })

  it.each([
    ['previous', previous],
    ['next', next]
  ])('hovers the %s step only while it is enabled', (_name, classNames) => {
    expect(classNames).toContain('enabled:hover:bg-button-tertiary-hover')
    expect(
      hoverBackgrounds(classNames).filter(name => !name.includes('enabled:'))
    ).toEqual([])
  })

  it('leaves the list items unstyled so the hover sits on the button', () => {
    const items = classesOf(render(3), 'li:first-child')

    expect(hoverBackgrounds(items)).toEqual([])
  })
})

describe('Pagination disabled steps', () => {
  it.each([
    ['previous', 1, 'Go to previous page'],
    ['next', 5, 'Go to next page']
  ])('mutes the %s step when it is disabled', (_name, currentPage, label) => {
    const classNames = classesOf(
      render(currentPage),
      `button[aria-label="${label}"][disabled]`
    )

    expect(classNames).toContain('disabled:text-foreground-subtle')
  })
})

describe('Pagination current page', () => {
  it('mirrors the light accent fill in dark mode', () => {
    const current = classesOf(render(2), 'button[aria-current="page"]')

    expect(current).toEqual(
      expect.arrayContaining([
        'bg-accent',
        'text-primary-10',
        'dark:text-primary-100',
        'dark:hover:text-primary-100'
      ])
    )
    expect(current.filter(name => name.includes('primary-30'))).toEqual([])
  })

  it('presses an unselected page number onto the dark accent', () => {
    const pageNumber = classesOf(render(1), 'button[aria-label="Go to page 2"]')

    expect(pageNumber).toEqual(
      expect.arrayContaining([
        'active:bg-accent',
        'dark:active:text-primary-100'
      ])
    )
  })
})

describe('Pagination focus ring', () => {
  it.each([
    ['a page number', 1, 'Go to page 2'],
    ['the current page', 2, 'Go to page 2'],
    ['the previous step', 3, 'Go to previous page'],
    ['the next step', 3, 'Go to next page']
  ])('shows the library focus ring on %s', (_name, currentPage, label) => {
    expect(
      classesOf(render(currentPage), `button[aria-label="${label}"]`)
    ).toEqual(expect.arrayContaining(['focus-visible:focus-ring']))
  })
})
