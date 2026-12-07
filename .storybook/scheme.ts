export type Scheme = 'light' | 'dark'

export const SCHEME_GLOBAL = 'scheme'

const STORAGE_KEY = 'quantum-storybook-scheme'

export const schemeOf = (globals?: Record<string, unknown>): Scheme =>
  globals?.[SCHEME_GLOBAL] === 'dark' ? 'dark' : 'light'

const storedScheme = (): Scheme | null => {
  try {
    const value = globalThis.localStorage?.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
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
