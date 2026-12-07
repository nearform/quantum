/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { ChatInput } from '../src/components/Chat'
import { textareaVariants } from '../src/components/Textarea'
import { buttonVariants } from '../src/components/Button'
import { cn } from '../src/lib/utils'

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

const textarea = () => container!.querySelector('textarea')!
const sendButton = () =>
  container!.querySelector<HTMLButtonElement>('button[type="submit"]')!

const classesOf = (el: Element) => new Set(el.className.split(/\s+/))

const typeInto = (el: HTMLTextAreaElement, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    'value'
  )!.set!
  act(() => {
    setter.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('ChatInput', () => {
  it('uses the primary Textarea classes for its field', () => {
    mount(<ChatInput />)

    const classes = classesOf(textarea())
    for (const cls of cn(textareaVariants({ variant: 'primary' })).split(' ')) {
      expect(classes).toContain(cls)
    }
    expect(classes).toContain('focus-visible:shadow-brandGreen')
    expect(classes).not.toContain('focus:ring-1')
    expect(classes).not.toContain('disabled:opacity-50')
  })

  it('uses the primary Button classes for its send button', () => {
    mount(<ChatInput />)

    const classes = classesOf(sendButton())
    for (const cls of buttonVariants({ variant: 'primary', size: null }).split(
      ' '
    )) {
      expect(classes).toContain(cls)
    }
    expect(classes).toContain('focus-visible:shadow-brandGreen')
    expect(classes).not.toContain('focus:shadow-brandGreen')
    expect(classes).toContain('disabled:bg-button-primary-disabled')
    expect(classes).not.toContain('disabled:opacity-50')
    expect(sendButton().getAttribute('aria-label')).toBe('Send message')
  })

  it('labels the send button with sendLabel when given', () => {
    mount(<ChatInput sendLabel="Envoyer" />)

    expect(sendButton().getAttribute('aria-label')).toBe('Envoyer')
  })

  it('switches the field to the disabled Textarea variant when disabled', () => {
    mount(<ChatInput disabled />)

    expect(textarea().disabled).toBe(true)
    const classes = classesOf(textarea())
    for (const cls of cn(textareaVariants({ variant: 'disabled' })).split(
      ' '
    )) {
      expect(classes).toContain(cls)
    }
    expect(sendButton().disabled).toBe(true)
  })

  it('disables send until there is non-whitespace text', () => {
    mount(<ChatInput />)
    expect(sendButton().disabled).toBe(true)

    typeInto(textarea(), '   ')
    expect(sendButton().disabled).toBe(true)

    typeInto(textarea(), 'hi')
    expect(sendButton().disabled).toBe(false)
  })

  it('sends the trimmed message on Enter and clears the field', () => {
    const onSend = jest.fn()
    mount(<ChatInput onSend={onSend} />)

    typeInto(textarea(), '  hello  ')
    act(() => {
      textarea().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
      )
    })

    expect(onSend).toHaveBeenCalledWith('hello')
    expect(textarea().value).toBe('')
  })

  it('sends on clicking the send button', () => {
    const onSend = jest.fn()
    mount(<ChatInput onSend={onSend} />)

    typeInto(textarea(), 'hello')
    act(() => {
      sendButton().click()
    })

    expect(onSend).toHaveBeenCalledWith('hello')
  })
})
