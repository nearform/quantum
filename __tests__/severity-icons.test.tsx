/**
 * @jest-environment jsdom
 */
import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render } from '@testing-library/react'

import { Notice } from '../src/components/Notice'
import { Toast, ToastProvider, ToastViewport } from '../src/components/Toast'
import { BsExclamationTriangleFill } from '../src/assets'
import { severityIcons, type Severity } from '../src/lib/severity'

const iconOf = (root: ParentNode) => {
  const span = root.querySelector<HTMLElement>('span[aria-hidden="true"]')!
  return {
    path: span.querySelector('path')?.getAttribute('d'),
    classes: span.className.split(/\s+/)
  }
}

const toastIcon = (variant: Severity) => {
  const { baseElement, unmount } = render(
    <ToastProvider>
      <Toast open variant={variant}>
        Message
      </Toast>
      <ToastViewport />
    </ToastProvider>
  )
  const icon = iconOf(baseElement.querySelector('li')!)
  unmount()
  return icon
}

const noticeIcon = (variant: Severity | 'info-filled' | 'warning-filled') => {
  const { container, unmount } = render(
    <Notice variant={variant}>Message</Notice>
  )
  const icon = iconOf(container)
  unmount()
  return icon
}

const expectedPath = (Icon: React.ComponentType) => {
  const { container, unmount } = render(<Icon />)
  const d = container.querySelector('path')?.getAttribute('d')
  unmount()
  return d
}

describe('severity icons', () => {
  it.each(['info', 'success', 'warning', 'error'] as const)(
    'gives Toast and Notice the same %s icon and colour',
    severity => {
      const { icon, className } = severityIcons[severity]
      const toast = toastIcon(severity)
      const notice = noticeIcon(severity)

      expect(toast.path).toBe(expectedPath(icon))
      expect(notice.path).toBe(toast.path)
      for (const cls of className.split(' ')) {
        expect(toast.classes).toContain(cls)
        expect(notice.classes).toContain(cls)
      }
    }
  )

  it('marks warning with the exclamation triangle, darker in light mode', () => {
    expect(severityIcons.warning.icon).toBe(BsExclamationTriangleFill)
    expect(severityIcons.warning.className.split(' ')).toEqual([
      'text-yellow-600',
      'dark:text-feedback-warning-dark'
    ])
  })

  it.each([
    ['info-filled', 'info'],
    ['warning-filled', 'warning']
  ] as const)(
    'draws %s with the %s icon in the inverse foreground colour',
    (variant, severity) => {
      const notice = noticeIcon(variant)

      expect(notice.path).toBe(expectedPath(severityIcons[severity].icon))
      expect(notice.classes).toContain('text-foreground-inverse')
    }
  )
})
