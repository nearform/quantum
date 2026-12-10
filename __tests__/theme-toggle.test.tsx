/**
 * @jest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { act } from 'react-dom/test-utils'

import { ThemeToggle } from '../src/components/ThemeToggle'
import { setTheme, themeInitScript } from '../src/theme-init'

let systemDark = false
const systemListeners = new Set<() => void>()

Object.defineProperty(window, 'matchMedia', {
  value: (query: string) => ({
    get matches() {
      return systemDark
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_: string, listener: () => void) =>
      systemListeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      systemListeners.delete(listener),
    dispatchEvent: () => false
  })
})

const setSystemDark = (dark: boolean) =>
  act(() => {
    systemDark = dark
    systemListeners.forEach(listener => listener())
  })

const html = document.documentElement
const roots: Root[] = []

beforeEach(() => {
  html.classList.remove('dark', 'light')
  html.removeAttribute('data-theme')
  localStorage.clear()
  systemDark = false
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

  it('toggles data-theme on <html>, stores the choice and updates the label', () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    act(() => button.click())

    expect(html.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(labelOf(button)).toBe('Use light theme')

    act(() => button.click())

    expect(html.dataset.theme).toBe('light')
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

    expect(html.dataset.theme).toBe('dark')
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

  it('ignores a dark class added by something else', async () => {
    const button = mount(<ThemeToggle />).querySelector('button')!

    await act(async () => {
      html.classList.add('dark')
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

  describe('with a theme pair of the app’s own', () => {
    const OceanToggle = (
      props: Partial<React.ComponentProps<typeof ThemeToggle>>
    ) => <ThemeToggle light="ocean-light" dark="ocean-dark" {...props} />

    it('switches between the pair and labels the dark half as dark', () => {
      const changes: string[] = []
      html.setAttribute('data-theme', 'ocean-light')
      const button = mount(
        <OceanToggle onThemeChange={theme => changes.push(theme)} />
      ).querySelector('button')!

      expect(labelOf(button)).toBe('Use dark theme')

      act(() => button.click())

      expect(html.dataset.theme).toBe('ocean-dark')
      expect(localStorage.getItem('theme')).toBe('ocean-dark')
      expect(labelOf(button)).toBe('Use light theme')

      act(() => button.click())

      expect(html.dataset.theme).toBe('ocean-light')
      expect(labelOf(button)).toBe('Use dark theme')
      expect(changes).toEqual(['ocean-dark', 'ocean-light'])
    })

    it.each([
      [false, 'ocean-light'],
      [true, 'ocean-dark']
    ])(
      'follows the system into the pair when nothing is stored (prefers dark: %p)',
      (dark, expected) => {
        systemDark = dark
        mount(<OceanToggle />)

        expect(html.dataset.theme).toBe(expected)
      }
    )

    it('follows the system when it changes and nothing is stored', () => {
      const button = mount(<OceanToggle />).querySelector('button')!

      setSystemDark(true)

      expect(html.dataset.theme).toBe('ocean-dark')
      expect(labelOf(button)).toBe('Use light theme')

      setSystemDark(false)

      expect(html.dataset.theme).toBe('ocean-light')
    })

    it('keeps its own pair when a toggle with another pair mounts later', () => {
      mount(<OceanToggle />)
      const other = roots.length
      mount(<ThemeToggle />)
      act(() => roots.splice(other, 1)[0].unmount())

      setSystemDark(true)

      expect(html.dataset.theme).toBe('ocean-dark')
    })

    it('keeps a stored choice when the system changes', () => {
      localStorage.setItem('theme', 'ocean-light')
      mount(<OceanToggle />)

      setSystemDark(true)

      expect(html.dataset.theme).toBe('ocean-light')
    })

    it('applies a stored half of the pair without themes', () => {
      localStorage.setItem('theme', 'ocean-dark')
      const button = mount(<OceanToggle />).querySelector('button')!

      expect(html.dataset.theme).toBe('ocean-dark')
      expect(labelOf(button)).toBe('Use light theme')
    })

    it('falls back to the pair when another tab clears storage', () => {
      localStorage.setItem('theme', 'ocean-dark')
      mount(<OceanToggle />)

      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', { key: null, newValue: null })
        )
      })

      expect(html.dataset.theme).toBe('ocean-light')
    })

    it('switches from a theme outside the pair to its dark half', () => {
      html.setAttribute('data-theme', 'light')
      const button = mount(<OceanToggle />).querySelector('button')!

      act(() => button.click())

      expect(html.dataset.theme).toBe('ocean-dark')
    })
  })

  it('follows the system into its own themes without a pair', () => {
    systemDark = true
    const button = mount(<ThemeToggle />).querySelector('button')!

    expect(html.dataset.theme).toBe('dark')

    setSystemDark(false)

    expect(html.dataset.theme).toBe('light')
    expect(labelOf(button)).toBe('Use dark theme')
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

  it('sets data-theme when dark is stored', () => {
    localStorage.setItem('theme', 'dark')
    run()

    expect(html.dataset.theme).toBe('dark')
  })

  it('sets data-theme when light is stored', () => {
    localStorage.setItem('theme', 'light')
    run()

    expect(html.dataset.theme).toBe('light')
  })

  it('follows the system preference when nothing is stored', () => {
    run()

    expect(html.dataset.theme).toBe('light')
  })
})
