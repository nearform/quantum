export type Mode = 'light' | 'dark'

export type ThemeDefinition = {
  name: string
  title: string
  mode: Mode
  family: string
}

export const THEMES = [
  { name: 'light', title: 'Light', mode: 'light', family: 'quantum' },
  { name: 'dark', title: 'Dark', mode: 'dark', family: 'quantum' },
  {
    name: 'ocean-light',
    title: 'Ocean light (example)',
    mode: 'light',
    family: 'ocean'
  },
  {
    name: 'ocean-dark',
    title: 'Ocean dark (example)',
    mode: 'dark',
    family: 'ocean'
  }
] as const satisfies readonly ThemeDefinition[]

export type Scheme = (typeof THEMES)[number]['name']

export const SCHEME_GLOBAL = 'scheme'

const STORAGE_KEY = 'quantum-storybook-scheme'

const definition = (scheme: Scheme): ThemeDefinition =>
  THEMES.find(theme => theme.name === scheme) ?? THEMES[0]

const isScheme = (value: unknown): value is Scheme =>
  THEMES.some(theme => theme.name === value)

export const modeOf = (scheme: Scheme): Mode => definition(scheme).mode

export const titleOf = (scheme: Scheme) => definition(scheme).title

export const pairOf = (scheme: Scheme): Record<Mode, Scheme> => {
  const { family } = definition(scheme)
  const pick = (mode: Mode) =>
    THEMES.find(theme => theme.family === family && theme.mode === mode)
      ?.name ?? mode
  return { light: pick('light'), dark: pick('dark') }
}

export const schemeOf = (globals?: Record<string, unknown>): Scheme => {
  const value = globals?.[SCHEME_GLOBAL]
  return isScheme(value) ? value : 'light'
}

const storedScheme = (): Scheme | null => {
  try {
    const value = globalThis.localStorage?.getItem(STORAGE_KEY)
    return isScheme(value) ? value : null
  } catch {
    return null
  }
}

export const storeScheme = (scheme: Scheme) => {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, scheme)
  } catch {
    return
  }
}

export const initialScheme = (): Scheme =>
  storedScheme() ??
  (typeof globalThis.matchMedia === 'function' &&
  globalThis.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light')
