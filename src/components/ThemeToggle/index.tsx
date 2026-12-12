'use client'

import * as React from 'react'
import { BsMoon, BsSun } from 'react-icons/bs'

import { IconButton, type IconButtonProps } from '../IconButton/index.tsx'
import {
  applyTheme as showTheme,
  DARK_SCHEME_QUERY as DARK_QUERY,
  setTheme,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY as STORAGE_KEY
} from '../../theme-init.ts'

/** A theme's name: `'light'`, `'dark'` or one of the app's own. */
type Theme = 'light' | 'dark' | (string & {})

const isBuiltIn = (name: string | null): name is 'light' | 'dark' =>
  name === 'light' || name === 'dark'

const appThemes = new Set<string>()

/** The pair a toggle switches between and the system picks from. */
type ThemePair = { light: string; dark: string }

const isKnown = (name: string | null): name is Theme =>
  isBuiltIn(name) || (name !== null && appThemes.has(name))

function readStored(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isKnown(stored) ? stored : null
  } catch {
    return null
  }
}

/**
 * The system preference, where there is one to ask. `matchMedia` is missing
 * wherever no rendering engine sits behind the DOM -- jsdom, which is what
 * most consumers' test suites run components in -- and the toggle falls back
 * to the light theme there, as `themeInitScript` does inside its `try`,
 * rather than throwing on render.
 */
function systemQuery(): MediaQueryList | null {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia(DARK_QUERY)
    : null
}

const systemTheme = (pair: ThemePair): Theme =>
  systemQuery()?.matches ? pair.dark : pair.light

const followsSystem = (name: string, pair: ThemePair) =>
  isBuiltIn(name) || name === pair.light || name === pair.dark

function resolveTheme(pair: ThemePair): Theme {
  return (
    readStored() ??
    document.documentElement.getAttribute(THEME_ATTRIBUTE) ??
    systemTheme(pair)
  )
}

const listeners = new Set<() => void>()

const notify = () => listeners.forEach(listener => listener())

function applyTheme(theme: Theme) {
  showTheme(theme)
  notify()
}

function subscribe(onChange: () => void, getPair: () => ThemePair) {
  listeners.add(onChange)

  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE]
  })

  const media = systemQuery()
  const onSystemChange = () => {
    const pair = getPair()
    if (!readStored() && followsSystem(getSnapshot(), pair)) {
      applyTheme(systemTheme(pair))
    }
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    applyTheme(
      isKnown(event.newValue) ? event.newValue : systemTheme(getPair())
    )
  }
  media?.addEventListener('change', onSystemChange)
  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(onChange)
    observer.disconnect()
    media?.removeEventListener('change', onSystemChange)
    window.removeEventListener('storage', onStorage)
  }
}

const getSnapshot = (): Theme =>
  document.documentElement.getAttribute(THEME_ATTRIBUTE) || 'light'

const getServerSnapshot = (): Theme => 'light'

interface ThemeToggleProps extends Omit<
  IconButtonProps,
  'icon' | 'label' | 'onClick' | 'aria-label' | 'children'
> {
  onThemeChange?: (theme: Theme) => void
  /**
   * The names of the app's own themes, as given to `createThemeInitScript`.
   * A stored theme is applied only if it is `'light'`, `'dark'` or one of
   * these; any other stored value follows the system.
   */
  themes?: readonly string[]
  /**
   * The theme a click from the dark one switches to, and the one followed when
   * the system prefers light and nothing is stored, as in
   * `createThemeInitScript`'s defaults. Counts as a known theme.
   */
  light?: string
  /**
   * The theme a click switches to from any other, and the one followed when
   * the system prefers dark and nothing is stored. Counts as a known theme.
   *
   * Each toggle keeps its own `light` and `dark`, but a page has only one
   * system preference to follow: give every toggle on a page the same pair.
   */
  dark?: string
  lightLabel?: string
  darkLabel?: string
}

const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  (
    {
      onThemeChange,
      themes,
      light = 'light',
      dark = 'dark',
      lightLabel = 'Use light theme',
      darkLabel = 'Use dark theme',
      ...props
    },
    ref
  ) => {
    const pair = React.useRef<ThemePair>({ light, dark })

    const subscribeWithPair = React.useCallback(
      (onChange: () => void) => subscribe(onChange, () => pair.current),
      []
    )

    const theme = React.useSyncExternalStore(
      subscribeWithPair,
      getSnapshot,
      getServerSnapshot
    )

    React.useEffect(() => {
      themes?.forEach(name => appThemes.add(name))
      appThemes.add(light)
      appThemes.add(dark)
      pair.current = { light, dark }
    }, [themes, light, dark])

    React.useEffect(() => {
      applyTheme(resolveTheme(pair.current))
    }, [])

    const toggle = () => {
      const next: Theme = theme === dark ? light : dark
      setTheme(next)
      notify()
      onThemeChange?.(next)
    }

    const isDark = theme === dark

    return (
      <IconButton
        ref={ref}
        variant="tertiary"
        size="sm"
        icon={
          isDark ? <BsSun aria-hidden="true" /> : <BsMoon aria-hidden="true" />
        }
        label={isDark ? lightLabel : darkLabel}
        onClick={toggle}
        {...props}
      />
    )
  }
)

ThemeToggle.displayName = 'ThemeToggle'

export { ThemeToggle, type ThemeToggleProps, type Theme }
