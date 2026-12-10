import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import * as entryPoint from '../src/index'
import { Calendar } from '../src/components/Calendar'
import { DirectionProvider } from '../src/direction'

const MONTH = new Date(2024, 5, 1)

const calendarRoot = (html: string) => html.match(/^<div[^>]*>/)![0]

describe('DirectionProvider', () => {
  it('is exported from the package entry point with useDirection', () => {
    expect(entryPoint.DirectionProvider).toBe(DirectionProvider)
    expect(typeof entryPoint.useDirection).toBe('function')
  })
})

describe('Calendar direction', () => {
  it('adds no dir attribute outside a right-to-left provider', () => {
    const html = renderToStaticMarkup(<Calendar defaultMonth={MONTH} />)
    expect(calendarRoot(html)).not.toContain('dir=')
  })

  it('takes rtl from DirectionProvider', () => {
    const html = renderToStaticMarkup(
      <DirectionProvider dir="rtl">
        <Calendar defaultMonth={MONTH} />
      </DirectionProvider>
    )
    expect(calendarRoot(html)).toContain('dir="rtl"')
  })

  it('lets its own dir prop win over the provider', () => {
    const html = renderToStaticMarkup(
      <DirectionProvider dir="rtl">
        <Calendar defaultMonth={MONTH} dir="ltr" />
      </DirectionProvider>
    )
    expect(calendarRoot(html)).toContain('dir="ltr"')
  })
})
