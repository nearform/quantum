/**
 * @jest-environment jsdom
 */

import { afterEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Calendar } from '../src/components/Calendar'
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalTitle,
  type ModalCloseProps
} from '../src/components/Modal'
import { Pagination, type PaginationProps } from '../src/components/Pagination'
import { ThemeToggle } from '../src/components/ThemeToggle'

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  })
})

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true

const roots: Root[] = []

afterEach(() => {
  act(() => roots.splice(0).forEach(root => root.unmount()))
  document.body.innerHTML = ''
  document.documentElement.classList.remove('dark')
  localStorage.clear()
})

const mount = (ui: React.ReactElement) => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  roots.push(root)
  act(() => root.render(ui))
  return {
    container,
    rerender: (next: React.ReactElement) => act(() => root.render(next))
  }
}

describe('Pagination', () => {
  it('forwards an HTMLElement ref to the <nav> and accepts nav props', () => {
    const ref = React.createRef<HTMLElement>()
    const props: PaginationProps = {
      currentPage: 1,
      setCurrentPage: () => {},
      numberOfItemsPerPage: 10,
      totalNumberOfFilteredItems: 30,
      'aria-describedby': 'results'
    }

    mount(<Pagination ref={ref} {...props} />)

    expect(ref.current?.tagName).toBe('NAV')
    expect(ref.current?.getAttribute('aria-describedby')).toBe('results')
  })
})

describe('ThemeToggle', () => {
  it('uses translated labels for both themes', () => {
    const { container } = mount(
      <ThemeToggle lightLabel="Thème clair" darkLabel="Thème sombre" />
    )
    const button = container.querySelector('button')!

    expect(button.getAttribute('aria-label')).toBe('Thème sombre')

    act(() => button.click())

    expect(button.getAttribute('aria-label')).toBe('Thème clair')
  })
})

describe('ModalClose', () => {
  const renderModal = (closeProps: ModalCloseProps) =>
    mount(
      <Modal open>
        <ModalContent aria-describedby={undefined}>
          <ModalTitle>Title</ModalTitle>
          <ModalClose {...closeProps} />
        </ModalContent>
      </Modal>
    )

  const closeButton = () => {
    const buttons = document.body.querySelectorAll('button')
    return buttons[buttons.length - 1]
  }

  it('names the close button "Close" by default', () => {
    renderModal({})

    expect(closeButton().textContent).toBe('Close')
  })

  it('accepts a translated close label', () => {
    renderModal({ label: 'Fermer' })

    expect(closeButton().textContent).toBe('Fermer')
  })
})

describe('Calendar', () => {
  it('keeps the same nav arrow elements across re-renders', () => {
    const month = new Date(2024, 5, 1)
    const { container, rerender } = mount(
      <Calendar month={month} mode="single" />
    )
    const arrows = () =>
      Array.from(container.querySelectorAll('nav button svg'))
    const before = arrows()

    rerender(<Calendar month={month} mode="single" className="re-render" />)

    expect(before).toHaveLength(2)
    expect(arrows()).toEqual(before)
    arrows().forEach((arrow, i) => expect(arrow).toBe(before[i]))
  })
})
