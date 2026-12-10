import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { BsPersonFill } from '../src/assets'
import { Input } from '../src/components/Input'
import { Password } from '../src/components/Password'

const unescape = (value: string) =>
  value.replace(/&amp;/g, '&').replace(/&gt;/g, '>').replace(/&lt;/g, '<')

const inputClasses = (element: React.ReactElement) => {
  const tag = renderToStaticMarkup(element).match(/<input\b[^>]*>/)?.[0] ?? ''
  return unescape(tag.match(/\sclass="([^"]*)"/)?.[1] ?? '').split(' ')
}

const svgCount = (element: React.ReactElement) =>
  renderToStaticMarkup(element).match(/<svg\b/g)?.length ?? 0

const hideCancel = '[&::-webkit-search-cancel-button]:appearance-none'
const noop = () => {}

describe('Input native controls', () => {
  it('hides the native search cancel button when the field has its own clear button', () => {
    expect(
      inputClasses(
        <Input
          type="search"
          variant="primary"
          aria-label="Search"
          onClear={noop}
        />
      )
    ).toContain(hideCancel)
  })

  it('keeps hiding the native search cancel button when className is passed', () => {
    expect(
      inputClasses(
        <Input
          type="search"
          variant="primary"
          aria-label="Search"
          onClear={noop}
          className="w-full"
        />
      )
    ).toContain(hideCancel)
  })

  it('keeps the native search cancel button without onClear', () => {
    expect(
      inputClasses(
        <Input type="search" variant="primary" aria-label="Search" />
      )
    ).not.toContain(hideCancel)
  })

  it('keeps the native search cancel button when clearable is false', () => {
    expect(
      inputClasses(
        <Input
          type="search"
          variant="primary"
          aria-label="Search"
          onClear={noop}
          clearable={false}
        />
      )
    ).not.toContain(hideCancel)
  })

  it('keeps the native search cancel button when the field is read-only', () => {
    expect(
      inputClasses(
        <Input
          type="search"
          variant="primary"
          aria-label="Search"
          onClear={noop}
          readOnly
          value="acme"
        />
      )
    ).not.toContain(hideCancel)
  })
})

describe('Password native controls', () => {
  it('hides the Edge password reveal button', () => {
    expect(inputClasses(<Password aria-label="Password" />)).toContain(
      '[&::-ms-reveal]:hidden'
    )
  })

  it('hides the Edge password reveal button without the mask toggle', () => {
    expect(
      inputClasses(<Password aria-label="Password" toggleMask={false} />)
    ).toContain('[&::-ms-reveal]:hidden')
  })
})

describe('Input startSideChild', () => {
  it('shows the magnifier on a search field by default', () => {
    expect(
      svgCount(<Input type="search" variant="primary" aria-label="Search" />)
    ).toBe(1)
  })

  it.each([
    ['null', null],
    ['false', false]
  ])('removes the magnifier when startSideChild is %s', (_, startSideChild) => {
    expect(
      svgCount(
        <Input
          type="search"
          variant="primary"
          aria-label="Search"
          startSideChild={startSideChild}
        />
      )
    ).toBe(0)
  })

  it('replaces the magnifier with a custom icon', () => {
    const html = renderToStaticMarkup(
      <Input
        type="search"
        variant="primary"
        aria-label="Search"
        startSideChild={
          <BsPersonFill data-testid="person" aria-hidden="true" />
        }
      />
    )
    expect(html.match(/<svg\b/g)).toHaveLength(1)
    expect(html).toContain('data-testid="person"')
  })
})
