import axe from 'axe-core'
import type { Preview } from '@storybook/react-vite'

type AfterEach = NonNullable<Preview['afterEach']>

const WCAG_22_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const STORYBOOK_CHROME = [
  '.sb-wrapper',
  '#storybook-docs',
  '#storybook-highlights-root'
]

export const isVitest = () => '__vitest_browser__' in globalThis

const runOptions: axe.RunOptions = {
  runOnly: { type: 'tag', values: WCAG_22_AA_TAGS }
}

export const a11yParameters = { test: 'error', options: runOptions }

const describeViolations = (violations: axe.Result[]) =>
  violations
    .map(
      ({ id, impact, help, nodes }) =>
        `[${impact}] ${id}: ${help}\n${nodes
          .map(node => `  ${node.target.join(' ')}`)
          .join('\n')}`
    )
    .join('\n\n')

export const checkDarkMode: AfterEach = async ({
  parameters,
  globals,
  viewMode
}) => {
  const a11y = parameters.a11y
  if (
    !isVitest() ||
    viewMode !== 'story' ||
    a11y?.disable === true ||
    a11y?.test === 'off' ||
    globals.a11y?.manual === true
  ) {
    return
  }

  const wasDark = document.body.classList.contains('dark')
  document.body.classList.add('dark')
  try {
    axe.reset()
    axe.configure({
      ...a11y?.config,
      rules: [{ id: 'region', enabled: false }, ...(a11y?.config?.rules ?? [])]
    })
    const options: axe.RunOptions = a11y?.options ?? runOptions
    const { violations } = await axe.run(
      { include: document.body, exclude: STORYBOOK_CHROME },
      options
    )
    if (violations.length > 0 && a11y?.test !== 'todo') {
      throw new Error(
        `Accessibility violations in dark mode:\n\n${describeViolations(violations)}`
      )
    }
  } finally {
    document.body.classList.toggle('dark', wasDark)
  }
}
