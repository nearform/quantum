import { addons } from 'storybook/manager-api'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import {
  initialScheme,
  modeOf,
  schemeOf,
  storeScheme,
  type Scheme
} from './scheme'
import theme, { darkTheme } from './theme'

const themeFor = (scheme: Scheme) =>
  modeOf(scheme) === 'dark' ? darkTheme : theme

addons.setConfig({
  theme: themeFor(initialScheme())
})

addons.register('quantum/scheme', api => {
  let current: Scheme | undefined

  const apply = ({ globals }: { globals?: Record<string, unknown> }) => {
    const scheme = schemeOf(globals)
    if (scheme === current) return
    current = scheme
    storeScheme(scheme)
    api.setOptions({ theme: themeFor(scheme) })
  }

  api.on(SET_GLOBALS, apply)
  api.on(GLOBALS_UPDATED, apply)
})
