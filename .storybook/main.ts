import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const fontFiles = join(
  dirname(require.resolve('@fontsource-variable/inter/package.json')),
  'files'
)

const config: StorybookConfig = {
  stories: [
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'
  ],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest'
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {}
  },
  storySorts: [{ order: ['Get Started', 'Guides'] }],
  staticDirs: [
    '../public/',
    { from: '../src/fonts.css', to: '/fonts.css' },
    { from: fontFiles, to: '/fonts' }
  ],
  async viteFinal(config) {
    // Vite 8 leaves `resolve` undefined here, so the alias has to be created
    // rather than merged into an existing object.
    const existing = config.resolve?.alias
    const alias = { '@': join(__dirname, '../src') }
    config.resolve = {
      ...config.resolve,
      // `alias` accepts an object or an array of {find, replacement}; preserve
      // whichever form arrived instead of dropping it. Ours goes in last in the
      // array form and first in the object form, so an alias the caller already
      // registered for `@` keeps precedence under either shape.
      alias: Array.isArray(existing)
        ? [...existing, { find: '@', replacement: alias['@'] }]
        : { ...alias, ...existing }
    }

    return config
  }
}

export default config
