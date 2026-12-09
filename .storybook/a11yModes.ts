import axe, { type Result, type Spec } from 'axe-core'
import type { ReactRenderer } from '@storybook/react-vite'
import type { AfterEach } from 'storybook/internal/types'
import { isVitest } from './isVitest'
import { THEMES } from './scheme'

const WCAG_22_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const describe = (violations: Result[]) =>
  violations
    .map(
      ({ id, impact, help, helpUrl, nodes }) =>
        `[${impact}] ${id}: ${help} (${helpUrl})\n` +
        nodes
          .map(node => `  ${node.target.join(' ')}\n    ${node.html}`)
          .join('\n')
    )
    .join('\n\n')

export const checkA11yInEveryTheme: AfterEach<ReactRenderer> = async ({
  canvasElement,
  parameters
}) => {
  if (!isVitest || parameters.a11y?.disable) return

  axe.reset()
  const rules: Spec['rules'] = parameters.a11y?.config?.rules
  if (rules) axe.configure({ rules })
  const disabledRules = Object.fromEntries(
    (rules ?? [])
      .filter(rule => rule.enabled === false)
      .map(rule => [rule.id, { enabled: false }])
  )

  const noTransitions = document.createElement('style')
  noTransitions.textContent =
    '*, *::before, *::after { transition: none !important; }'
  document.head.append(noTransitions)
  const previousTheme = document.body.dataset.theme

  try {
    for (const { name } of THEMES) {
      document.body.dataset.theme = name

      const { violations } = await axe.run(canvasElement, {
        runOnly: { type: 'tag', values: WCAG_22_AA_TAGS },
        rules: disabledRules,
        resultTypes: ['violations']
      })

      if (violations.length > 0) {
        throw new Error(
          `Accessibility violations in the ${name} theme:\n${describe(violations)}`
        )
      }
    }
  } finally {
    if (previousTheme) document.body.dataset.theme = previousTheme
    else delete document.body.dataset.theme
    noTransitions.remove()
  }
}
