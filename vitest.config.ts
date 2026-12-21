import { existsSync } from 'node:fs'
import path from 'node:path'
import {
  defineConfig,
  type TestProjectInlineConfiguration
} from 'vitest/config'
import type { BrowserCommand } from 'vitest/node'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'

const storybookPlugin = () =>
  storybookTest({
    configDir: path.join(import.meta.dirname, '.storybook')
  })

const BASELINE_DIR = path.resolve('visual-regression/baseline')
const DIFF_DIR = path.resolve('visual-regression/diff')

const recordingBaseline = process.env.VISUAL_BASELINE === 'true'

const visualReferenceWanted: BrowserCommand<[name: string]> = (_, name) =>
  recordingBaseline || existsSync(path.join(BASELINE_DIR, `${name}.png`))

if (
  process.env.VISUAL_TEST === 'true' &&
  process.env.QUANTUM_VISUAL_CONTAINER !== '1'
) {
  throw new Error(
    'Visual tests only run inside the Playwright Docker image, so screenshots match CI. ' +
      'Use `npm run test-storybook:visual`.'
  )
}

const visualProject: TestProjectInlineConfiguration = {
  extends: true,
  plugins: [storybookPlugin()],
  test: {
    name: 'visual',
    api: { allowWrite: true },
    testTimeout: 60_000,
    setupFiles: ['./.storybook/visual.setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({ actionTimeout: 10_000 }),
      viewport: { width: 1280, height: 720 },
      instances: [{ browser: 'chromium' }],
      commands: { visualReferenceWanted },
      expect: {
        toMatchScreenshot: {
          resolveScreenshotPath: ({ arg, ext }) =>
            path.join(BASELINE_DIR, `${arg}${ext}`),
          resolveDiffPath: ({ arg, ext }) => path.join(DIFF_DIR, `${arg}${ext}`)
        }
      }
    }
  }
}

export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookPlugin()],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              { browser: 'chromium' },
              { browser: 'firefox' },
              { browser: 'webkit' }
            ]
          }
        }
      },
      ...(process.env.VISUAL_TEST === 'true' ? [visualProject] : [])
    ]
  }
})
