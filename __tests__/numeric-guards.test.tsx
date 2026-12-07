/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'

import { Pagination } from '../src/components/Pagination'
import { StepperNav } from '../src/components/Stepper'
import { StepsIndicator } from '../src/components/StepsIndicator'
import { toCount } from '../src/lib/utils'

describe('toCount', () => {
  it.each([
    [3, 3],
    [2.7, 2],
    [0, 0],
    [-1, 0],
    [-0.5, 0],
    [NaN, 0],
    [Infinity, 0],
    [-Infinity, 0]
  ])('turns %p into %p', (input, expected) => {
    expect(toCount(input)).toBe(expected)
  })
})

describe('StepsIndicator with a bad length', () => {
  it.each([
    [-1, 0],
    [2.5, 2],
    [NaN, 0],
    [0, 0]
  ])('renders %p as %p steps without throwing', (length, steps) => {
    render(<StepsIndicator length={length} onClick={() => {}} />)

    expect(screen.getByRole('group').querySelectorAll('button')).toHaveLength(
      steps
    )
  })

  it('labels steps against the whole-number total', () => {
    render(<StepsIndicator length={2.5} onClick={() => {}} />)

    expect(screen.getByRole('button', { name: 'Step 2 of 2' })).toBeTruthy()
  })
})

describe('StepperNav with a bad currentStep', () => {
  it.each([-1, 0.5, NaN, 0])(
    'treats %p as the first step: Back disabled, Next goes to 1',
    async currentStep => {
      const onStepChange = jest.fn()
      render(
        <StepperNav
          currentStep={currentStep}
          totalSteps={3}
          onStepChange={onStepChange}
          indicator="counter"
        />
      )

      expect(
        screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled')
      ).toBe(true)
      expect(screen.getByText('Step 1 of 3')).toBeTruthy()

      await userEvent.click(screen.getByRole('button', { name: 'Next' }))

      expect(onStepChange).toHaveBeenCalledWith(1)
    }
  )

  it('floors a fractional step', () => {
    render(<StepperNav currentStep={1.9} totalSteps={3} indicator="counter" />)

    expect(screen.getByText('Step 2 of 3')).toBeTruthy()
  })
})

describe('Pagination with a bad numberOfItemsPerPage', () => {
  const pageButtons = () =>
    screen.queryAllByRole('button', { name: /^Go to page/ })

  it.each([0, -10, NaN, 0.5])(
    'shows no pages for %p items per page',
    perPage => {
      render(
        <Pagination
          currentPage={1}
          setCurrentPage={() => {}}
          numberOfItemsPerPage={perPage}
          totalNumberOfFilteredItems={50}
        />
      )

      expect(pageButtons()).toHaveLength(0)
      expect(screen.queryByText('Infinity')).toBeNull()
      expect(
        screen
          .getByRole('button', { name: 'Go to next page' })
          .hasAttribute('disabled')
      ).toBe(true)
    }
  )

  it('floors a fractional page size', () => {
    render(
      <Pagination
        currentPage={1}
        setCurrentPage={() => {}}
        numberOfItemsPerPage={10.9}
        totalNumberOfFilteredItems={50}
      />
    )

    expect(pageButtons().map(button => button.textContent)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5'
    ])
  })
})

describe('Pagination with a bad currentPage or item count', () => {
  it.each([NaN, -3, 0])('treats currentPage %p as page 1', currentPage => {
    render(
      <Pagination
        currentPage={currentPage}
        setCurrentPage={() => {}}
        numberOfItemsPerPage={10}
        totalNumberOfFilteredItems={50}
      />
    )

    expect(
      screen
        .getByRole('button', { name: 'Go to page 1' })
        .getAttribute('aria-current')
    ).toBe('page')
  })

  it.each([NaN, -50])('shows no pages for %p items', items => {
    render(
      <Pagination
        currentPage={1}
        setCurrentPage={() => {}}
        numberOfItemsPerPage={10}
        totalNumberOfFilteredItems={items}
      />
    )

    expect(
      screen.queryAllByRole('button', { name: /^Go to page/ })
    ).toHaveLength(0)
  })
})
