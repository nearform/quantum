/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Button } from '../src/components/Button'
import { HeroButton } from '../src/components/HeroButton'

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

const button = () => container!.querySelector('button')!

describe.each([
  ['Button', Button],
  ['HeroButton', HeroButton]
] as const)('%s type', (_name, Component) => {
  it('defaults to type="button"', () => {
    mount(<Component>Help</Component>)

    expect(button().getAttribute('type')).toBe('button')
  })

  it.each(['submit', 'reset'] as const)('keeps an explicit type="%s"', type => {
    mount(<Component type={type}>Go</Component>)

    expect(button().getAttribute('type')).toBe(type)
  })

  it('does not submit the enclosing form by default', () => {
    const onSubmit = jest.fn((e: React.FormEvent) => e.preventDefault())
    const onClick = jest.fn()
    mount(
      <form onSubmit={onSubmit}>
        <Component onClick={onClick}>Help</Component>
      </form>
    )

    act(() => {
      button().click()
    })

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the enclosing form with type="submit"', () => {
    const onSubmit = jest.fn((e: React.FormEvent) => e.preventDefault())
    mount(
      <form onSubmit={onSubmit}>
        <Component type="submit">Save</Component>
      </form>
    )

    act(() => {
      button().click()
    })

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('puts no type on an asChild link', () => {
    mount(
      <Component asChild>
        <a href="/docs">Docs</a>
      </Component>
    )

    const link = container!.querySelector('a')!
    expect(container!.querySelector('button')).toBeNull()
    expect(link.hasAttribute('type')).toBe(false)
  })
})
