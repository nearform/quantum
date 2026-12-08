'use client'

import * as React from 'react'

type Booleanish = boolean | 'true' | 'false' | undefined

interface ActivationHandlers<E extends HTMLElement> {
  onClick?: React.MouseEventHandler<E> | undefined
  onKeyDown?: React.KeyboardEventHandler<E> | undefined
}

export const isAriaDisabled = (value: Booleanish): boolean =>
  value === true || value === 'true'

const blockClick = (event: React.MouseEvent) => {
  event.preventDefault()
}

export const guardAriaDisabled = <E extends HTMLElement>(
  ariaDisabled: Booleanish,
  { onClick, onKeyDown }: ActivationHandlers<E>
): ActivationHandlers<E> => {
  if (!isAriaDisabled(ariaDisabled)) return { onClick, onKeyDown }

  return {
    onClick: blockClick,
    onKeyDown: event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        return
      }
      onKeyDown?.(event)
    }
  }
}

export const guardAriaDisabledChild = (
  ariaDisabled: Booleanish,
  children: React.ReactNode
): React.ReactNode => {
  if (
    !isAriaDisabled(ariaDisabled) ||
    !React.isValidElement<ActivationHandlers<HTMLElement>>(children)
  )
    return children

  return React.cloneElement(
    children,
    guardAriaDisabled(ariaDisabled, {
      onClick: children.props.onClick,
      onKeyDown: children.props.onKeyDown
    })
  )
}
