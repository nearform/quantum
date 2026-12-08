'use client'

import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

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
    'focus-visible:outline-hidden',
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
          'text-white',
          'hover:bg-button-primary-hover',
          'focus-visible:bg-button-primary-focus',
          'focus-visible:shadow-brandGreen',
          'active:shadow-none',
          'disabled:bg-button-primary-disabled',
          'aria-disabled:bg-button-primary-disabled',
          'disabled:text-foreground-subtle',
          'aria-disabled:text-foreground-subtle',
          'dark:bg-button-primary-dark',
          'dark:text-foreground-inverse-dark',
          'dark:hover:bg-button-primary-hover-dark',
          'dark:focus-visible:bg-button-primary-dark',
          'dark:focus-visible:border-brandGreen-30',
          'dark:active:border-transparent',
          'dark:disabled:bg-button-primary-disabled-dark',
          'dark:aria-disabled:bg-button-primary-disabled-dark',
          'dark:disabled:text-foreground-subtle',
          'dark:aria-disabled:text-foreground-subtle'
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
  leftSideChild?: React.ReactNode
  rightSideChild?: React.ReactNode
  leftSideClassName?: string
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
      leftSideChild,
      rightSideChild,
      leftSideClassName,
      rightSideClassName,
      disabled = false,
      asChild = false,
      type,
      onClick,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const sideChildClassed =
      'inline-flex items-center justify-center text-inherit text-justify'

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
          heroButtonVariants({ variant, size }),
          inert && 'pointer-events-none cursor-default',
          className
        )}
        ref={ref}
        disabled={asChild ? undefined : disabled}
        type={asChild ? type : (type ?? 'button')}
        onClick={inert ? undefined : handlers.onClick}
        onKeyDown={handlers.onKeyDown}
        {...props}
      >
        {leftSideChild ? (
          <span className={cn(sideChildClassed, 'mr-3', leftSideClassName)}>
            {leftSideChild}
          </span>
        ) : (
          <></>
        )}
        <Slottable>{asChild ? slotted : <span>{children}</span>}</Slottable>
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

HeroButton.displayName = 'HeroButton'

export { HeroButton, heroButtonVariants }
