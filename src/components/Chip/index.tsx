'use client'

import React from 'react'
import { cva, VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils.ts'
import {
  isTextOnly,
  TruncateText,
  withTruncatedTitle
} from '../../lib/textOverflow.tsx'
import { BsPlus } from 'react-icons/bs'

const chipVariants = cva(
  [
    [
      'quantum-reset',
      'inline-flex',
      'rounded-full',
      'shrink-0',
      'max-w-full',
      'items-center',
      'justify-center',
      'border-2',
      'font-sans',
      'font-semibold',
      'leading-normal',
      'enabled:cursor-pointer',
      'text-foreground',
      'focus-visible:focus-ring'
    ],
    [
      'disabled:border-disabled-border',
      'disabled:text-disabled-foreground',
      'disabled:bg-disabled-fill'
    ],
    [
      'data-[active]:bg-foreground',
      'data-[active]:border-none',
      'data-[active]:text-foreground-inverse'
    ]
  ],
  {
    variants: {
      variant: {
        default: ['bg-background', 'border-border-subtle'],
        warning: ['bg-feedback-warning-subtle', 'border-feedback-warning'],
        success: ['bg-feedback-success-subtle', 'border-feedback-success'],
        error: ['bg-feedback-error-subtle', 'border-feedback-error'],
        info: ['bg-feedback-info-subtle', 'border-feedback-info']
      },
      size: {
        default: ['h-6', 'text-xs', 'px-2.5', 'gap-1'],
        lg: ['h-8', 'text-sm', 'ps-4', 'pe-3', 'gap-1.5']
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

interface ChipProps
  extends
    React.ComponentPropsWithRef<'button'>,
    VariantProps<typeof chipVariants> {
  active?: boolean
}

const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      variant,
      size,
      className,
      children,
      disabled,
      onClick,
      active,
      type = 'button',
      onPointerEnter,
      ...props
    },
    ref
  ) => {
    return (
      <button
        // oxlint-disable-next-line react/button-has-type -- forwarded prop, defaults to "button"
        type={type}
        onClick={onClick}
        data-active={active || undefined}
        aria-pressed={active === undefined ? undefined : active}
        className={cn(chipVariants({ variant, size }), className)}
        disabled={disabled}
        ref={ref}
        onPointerEnter={withTruncatedTitle(onPointerEnter)}
        {...props}
      >
        {isTextOnly(children) ? (
          <TruncateText>{children}</TruncateText>
        ) : (
          children
        )}
        <span
          aria-hidden="true"
          className="box-border flex shrink-0 items-center justify-center w-6 h-6"
        >
          <BsPlus
            className={cn(size == 'lg' ? 'h-4 w-4' : 'h-3 w-3', [
              'stroke-current',
              'shrink-0'
            ])}
          />
        </span>
      </button>
    )
  }
)

Chip.displayName = 'Chip'

export { Chip, ChipProps }
