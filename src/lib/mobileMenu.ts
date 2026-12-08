'use client'

import type * as React from 'react'

type OnOpenChange = ((open: boolean) => void) | undefined

const findMenuToggle = (menu: HTMLElement): HTMLElement | null => {
  if (!menu.id) return null
  const candidates =
    menu.ownerDocument.querySelectorAll<HTMLElement>('[aria-controls]')
  for (const element of candidates) {
    const ids = element.getAttribute('aria-controls')?.split(/\s+/) ?? []
    if (ids.includes(menu.id)) return element
  }
  return null
}

export const menuButtonHandlers = ({
  open,
  onOpenChange,
  onClick,
  onKeyDown
}: {
  open: boolean
  onOpenChange: OnOpenChange
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>
}) => ({
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (!event.defaultPrevented) onOpenChange?.(!open)
  },
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Escape') return
    if (!open || !onOpenChange) return
    event.preventDefault()
    onOpenChange(false)
  }
})

export const mobileMenuKeyDown =
  (
    onOpenChange: OnOpenChange,
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>
  ) =>
  (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Escape' || !onOpenChange)
      return
    event.preventDefault()
    findMenuToggle(event.currentTarget)?.focus()
    onOpenChange(false)
  }

const warnedThisPass = new Set<string>()

export const warnUnlinkedMenu = (component: string, prop: 'menuId' | 'id') => {
  if (warnedThisPass.has(component)) return
  if (warnedThisPass.size === 0)
    queueMicrotask(() => {
      warnedThisPass.clear()
    })
  warnedThisPass.add(component)

  console.error(
    `${component}: \`onOpenChange\` was passed without \`${prop}\`. Pass the ` +
      'same `useId()` value as `menuId` on the menu button and `id` on the ' +
      'mobile menu. Without it the button has no `aria-controls`, and ' +
      'Escape in the menu closes it without returning focus to the button.'
  )
}
