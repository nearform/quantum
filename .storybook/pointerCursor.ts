import type { ReactRenderer } from '@storybook/react-vite'
import type { AfterEach } from 'storybook/internal/types'
import { isVitest } from './isVitest'
import { storyRoots } from './storyRoots'

const ENABLED_BUTTONS =
  'button:not(:disabled):not([aria-disabled="true"]), [role="button"]:not([aria-disabled="true"])'

export const checkPointerCursors: AfterEach<ReactRenderer> = async ({
  canvasElement,
  parameters
}) => {
  if (!isVitest || parameters.pointerCursor?.disable) return

  const offenders = storyRoots(canvasElement)
    .flatMap(root => [...root.querySelectorAll<HTMLElement>(ENABLED_BUTTONS)])
    .filter(button => !button.classList.contains('cursor-default'))
    .filter(button => getComputedStyle(button).cursor !== 'pointer')

  if (offenders.length > 0) {
    throw new Error(
      `Enabled buttons without a pointer cursor (add cursor-pointer, or cursor-default to opt out):\n  ` +
        offenders.map(button => button.outerHTML.slice(0, 160)).join('\n  ')
    )
  }
}
