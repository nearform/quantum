'use client'

import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { resolveRenamedProp } from '../../lib/deprecated.ts'
import { cn } from '../../lib/utils.ts'
import {
  isTextOnly,
  TruncateText,
  withTruncatedTitle
} from '../../lib/textOverflow.tsx'
import { inertChild } from '../../lib/inertChild.ts'
import {
  guardAriaDisabled,
  guardAriaDisabledChild
} from '../../lib/ariaDisabled.ts'

const buttonVariants = cva(
  [
    'quantum-reset inline-flex items-center justify-center',
    'max-w-full',
    'rounded-md font-sans',
    'transition-colors',
    'disabled:pointer-events-none',
    'cursor-pointer',
    'disabled:cursor-default',
    'aria-disabled:cursor-default'
  ],
  {
    variants: {
      variant: {
        primary: [
          'border-0',
          'bg-button-primary',
          'text-button-primary-foreground',
          'border-button-primary',
          'hover:bg-button-primary-hover',
          'hover:border-button-primary-hover',
          'focus-visible:bg-button-primary-focus',
          'focus-visible:focus-ring',
          'active:border-transparent',
          'active:shadow-none',
          'disabled:bg-button-primary-disabled',
          'aria-disabled:bg-button-primary-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground',
          'disabled:border-button-primary-disabled',
          'aria-disabled:border-button-primary-disabled'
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
        ],
        /**
         * The dark half of this variant was a text colour standing in for the
         * surfaces underneath it (#86). `hover:bg-button-tertiary-hover` and
         * `focus:bg-button-tertiary-focus` carried no `dark:` counterpart, so
         * in dark mode they painted their light values -- `grey-50` and white
         * -- and the button lit up as a pale chip on a black page. The text
         * was then darkened to dark `button-tertiary-hover` on hover to stay
         * legible against that, which is a background token worn as a
         * foreground one, and it only covered hover: focus left white text on
         * the white background, at 1:1.
         *
         * The palette has held dark `button-tertiary-hover` (`background-subtle`) and
         * dark `button-tertiary-focus` (`blue-900`) since the states were
         * drawn -- nothing here was reaching for them. So each state takes its
         * own dark surface and the text goes back to dark `foreground`
         * throughout, which is what Input, Textarea, Select, Badge and Chip
         * all write their dark text as: 15.61:1 on hover and active, 18.75:1
         * on focus. `__tests__/button-dark-mode.test.tsx` is
         * what keeps a light-mode-only background from being added back.
         */
        tertiary: [
          'bg-transparent border-transparent',
          'text-foreground',
          'hover:bg-button-tertiary-hover',
          'focus-visible:bg-button-tertiary-focus',
          'focus-visible:focus-ring',
          'active:bg-button-tertiary-hover',
          'active:shadow-none',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground',
          'aria-disabled:bg-transparent'
        ],
        success: [
          'bg-button-success',
          'text-button-success-foreground',
          'hover:bg-button-success-hover',
          'focus-visible:bg-button-success-focus',
          'focus-visible:focus-ring',
          'active:shadow-none',
          'disabled:bg-button-success-disabled',
          'aria-disabled:bg-button-success-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground'
        ],
        warning: [
          'bg-button-warning',
          'text-button-warning-foreground',
          'hover:bg-button-warning-hover',
          'focus-visible:bg-button-warning-focus',
          'focus-visible:focus-ring',
          'active:shadow-none',
          'disabled:bg-button-warning-disabled',
          'aria-disabled:bg-button-warning-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground'
        ],
        danger: [
          'bg-button-danger',
          'text-button-danger-foreground',
          'hover:bg-button-danger-hover',
          'focus-visible:bg-button-danger',
          'focus-visible:focus-ring',
          'active:shadow-none',
          'disabled:bg-button-danger-disabled',
          'aria-disabled:bg-button-danger-disabled',
          'disabled:text-disabled-foreground',
          'aria-disabled:text-disabled-foreground'
        ]
      },
      size: {
        lg: ['h-12', 'px-4', 'text-base'],
        md: ['h-10', 'px-2.5', 'text-sm'],
        sm: ['h-9', 'px-2.5', 'text-sm'],
        xs: ['h-9', 'px-2', 'text-xs']
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
)

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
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

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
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
      onPointerEnter,
      ...props
    },
    ref
  ) => {
    const sideChildClassed =
      'inline-flex shrink-0 items-center justify-center text-inherit text-justify'

    const startSideChild = resolveRenamedProp(
      'Button',
      { current: 'startSideChild', deprecated: 'leftSideChild' },
      startSideChildProp,
      leftSideChild
    )
    const endSideChild = resolveRenamedProp(
      'Button',
      { current: 'endSideChild', deprecated: 'rightSideChild' },
      endSideChildProp,
      rightSideChild
    )
    const startSideClassName = resolveRenamedProp(
      'Button',
      { current: 'startSideClassName', deprecated: 'leftSideClassName' },
      startSideClassNameProp,
      leftSideClassName
    )
    const endSideClassName = resolveRenamedProp(
      'Button',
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
          buttonVariants({ variant, size }),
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
        onPointerEnter={withTruncatedTitle(onPointerEnter)}
        {...props}
      >
        {startSideChild ? (
          <span className={cn(sideChildClassed, 'me-3', startSideClassName)}>
            {startSideChild}
          </span>
        ) : (
          <></>
        )}
        <Slottable>
          {asChild ? (
            slotted
          ) : isTextOnly(children) ? (
            <TruncateText>{children}</TruncateText>
          ) : (
            <span>{children}</span>
          )}
        </Slottable>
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

Button.displayName = 'Button'

export { Button, buttonVariants }
