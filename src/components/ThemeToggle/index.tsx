'use client'

import * as React from 'react'
import { BsMoon, BsSun } from 'react-icons/bs'

import { IconButton, type IconButtonProps } from '../IconButton/index.tsx'
import {
  applyTheme as showTheme,
  DARK_SCHEME_QUERY as DARK_QUERY,
  followDarkClass,
  setTheme,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY as STORAGE_KEY
} from '../../theme-init.ts'

/** A theme's name: `'light'`, `'dark'` or one of the app's own. */
type Theme = 'light' | 'dark' | (string & {})

const isBuiltIn = (name: string | null): name is 'light' | 'dark' =>
  name === 'light' || name === 'dark'

const appThemes = new Set<string>()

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

const systemTheme = (): Theme => (systemQuery()?.matches ? 'dark' : 'light')

function resolveTheme(): Theme {
  return (
    readStored() ??
    document.documentElement.getAttribute(THEME_ATTRIBUTE) ??
    systemTheme()
  )
}

const listeners = new Set<() => void>()

const notify = () => listeners.forEach(listener => listener())

function applyTheme(theme: Theme) {
  showTheme(theme)
  notify()
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)

  const observer = new MutationObserver(records => {
    followDarkClass(records)
    onChange()
  })
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', THEME_ATTRIBUTE],
    attributeOldValue: true
  })

  const media = systemQuery()
  const onSystemChange = () => {
    if (!readStored() && isBuiltIn(getSnapshot())) applyTheme(systemTheme())
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    applyTheme(isKnown(event.newValue) ? event.newValue : systemTheme())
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

const getSnapshot = (): Theme => {
  const root = document.documentElement
  return (
    root.getAttribute(THEME_ATTRIBUTE) ||
    (root.classList.contains('dark') ? 'dark' : 'light')
  )
}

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
  lightLabel?: string
  darkLabel?: string
}

const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  (
    {
      onThemeChange,
      themes,
      lightLabel = 'Use light theme',
      darkLabel = 'Use dark theme',
      ...props
    },
    ref
  ) => {
    const theme = React.useSyncExternalStore(
      subscribe,
      getSnapshot,
      getServerSnapshot
    )

    React.useEffect(() => {
      themes?.forEach(name => appThemes.add(name))
    }, [themes])

    React.useEffect(() => {
      applyTheme(resolveTheme())
    }, [])

    const toggle = () => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark'
      setTheme(next)
      notify()
      onThemeChange?.(next)
    }

    const dark = theme === 'dark'

    return (
      <IconButton
        ref={ref}
        variant="tertiary"
        size="sm"
        icon={
          dark ? <BsSun aria-hidden="true" /> : <BsMoon aria-hidden="true" />
        }
        label={dark ? lightLabel : darkLabel}
        onClick={toggle}
        {...props}
      />
    )
  }
)

ThemeToggle.displayName = 'ThemeToggle'

export { ThemeToggle, type ThemeToggleProps, type Theme }
