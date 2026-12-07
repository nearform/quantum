/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { Password } from '../src/components/Password'
import { textareaVariants } from '../src/components/Textarea'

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
  return container
}

describe('textareaVariants', () => {
  it('applies the primary variant when no variant is given', () => {
    expect(textareaVariants()).toBe(textareaVariants({ variant: 'primary' }))
    expect(textareaVariants()).toContain('border-border')
  })
})

describe('Password', () => {
  it('disables the show/hide toggle when the field is disabled', () => {
    const el = render(<Password disabled defaultValue="secret" />)
    const toggle = el.querySelector('button')!
    const input = el.querySelector('input')!

    expect(toggle.disabled).toBe(true)

    act(() => {
      toggle.click()
    })

    expect(input.type).toBe('password')
  })

  it('re-masks a revealed value when the field becomes disabled', () => {
    const el = render(<Password defaultValue="secret" />)
    const input = el.querySelector('input')!

    act(() => {
      el.querySelector('button')!.click()
    })
    expect(input.type).toBe('text')

    act(() => {
      root!.render(<Password disabled defaultValue="secret" />)
    })
    expect(input.type).toBe('password')

    act(() => {
      root!.render(<Password defaultValue="secret" />)
    })
    expect(input.type).toBe('password')
  })

  it('keeps the toggle enabled when the field is enabled', () => {
    const el = render(<Password defaultValue="secret" />)
    const toggle = el.querySelector('button')!
    const input = el.querySelector('input')!

    expect(toggle.disabled).toBe(false)

    act(() => {
      toggle.click()
    })

    expect(input.type).toBe('text')
  })
})
