/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { DateInput } from '../src/components/DateInput'
import { Input } from '../src/components/Input'
import { Label } from '../src/components/Label'
import { Password } from '../src/components/Password'
import { Textarea } from '../src/components/Textarea'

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

const classesOf = (el: Element | null) => Array.from(el?.classList ?? [])

describe('field labels', () => {
  const labelClasses = classesOf(
    render(<Label>Name</Label>).querySelector('label')
  ).filter(name => !name.startsWith('dark:text-'))

  it.each([
    ['Input', <Input key="i" variant="primary" type="text" labelText="Name" />],
    ['Password', <Password key="p" labelText="Name" />],
    ['Textarea', <Textarea key="t" variant="primary" labelText="Name" />],
    ['DateInput', <DateInput key="d" labelText="Name" />]
  ])('%s labelText renders with the Label styles', (_, element) => {
    const label = render(element).querySelector('label')
    expect(label?.textContent).toBe('Name')
    expect(classesOf(label)).toEqual(expect.arrayContaining(labelClasses))
    expect(classesOf(label)).toEqual(
      expect.arrayContaining([
        'text-sm',
        'font-medium',
        'text-foreground',
        'dark:text-foreground-dark'
      ])
    )
    expect(classesOf(label)).not.toContain('dark:text-foreground-inverse')
    const control = document.getElementById(label!.htmlFor)
    expect(control).not.toBeNull()
  })

  it('Label size="md" uses the base font size', () => {
    const label = render(<Label size="md">Name</Label>).querySelector('label')
    expect(classesOf(label)).toContain('text-base')
  })
})

describe('font-size classes in src/', () => {
  const SRC = path.join(__dirname, '../src')
  const files = (fs.readdirSync(SRC, { recursive: true }) as string[]).filter(
    file => /\.tsx?$/.test(file)
  )

  it('uses no text-m or text-md class', () => {
    const offenders = files.filter(file =>
      /(?<![-\w])text-(?:m|md)(?![-\w])/.test(
        fs.readFileSync(path.join(SRC, file), 'utf8')
      )
    )
    expect(offenders).toEqual([])
  })
})
