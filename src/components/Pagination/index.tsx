'use client'

import React from 'react'
import { cva } from 'class-variance-authority'
import { resolveRenamedProp } from '../../lib/deprecated.ts'
import { cn, toCount } from '../../lib/utils.ts'
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs'

type PaginationChangeProps =
  | {
      /** Called with the page to show when a page or step button is pressed. */
      onPageChange: (page: number) => void
      /** @deprecated Use `onPageChange`. Removed in 3.0. */
      setCurrentPage?: (page: number) => void
    }
  | {
      /** Called with the page to show when a page or step button is pressed. */
      onPageChange?: (page: number) => void
      /** @deprecated Use `onPageChange`. Removed in 3.0. */
      setCurrentPage: (page: number) => void
    }

interface PaginationOwnProps {
  currentPage: number
  numberOfItemsPerPage: number
  totalNumberOfFilteredItems: number
  label?: string
  previousLabel?: string
  nextLabel?: string
  pageLabel?: (page: number) => string
}

const PaginationVariants = cva([
  'box-border',
  'font-sans',
  'leading-normal',
  '[&>*]:flex',
  '[&>*]:flex-wrap',
  '[&>*]:items-center',
  '[&>*]:justify-center',
  'mx-auto',
  'max-w-full',
  'w-fit'
])

const PageNumberStyles = cva([
  'quantum-reset',
  'flex',
  'items-center',
  'justify-center',
  'enabled:cursor-pointer',
  'min-w-10',
  'h-10',
  'px-3',
  'py-2',
  'rounded-md',
  'text-foreground-muted',
  'hover:bg-button-tertiary-hover',
  'active:bg-accent',
  'active:text-accent-foreground',
  'focus-visible:focus-ring'
])

const PageNumberActiveStyles = cva([
  'bg-accent',
  'text-accent-foreground',
  'hover:bg-accent',
  'hover:text-accent-foreground'
])

const StepButtonStyles = cva([
  'quantum-reset',
  'flex',
  'items-center',
  'justify-center',
  'enabled:cursor-pointer',
  'h-10',
  'px-4',
  'rounded-md',
  'text-foreground',
  'enabled:hover:bg-button-tertiary-hover',
  'disabled:text-disabled-foreground',
  'focus-visible:focus-ring'
])

const noOfSiblings = 1
const noOfPagesShown = noOfSiblings * 2 + 5

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

const pageWindow = (currentPage: number, totalPages: number) => {
  if (totalPages <= noOfPagesShown) {
    return {
      pageNumbers: range(1, totalPages),
      showLeftDots: false,
      showRightDots: false
    }
  }
  if (currentPage <= noOfPagesShown - 3) {
    return {
      pageNumbers: [...range(1, noOfPagesShown - 2), totalPages],
      showLeftDots: false,
      showRightDots: true
    }
  }
  if (currentPage < totalPages - 3) {
    return {
      pageNumbers: [
        1,
        ...range(
          Math.max(2, currentPage - noOfSiblings),
          Math.min(totalPages - 1, currentPage + noOfSiblings)
        ),
        totalPages
      ],
      showLeftDots: true,
      showRightDots: true
    }
  }
  return {
    pageNumbers: [1, ...range(totalPages - noOfPagesShown + 3, totalPages)],
    showLeftDots: true,
    showRightDots: false
  }
}

export type PaginationProps = PaginationOwnProps &
  PaginationChangeProps &
  Omit<
    React.ComponentPropsWithoutRef<'nav'>,
    keyof PaginationOwnProps | keyof PaginationChangeProps
  >

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      className,
      currentPage,
      onPageChange,
      setCurrentPage,
      numberOfItemsPerPage,
      totalNumberOfFilteredItems,
      label = 'Pagination',
      previousLabel = 'Go to previous page',
      nextLabel = 'Go to next page',
      pageLabel = page => `Go to page ${page}`,
      ...props
    },
    ref
  ) => {
    const currentRowsLength = toCount(totalNumberOfFilteredItems ?? 0)
    const perPage = toCount(numberOfItemsPerPage)

    const totalPages = React.useMemo(
      () => (perPage > 0 ? Math.ceil(currentRowsLength / perPage) : 0),
      [currentRowsLength, perPage]
    )

    const activePage = Math.min(
      Math.max(toCount(currentPage), 1),
      Math.max(totalPages, 1)
    )

    const { pageNumbers, showLeftDots, showRightDots } = React.useMemo(
      () => pageWindow(activePage, totalPages),
      [activePage, totalPages]
    )

    const onChange = resolveRenamedProp(
      'Pagination',
      { current: 'onPageChange', deprecated: 'setCurrentPage' },
      onPageChange,
      setCurrentPage
    )

    const changePage = (page: number) => onChange?.(page)

    const goToNextPage = () => {
      if (activePage < totalPages) changePage(activePage + 1)
    }

    const goToPrevPage = () => {
      if (activePage > 1) changePage(activePage - 1)
    }
    return (
      <nav
        aria-label={label}
        className={cn(PaginationVariants(), className)}
        ref={ref}
        {...props}
      >
        <ul className="quantum-reset">
          <li>
            <button
              type="button"
              aria-label={previousLabel}
              className={StepButtonStyles()}
              onClick={goToPrevPage}
              disabled={activePage <= 1}
            >
              <BsChevronLeft
                aria-hidden="true"
                className={'w-3 rtl:-scale-x-100'}
              />
            </button>
          </li>

          {pageNumbers.map(pgNumber => (
            <React.Fragment key={pgNumber}>
              {pgNumber === totalPages && showRightDots ? (
                <li
                  aria-hidden="true"
                  className="box-border flex items-center justify-center min-w-10 h-10 px-3 text-foreground-muted"
                >
                  ...
                </li>
              ) : null}

              <li>
                <button
                  type="button"
                  aria-label={pageLabel(pgNumber)}
                  aria-current={activePage === pgNumber ? 'page' : undefined}
                  onClick={() => changePage(pgNumber)}
                  className={cn(
                    PageNumberStyles(),
                    activePage === pgNumber && PageNumberActiveStyles()
                  )}
                >
                  <span className="block text-sm">{pgNumber}</span>
                </button>
              </li>

              {pgNumber === 1 && showLeftDots ? (
                <li
                  aria-hidden="true"
                  className="box-border flex items-center justify-center min-w-10 h-10 px-3 text-foreground-muted"
                >
                  ...
                </li>
              ) : null}
            </React.Fragment>
          ))}

          <li>
            <button
              type="button"
              aria-label={nextLabel}
              className={StepButtonStyles()}
              onClick={goToNextPage}
              disabled={activePage >= totalPages}
            >
              <BsChevronRight
                aria-hidden="true"
                className={'w-3 rtl:-scale-x-100'}
              />
            </button>
          </li>
        </ul>
      </nav>
    )
  }
)

Pagination.displayName = 'Pagination'
