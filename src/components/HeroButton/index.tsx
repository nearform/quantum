'use client'

import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { resolveRenamedProp } from '../../lib/deprecated.ts'
import { cn } from '../../lib/utils.ts'
import { inertChild } from '../../lib/inertChild.ts'
import {
  guardAriaDisabled,
  guardAriaDisabledChild
} from '../../lib/ariaDisabled.ts'

const heroButtonVariants = cva(
  [
    'quantum-reset inline-flex items-center justify-center',
    'rounded-full',
    'transition-colors',
    'disabled:pointer-events-none',
    'cursor-pointer',
    'disabled:cursor-default',
    'aria-disabled:cursor-default',
    'font-sans font-bold'
  ],
  {
    variants: {
      variant: {
        primary: [
          'border-0',
          'bg-button-primary',
          'text-button-primary-foreground',
          'hover:bg-button-primary-hover',
          'focus-visible:bg-button-primary-focus',
          'focus-visible:focus-ring',
          'active:shadow-none',
          'disabled:bg-button-primary-disabled',
          'aria-disabled:bg-button-primary-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground'
        ],
        secondary: [
          'border-2',
          'bg-button-secondary',
          'text-foreground',
          'border-button-secondary-border',
          'hover:bg-button-secondary-hover',
          'hover:border-button-secondary-border-hover',
          'focus-visible:focus-ring',
          'active:border-button-secondary-border',
          'active:shadow-none',
          'disabled:bg-button-secondary-disabled',
          'aria-disabled:bg-button-secondary-disabled',
          'disabled:border-button-secondary-border-disabled',
          'aria-disabled:border-button-secondary-border-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground'
        ]
      },
      size: {
        xl: ['px-4', 'py-3', 'text-xl', 'gap-2'],
        lg: ['px-4', 'py-3', 'text-lg', 'gap-2'],
        md: ['px-4', 'py-2.5', 'text-base', 'gap-1.5']
      }
    },
    compoundVariants: [
      { variant: 'secondary', size: 'xl', class: 'py-2.5' },
      { variant: 'secondary', size: 'lg', class: 'py-2.5' },
      { variant: 'secondary', size: 'md', class: 'py-2' }
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'lg'
    }
  }
)

export interface HeroButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof heroButtonVariants> {
  /** Content drawn before the label: on the left in LTR, on the right in RTL. */
  startSideChild?: React.ReactNode
  /** Content drawn after the label: on the right in LTR, on the left in RTL. */
  endSideChild?: React.ReactNode
  startSideClassName?: string
  endSideClassName?: string
  /** @deprecated Use `startSideChild`. Removed in 3.0. */
  leftSideChild?: React.ReactNode
  /** @deprecated Use `endSideChild`. Removed in 3.0. */
  rightSideChild?: React.ReactNode
  /** @deprecated Use `startSideClassName`. Removed in 3.0. */
  leftSideClassName?: string
  /** @deprecated Use `endSideClassName`. Removed in 3.0. */
  rightSideClassName?: string
  children: React.ReactNode
  asChild?: boolean
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined
}

const HeroButton = React.forwardRef<HTMLButtonElement, HeroButtonProps>(
  (
    {
      className,
      variant,
      children,
      size,
      startSideChild: startSideChildProp,
      endSideChild: endSideChildProp,
      startSideClassName: startSideClassNameProp,
      endSideClassName: endSideClassNameProp,
      leftSideChild,
      rightSideChild,
      leftSideClassName,
      rightSideClassName,
      disabled = false,
      asChild = false,
      type,
      onClick,
      onAuxClick,
      onMouseDown,
      onPointerDown,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const sideChildClassed =
      'inline-flex items-center justify-center text-inherit text-justify'

    const startSideChild = resolveRenamedProp(
      'HeroButton',
      { current: 'startSideChild', deprecated: 'leftSideChild' },
      startSideChildProp,
      leftSideChild
    )
    const endSideChild = resolveRenamedProp(
      'HeroButton',
      { current: 'endSideChild', deprecated: 'rightSideChild' },
      endSideChildProp,
      rightSideChild
    )
    const startSideClassName = resolveRenamedProp(
      'HeroButton',
      { current: 'startSideClassName', deprecated: 'leftSideClassName' },
      startSideClassNameProp,
      leftSideClassName
    )
    const endSideClassName = resolveRenamedProp(
      'HeroButton',
      { current: 'endSideClassName', deprecated: 'rightSideClassName' },
      endSideClassNameProp,
      rightSideClassName
    )

    const Comp = asChild ? Slot : 'button'
    const inert = asChild && disabled
    const slotted = inert
      ? inertChild(children)
      : guardAriaDisabledChild(props['aria-disabled'], children)
    const handlers = guardAriaDisabled(props['aria-disabled'], {
      onClick,
      onAuxClick,
      onMouseDown,
      onPointerDown,
      onKeyDown
    })

    return (
      <Comp
        className={cn(
          heroButtonVariants({ variant, size }),
          inert && 'pointer-events-none cursor-default',
          className
        )}
        ref={ref}
        disabled={asChild ? undefined : disabled}
        type={asChild ? type : (type ?? 'button')}
        onClick={inert ? undefined : handlers.onClick}
        onAuxClick={handlers.onAuxClick}
        onMouseDown={handlers.onMouseDown}
        onPointerDown={handlers.onPointerDown}
        onKeyDown={handlers.onKeyDown}
        {...props}
      >
        {startSideChild ? (
          <span className={cn(sideChildClassed, 'me-3', startSideClassName)}>
            {startSideChild}
          </span>
        ) : (
          <></>
        )}
        <Slottable>{asChild ? slotted : <span>{children}</span>}</Slottable>
        {endSideChild ? (
          <span className={cn(sideChildClassed, 'ms-3', endSideClassName)}>
            {endSideChild}
          </span>
        ) : (
          <></>
        )}
      </Comp>
    )
  }
)

HeroButton.displayName = 'HeroButton'

export { HeroButton, heroButtonVariants }
