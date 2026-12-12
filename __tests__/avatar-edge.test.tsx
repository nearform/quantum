import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Avatar } from '../src/components/Avatar'

const rootClasses = (element: React.ReactElement) => {
  const html = renderToStaticMarkup(element)
  return html.match(/^<span[^>]*class="([^"]*)"/)?.[1].split(' ') ?? []
}

describe('Avatar edge', () => {
  it.each([
    ['initials', <Avatar key="initials" name="Ada Lovelace" />],
    ['icon', <Avatar key="icon" />],
    ['image', <Avatar key="image" name="Ada Lovelace" src="/ada.png" />],
    ['square', <Avatar key="square" name="Ada Lovelace" shape="square" />]
  ])('draws a border-subtle edge on the %s avatar', (_, element) => {
    const classes = rootClasses(element)
    expect(classes).toContain('border')
    expect(classes).toContain('border-border-subtle')
    expect(classes).toContain('bg-background-alt')
  })

  it('keeps the edge when a consumer adds their own classes', () => {
    const classes = rootClasses(
      <Avatar name="Ada Lovelace" className="ring-2 ring-background" />
    )
    expect(classes).toContain('border-border-subtle')
    expect(classes).toContain('ring-background')
  })
})
