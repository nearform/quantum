import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Chip } from '../src/components/Chip'

const buttonClasses = (html: string) =>
  (html.match(/<button\b[^>]*class="([^"]*)"/)?.[1] ?? '')
    .split(/\s+/)
    .filter(Boolean)

describe('Chip className', () => {
  it('merges a caller className with its own classes', () => {
    const classes = buttonClasses(
      renderToStaticMarkup(<Chip className="ml-2">Tag</Chip>)
    )

    expect(classes).toContain('ml-2')
    expect(classes).toContain('border-2')
    expect(classes).toContain('focus-visible:shadow-brandGreen')
  })
})
