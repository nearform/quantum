'use client'

import * as React from 'react'
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { cva, type VariantProps } from 'class-variance-authority'

import { overlay, overlayCollisionPadding } from '../../lib/overlay.ts'
import { usePortalTheme } from '../../lib/portalTheme.tsx'
import { cn } from '../../lib/utils.ts'
import { BsChevronDown } from 'react-icons/bs'

const splitButtonVariants = cva(
  [
    'box-border',
    'inline-flex',
    'items-stretch',
    'overflow-hidden',
    'rounded-md',
    'font-sans',
    'transition-shadow',
    'has-[:focus-visible]:focus-ring'
  ],
  {
    variants: {
      variant: {
        primary: [],
        secondary: [
          'border',
          'border-button-secondary-border',
          'hover:border-button-secondary-border-hover',
          'has-[:disabled]:border-button-secondary-border-disabled'
        ]
      },
      size: {
        md: ['h-10'],
        sm: ['h-9']
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
)

const splitButtonSegmentVariants = cva(
  [
    'quantum-reset',
    'relative',
    'inline-flex',
    'items-center',
    'justify-center',
    'transition-colors',
    'outline-hidden',
    'cursor-pointer',
    'disabled:cursor-default',
    'disabled:pointer-events-none'
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-button-primary',
          'text-button-primary-foreground',
          'hover:bg-button-primary-hover',
          'focus-visible:bg-button-primary-focus',
          'active:bg-button-primary-focus',
          'data-[state=open]:bg-button-primary-focus',
          'disabled:bg-button-primary-disabled',
          'disabled:text-disabled-foreground'
        ],
        secondary: [
          'bg-button-secondary',
          'text-foreground',
          'hover:bg-button-secondary-hover',
          'focus-visible:bg-button-secondary',
          'active:bg-button-secondary-focus',
          'data-[state=open]:bg-button-secondary-focus',
          'disabled:bg-button-secondary-disabled',
          'disabled:text-disabled-foreground'
        ]
      },
      segment: {
        action: [],
        trigger: [
          'before:absolute',
          'before:inset-s-0',
          'before:inset-y-2',
          'before:w-px',
          'before:bg-current',
          'before:opacity-40'
        ]
      },
      size: {
        md: ['text-sm'],
        sm: ['text-sm']
      }
    },
    compoundVariants: [
      { segment: 'action', size: 'md', class: 'px-4' },
      { segment: 'action', size: 'sm', class: 'px-3' },
      { segment: 'trigger', size: 'md', class: 'px-3' },
      { segment: 'trigger', size: 'sm', class: 'px-2.5' }
    ],
    defaultVariants: {
      variant: 'primary',
      segment: 'action',
      size: 'md'
    }
  }
)

const splitButtonMenuVariants = cva([
  ...overlay,
  'min-w-40',
  'max-h-[var(--radix-dropdown-menu-content-available-height)]',
  'overflow-y-auto',
  'p-1',
  'text-sm',
  'outline-hidden'
])

const splitButtonItemVariants = cva([
  'flex',
  'items-center',
  'gap-2',
  'px-3',
  'py-2',
  'rounded-md',
  'cursor-pointer',
  'select-none',
  'outline-hidden',
  'data-[highlighted]:bg-button-tertiary-hover',
  'data-[disabled]:pointer-events-none',
  'data-[disabled]:text-disabled-foreground'
])

interface SplitButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof splitButtonVariants>,
    Pick<VariantProps<typeof splitButtonSegmentVariants>, 'size'> {
  label: React.ReactNode
  children: React.ReactNode
  menuLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: DropdownMenuPrimitive.DropdownMenuContentProps['align']
  menuClassName?: string
}

const SplitButton = React.forwardRef<HTMLButtonElement, SplitButtonProps>(
  (
    {
      className,
      variant,
      size,
      label,
      children,
      menuLabel = 'More options',
      open,
      defaultOpen,
      onOpenChange,
      align = 'end',
      menuClassName,
      disabled = false,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const { anchor, contentRef } = usePortalTheme()
    return (
      <DropdownMenuPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        modal={false}
      >
        <div className={cn(splitButtonVariants({ variant, size }), className)}>
          <button
            ref={ref}
            // oxlint-disable-next-line react/button-has-type -- forwarded prop, defaults to "button"
            type={type}
            disabled={disabled}
            className={splitButtonSegmentVariants({
              variant,
              size,
              segment: 'action'
            })}
            {...props}
          >
            {label}
          </button>
          <DropdownMenuPrimitive.Trigger
            disabled={disabled}
            aria-label={menuLabel}
            className={splitButtonSegmentVariants({
              variant,
              size,
              segment: 'trigger'
            })}
          >
            <BsChevronDown aria-hidden="true" className="h-3 w-3" />
          </DropdownMenuPrimitive.Trigger>
          {anchor}
        </div>
        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            ref={contentRef}
            align={align}
            sideOffset={4}
            collisionPadding={overlayCollisionPadding}
            className={cn(splitButtonMenuVariants(), menuClassName)}
          >
            {children}
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    )
  }
)
SplitButton.displayName = 'SplitButton'

const SplitButtonItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(splitButtonItemVariants(), className)}
    {...props}
  />
))
SplitButtonItem.displayName = 'SplitButtonItem'

const SplitButtonSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-button-separator', className)}
    {...props}
  />
))
SplitButtonSeparator.displayName = 'SplitButtonSeparator'

export {
  SplitButton,
  SplitButtonItem,
  SplitButtonSeparator,
  splitButtonVariants,
  splitButtonSegmentVariants,
  type SplitButtonProps
}
