'use client'

import * as React from 'react'

type Booleanish = boolean | 'true' | 'false' | undefined

interface ActivationHandlers<E extends HTMLElement> {
  onClick?: React.MouseEventHandler<E> | undefined
  onAuxClick?: React.MouseEventHandler<E> | undefined
  onMouseDown?: React.MouseEventHandler<E> | undefined
  onPointerDown?: React.PointerEventHandler<E> | undefined
  onKeyDown?: React.KeyboardEventHandler<E> | undefined
}

interface GuardableChildProps extends ActivationHandlers<HTMLElement> {
  href?: string | undefined
  tabIndex?: number | undefined
  role?: React.AriaRole | undefined
}

const activationKeys = new Set(['Enter', ' '])

const popupOpenKeys = new Set(['ArrowUp', 'ArrowDown'])

const isPopupTrigger = (element: HTMLElement) => {
  const hasPopup = element.getAttribute('aria-haspopup')
  return (
    (hasPopup !== null && hasPopup !== 'false') ||
    element.getAttribute('role') === 'combobox'
  )
}

const listItemRoles = new Set([
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option'
])

const isVerticalListItem = (element: HTMLElement) => {
  if (!listItemRoles.has(element.getAttribute('role') ?? '')) return false
  const list = element.parentElement?.closest(
    '[role="menu"], [role="menubar"], [role="listbox"]'
  )
  return list != null && list.getAttribute('role') !== 'menubar'
}

const blocksKey = (event: React.KeyboardEvent<HTMLElement>) =>
  activationKeys.has(event.key) ||
  (popupOpenKeys.has(event.key) &&
    isPopupTrigger(event.currentTarget) &&
    !isVerticalListItem(event.currentTarget))

export const isAriaDisabled = (value: Booleanish): boolean =>
  value === true || value === 'true'

const blockClick = (event: React.MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}

const ignore = () => {}

const cancel = (event: React.SyntheticEvent) => {
  event.preventDefault()
}

const guard = <E extends HTMLElement>(
  onKeyDown: React.KeyboardEventHandler<E> | undefined,
  onPointerDown: React.PointerEventHandler<E>
): ActivationHandlers<E> => ({
  onClick: blockClick,
  onAuxClick: blockClick,
  onMouseDown: ignore,
  onPointerDown,
  onKeyDown: event => {
    if (blocksKey(event)) {
      event.preventDefault()
      return
    }
    onKeyDown?.(event)
  }
})

export const guardAriaDisabled = <E extends HTMLElement>(
  ariaDisabled: Booleanish,
  handlers: ActivationHandlers<E>
): ActivationHandlers<E> =>
  isAriaDisabled(ariaDisabled) ? guard(handlers.onKeyDown, ignore) : handlers

export const guardAriaDisabledChild = (
  ariaDisabled: Booleanish,
  children: React.ReactNode
): React.ReactNode => {
  if (
    !isAriaDisabled(ariaDisabled) ||
    !React.isValidElement<GuardableChildProps>(children)
  )
    return children

  const anchor = children.type === 'a'

  return React.cloneElement(children, {
    ...guard(children.props.onKeyDown, cancel),
    ...(anchor && {
      href: undefined,
      role: children.props.role ?? 'link',
      tabIndex: children.props.tabIndex ?? 0
    })
  })
}
