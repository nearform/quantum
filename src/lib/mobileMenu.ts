'use client'

import type * as React from 'react'

type OnOpenChange = ((open: boolean) => void) | undefined

const openedToggles = new Map<HTMLElement, OnOpenChange>()

const findControllingToggle = (menu: HTMLElement): HTMLElement | null => {
  if (!menu.id) return null
  const candidates =
    menu.ownerDocument.querySelectorAll<HTMLElement>('[aria-controls]')
  for (const element of candidates) {
    const ids = element.getAttribute('aria-controls')?.split(/\s+/) ?? []
    if (ids.includes(menu.id)) return element
  }
  return null
}

const findOpenedToggle = (onOpenChange: OnOpenChange): HTMLElement | null => {
  for (const toggle of openedToggles.keys()) {
    if (!toggle.isConnected || toggle.getAttribute('aria-expanded') !== 'true')
      openedToggles.delete(toggle)
  }
  const open = [...openedToggles.keys()]
  const sharingHandler = open.filter(
    toggle => openedToggles.get(toggle) === onOpenChange
  )
  if (sharingHandler.length === 1) return sharingHandler[0]
  return open.length === 1 ? open[0] : null
}

const findMenuToggle = (
  menu: HTMLElement,
  onOpenChange: OnOpenChange
): HTMLElement | null =>
  findControllingToggle(menu) ?? findOpenedToggle(onOpenChange)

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
    if (event.defaultPrevented) return
    if (!open) openedToggles.set(event.currentTarget, onOpenChange)
    onOpenChange?.(!open)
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
    findMenuToggle(event.currentTarget, onOpenChange)?.focus()
    onOpenChange(false)
  }
