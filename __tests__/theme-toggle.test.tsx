/**
 * @jest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { ThemeToggle } from '../src/components/ThemeToggle'
import { setTheme, themeInitScript } from '../src/theme-init'

Object.defineProperty(window, 'matchMedia', {
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false
  })
})

const html = document.documentElement
const roots: Root[] = []

beforeEach(() => {
  html.classList.remove('dark', 'light')
  html.removeAttribute('data-theme')
  localStorage.clear()
})

afterEach(() => {
  act(() => roots.splice(0).forEach(root => root.unmount()))
  document.body.innerHTML = ''
})

const mount = (ui: React.ReactElement) => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  roots.push(root)
  act(() => {
    root.render(ui)
  })
  return container
}

const labelOf = (button: Element) => button.getAttribute('aria-label')

describe('ThemeToggle', () => {
  it('offers the dark theme when the page is light', () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    expect(labelOf(button)).toBe('Use dark theme')
  })

  it('toggles data-theme and the dark class on <html>, stores the choice and updates the label', () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    act(() => button.click())

    expect(html.dataset.theme).toBe('dark')
    expect(html.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(labelOf(button)).toBe('Use light theme')

    act(() => button.click())

    expect(html.dataset.theme).toBe('light')
    expect(html.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')
    expect(labelOf(button)).toBe('Use dark theme')
  })

  it('calls onThemeChange with the new theme', () => {
    const changes: string[] = []
    const container = mount(
      <ThemeToggle onThemeChange={theme => changes.push(theme)} />
    )

    act(() => container.querySelector('button')!.click())

    expect(changes).toEqual(['dark'])
  })

  it('applies a stored theme to <html> on mount', () => {
    localStorage.setItem('theme', 'dark')
    const button = mount(<ThemeToggle />).querySelector('button')!

    expect(html.classList.contains('dark')).toBe(true)
    expect(labelOf(button)).toBe('Use light theme')
  })

  it('follows data-theme when something else changes it', async () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    await act(async () => {
      html.setAttribute('data-theme', 'dark')
      await Promise.resolve()
    })

    expect(labelOf(button)).toBe('Use light theme')
  })

  it('follows the dark class when something else changes it', async () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    await act(async () => {
      html.classList.add('dark')
      await Promise.resolve()
    })

    expect(html.dataset.theme).toBe('dark')
    expect(labelOf(button)).toBe('Use light theme')

    await act(async () => {
      html.classList.remove('dark')
      await Promise.resolve()
    })

    expect(html.dataset.theme).toBe('light')
    expect(labelOf(button)).toBe('Use dark theme')
  })

  it('follows setTheme', async () => {
    const changes: string[] = []
    const button = mount(
      <ThemeToggle onThemeChange={theme => changes.push(theme)} />
    ).querySelector('button')!

    await act(async () => {
      setTheme('dark')
      await Promise.resolve()
    })

    expect(labelOf(button)).toBe('Use light theme')
    expect(changes).toEqual([])
  })

  it('leaves a theme already on <html> alone when nothing is stored', () => {
    html.setAttribute('data-theme', 'ocean')
    const button = mount(<ThemeToggle />).querySelector('button')!

    expect(html.dataset.theme).toBe('ocean')
    expect(labelOf(button)).toBe('Use dark theme')
  })

  it('applies a stored theme of the app’s own that it was given', () => {
    localStorage.setItem('theme', 'coral')
    mount(<ThemeToggle themes={['coral']} />)

    expect(html.dataset.theme).toBe('coral')
  })

  it('ignores a stored value that is not light or dark', () => {
    localStorage.setItem('theme', 'system')
    mount(<ThemeToggle />)

    expect(html.dataset.theme).toBe('light')
  })

  it('keeps a theme of the app’s own that the init script applied and switches from it to dark', () => {
    localStorage.setItem('theme', 'ocean')
    html.setAttribute('data-theme', 'ocean')
    const changes: string[] = []
    const button = mount(
      <ThemeToggle onThemeChange={theme => changes.push(theme)} />
    ).querySelector('button')!

    expect(html.dataset.theme).toBe('ocean')
    expect(html.classList.contains('dark')).toBe(false)
    expect(labelOf(button)).toBe('Use dark theme')

    act(() => button.click())

    expect(html.dataset.theme).toBe('dark')
    expect(changes).toEqual(['dark'])
  })

  describe('when another tab changes the stored theme', () => {
    const storeInOtherTab = (newValue: string | null, key: string | null) =>
      act(() => {
        window.dispatchEvent(new StorageEvent('storage', { key, newValue }))
      })

    it('follows a theme of the app’s own that setTheme stored there', () => {
      const button = mount(<ThemeToggle themes={['ocean']} />).querySelector(
        'button'
      )!

      storeInOtherTab('ocean', 'theme')

      expect(html.dataset.theme).toBe('ocean')
      expect(labelOf(button)).toBe('Use dark theme')

      storeInOtherTab('dark', 'theme')

      expect(html.dataset.theme).toBe('dark')
      expect(labelOf(button)).toBe('Use light theme')
    })

    it('falls back to the system when storage is cleared', () => {
      localStorage.setItem('theme', 'dark')
      mount(<ThemeToggle />)

      storeInOtherTab(null, null)

      expect(html.dataset.theme).toBe('light')
    })

    it.each(['system', 'forest'])(
      'follows the system when the stored %p is not a theme it knows',
      stored => {
        mount(<ThemeToggle themes={['ocean']} />)

        storeInOtherTab('dark', 'theme')
        storeInOtherTab(stored, 'theme')

        expect(html.dataset.theme).toBe('light')
      }
    )

    it('ignores other keys', () => {
      mount(<ThemeToggle />)

      storeInOtherTab('ocean', 'something-else')

      expect(html.dataset.theme).toBe('light')
    })
  })

  it('keeps multiple instances in sync', () => {
    const [a, b] = mount(
      <>
        <ThemeToggle />
        <ThemeToggle />
      </>
    ).querySelectorAll('button')

    act(() => a.click())

    expect(labelOf(a)).toBe('Use light theme')
    expect(labelOf(b)).toBe('Use light theme')

    act(() => b.click())

    expect(labelOf(a)).toBe('Use dark theme')
    expect(labelOf(b)).toBe('Use dark theme')
  })
})

describe('themeInitScript', () => {
  const run = () => new Function(themeInitScript)()

  it('sets data-theme and the dark class when dark is stored', () => {
    localStorage.setItem('theme', 'dark')
    run()

    expect(html.dataset.theme).toBe('dark')
    expect(html.classList.contains('dark')).toBe(true)
  })

  it('removes a server-rendered dark class when light is stored', () => {
    html.classList.add('dark')
    localStorage.setItem('theme', 'light')
    run()

    expect(html.classList.contains('dark')).toBe(false)
  })

  it('follows the system preference when nothing is stored', () => {
    html.classList.add('dark')
    run()

    expect(html.classList.contains('dark')).toBe(false)
  })
})
