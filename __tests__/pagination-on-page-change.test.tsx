/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { Pagination } from '../src/components/Pagination'

const props = {
  currentPage: 2,
  numberOfItemsPerPage: 10,
  totalNumberOfFilteredItems: 50
}

describe('Pagination page change', () => {
  it('calls onPageChange with the page pressed', () => {
    const onPageChange = jest.fn<(page: number) => void>()
    render(<Pagination {...props} onPageChange={onPageChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }))

    expect(onPageChange.mock.calls).toEqual([[3], [3]])
  })

  it('accepts a plain callback such as a router push', () => {
    const pushed: string[] = []
    const push = (page: number) => {
      pushed.push(`?page=${page}`)
    }
    render(<Pagination {...props} onPageChange={push} />)

    fireEvent.click(screen.getByRole('button', { name: 'Go to previous page' }))

    expect(pushed).toEqual(['?page=1'])
  })

  it('still calls the deprecated setCurrentPage', () => {
    const setCurrentPage = jest.fn<(page: number) => void>()
    render(<Pagination {...props} setCurrentPage={setCurrentPage} />)

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 4' }))

    expect(setCurrentPage).toHaveBeenCalledWith(4)
  })

  it('prefers onPageChange when both are given', () => {
    const onPageChange = jest.fn<(page: number) => void>()
    const setCurrentPage = jest.fn<(page: number) => void>()
    render(
      <Pagination
        {...props}
        onPageChange={onPageChange}
        setCurrentPage={setCurrentPage}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 1' }))

    expect(onPageChange).toHaveBeenCalledWith(1)
    expect(setCurrentPage).not.toHaveBeenCalled()
  })
})
