/**
 * @jest-environment jsdom
 */
import { afterEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { AppHeaderMenuButton } from '../src/components/AppHeader'
import { WebsiteHeaderMenuButton } from '../src/components/WebsiteHeader'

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

const labelOf = (element: React.ReactElement) => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    root = createRoot(container!)
    root.render(element)
  })
  return container.querySelector('button')!.getAttribute('aria-label')
}

describe.each([
  ['AppHeaderMenuButton', AppHeaderMenuButton],
  ['WebsiteHeaderMenuButton', WebsiteHeaderMenuButton]
])('%s', (_, MenuButton) => {
  it.each([
    [false, 'Open menu'],
    [true, 'Close menu']
  ])('defaults the label when open is %s to %s', (open, label) => {
    expect(labelOf(<MenuButton open={open} />)).toBe(label)
  })

  it.each([
    [false, 'Ouvrir le menu'],
    [true, 'Fermer le menu']
  ])('uses the caller label when open is %s: %s', (open, label) => {
    expect(
      labelOf(
        <MenuButton
          open={open}
          openMenuLabel="Ouvrir le menu"
          closeMenuLabel="Fermer le menu"
        />
      )
    ).toBe(label)
  })
})
