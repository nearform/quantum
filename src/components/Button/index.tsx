'use client'

import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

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
    'focus-visible:outline-hidden',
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
          'text-white',
          'border-button-primary',
          'hover:bg-button-primary-hover',
          'hover:border-button-primary-hover',
          'focus-visible:bg-button-primary-focus',
          'focus-visible:shadow-brandGreen',
          'active:border-transparent',
          'active:shadow-none',
          'disabled:bg-button-primary-disabled',
          'aria-disabled:bg-button-primary-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'disabled:border-button-primary-disabled',
          'aria-disabled:border-button-primary-disabled',
          'dark:bg-button-primary-dark',
          'dark:border-button-primary-dark',
          'dark:text-foreground-inverse-dark',
          'dark:hover:bg-button-primary-hover-dark',
          'dark:hover:border-button-primary-hover-dark',
          'dark:focus-visible:bg-button-primary-dark',
          'dark:focus-visible:border-brandGreen-30',
          'dark:active:border-transparent',
          'dark:disabled:bg-button-primary-disabled-dark',
          'dark:aria-disabled:bg-button-primary-disabled-dark',
          'dark:disabled:text-foreground-subtle',
          'dark:aria-disabled:text-foreground-subtle',
          'dark:disabled:border-button-primary-disabled-dark',
          'dark:aria-disabled:border-button-primary-disabled-dark'
        ],
        secondary: [
          'border-2',
          'bg-white',
          'text-grey-900',
          'border-border',
          'hover:bg-button-secondary-hover',
          'hover:border-button-secondary-border-hover',
          'focus-visible:shadow-brandGreen',
          'active:border-border',
          'active:shadow-none',
          'disabled:bg-button-secondary-disabled',
          'aria-disabled:bg-button-secondary-disabled',
          'disabled:border-button-secondary-border-disabled',
          'aria-disabled:border-button-secondary-border-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'dark:bg-button-secondary-dark',
          'dark:border-button-secondary-border-dark',
          'dark:text-white',
          'dark:hover:bg-button-secondary-hover-dark',
          'dark:hover:border-button-secondary-border-hover-dark',
          'dark:focus-visible:bg-button-secondary-dark',
          'dark:focus-visible:shadow-brandGreen10',
          'dark:active:border-button-secondary-border-dark',
          'dark:active:shadow-none',
          'dark:disabled:bg-button-secondary-disabled-dark',
          'dark:aria-disabled:bg-button-secondary-disabled-dark',
          'dark:disabled:text-foreground-subtle-dark',
          'dark:aria-disabled:text-foreground-subtle-dark',
          'dark:disabled:border-button-secondary-disabled-dark',
          'dark:aria-disabled:border-button-secondary-disabled-dark'
        ],
        /**
         * The dark half of this variant was a text colour standing in for the
         * surfaces underneath it (#86). `hover:bg-button-tertiary-hover` and
         * `focus:bg-button-tertiary-focus` carried no `dark:` counterpart, so
         * in dark mode they painted their light values -- `grey-50` and white
         * -- and the button lit up as a pale chip on a black page. The text
         * was then darkened to `button-tertiary-hover-dark` on hover to stay
         * legible against that, which is a background token worn as a
         * foreground one, and it only covered hover: focus left white text on
         * the white background, at 1:1.
         *
         * The palette has held `button-tertiary-hover-dark` (`grey-800`) and
         * `button-tertiary-focus-dark` (`blue-900`) since the states were
         * drawn -- nothing here was reaching for them. So each state takes its
         * own dark surface and the text goes back to `foreground-dark`
         * throughout, which is what Input, Textarea, Select, Badge and Chip
         * all write their dark text as: 14.54:1 on hover and active, 18.75:1
         * on focus. `__tests__/button-dark-mode.test.tsx` is
         * what keeps a light-mode-only background from being added back.
         */
        tertiary: [
          'bg-transparent border-transparent',
          'text-foreground',
          'dark:text-foreground-dark',
          'hover:bg-button-tertiary-hover',
          'dark:hover:bg-button-tertiary-hover-dark',
          'focus-visible:bg-button-tertiary-focus',
          'focus-visible:shadow-brandGreen',
          'dark:focus-visible:bg-button-tertiary-focus-dark',
          'active:bg-button-tertiary-hover',
          'dark:active:bg-button-tertiary-hover-dark',
          'active:shadow-none',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'aria-disabled:bg-transparent',
          'dark:aria-disabled:bg-transparent'
        ],
        success: [
          'bg-button-success',
          'text-white',
          'hover:bg-button-success-hover',
          'focus-visible:bg-button-success-focus',
          'focus-visible:shadow-brandGreen',
          'active:shadow-none',
          'disabled:bg-button-success-disabled',
          'aria-disabled:bg-button-success-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'dark:disabled:bg-button-success-disabled-dark',
          'dark:aria-disabled:bg-button-success-disabled-dark'
        ],
        warning: [
          'bg-button-warning',
          'text-grey-900',
          'hover:bg-button-warning-hover',
          'focus-visible:bg-button-warning-focus',
          'focus-visible:shadow-brandGreen',
          'active:shadow-none',
          'disabled:bg-button-warning-disabled',
          'aria-disabled:bg-button-warning-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'dark:disabled:bg-button-warning-disabled-dark',
          'dark:aria-disabled:bg-button-warning-disabled-dark'
        ],
        danger: [
          'bg-button-danger',
          'text-white',
          'hover:bg-button-danger-hover',
          'focus-visible:bg-button-danger',
          'focus-visible:shadow-brandGreen',
          'active:shadow-none',
          'disabled:bg-button-danger-disabled',
          'aria-disabled:bg-button-danger-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'dark:disabled:bg-button-danger-disabled-dark',
          'dark:aria-disabled:bg-button-danger-disabled-dark'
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
  leftSideChild?: React.ReactNode
  rightSideChild?: React.ReactNode
  leftSideClassName?: string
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
      leftSideChild,
      rightSideChild,
      leftSideClassName,
      rightSideClassName,
      disabled = false,
      asChild = false,
      type,
      onClick,
      onKeyDown,
      onPointerEnter,
      ...props
    },
    ref
  ) => {
    const sideChildClassed =
      'inline-flex shrink-0 items-center justify-center text-inherit text-justify'

    const Comp = asChild ? Slot : 'button'
    const inert = asChild && disabled
    const slotted = inert
      ? inertChild(children)
      : guardAriaDisabledChild(props['aria-disabled'], children)
    const handlers = guardAriaDisabled(props['aria-disabled'], {
      onClick,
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
        onKeyDown={handlers.onKeyDown}
        onPointerEnter={withTruncatedTitle(onPointerEnter)}
        {...props}
      >
        {leftSideChild ? (
          <span className={cn(sideChildClassed, 'mr-3', leftSideClassName)}>
            {leftSideChild}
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
        {rightSideChild ? (
          <span className={cn(sideChildClassed, 'ml-3', rightSideClassName)}>
            {rightSideChild}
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
