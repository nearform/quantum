'use client'

import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cva, type VariantProps } from 'class-variance-authority'

import { BsXLg } from 'react-icons/bs'
import { cn } from '../../lib/utils.ts'

const Modal = DialogPrimitive.Root

const ModalTrigger = DialogPrimitive.Trigger

const ModalPortal = DialogPrimitive.Portal

const ModalCloseFooter = DialogPrimitive.Close

const ModalOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    data-quantum=""
    ref={ref}
    className={cn(
      'fixed inset-0 z-overlay bg-background/80 dark:bg-background-dark/80',
      className
    )}
    {...props}
  />
))
ModalOverlay.displayName = DialogPrimitive.Overlay.displayName

const ModalContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <ModalPortal>
    <ModalOverlay />
    <DialogPrimitive.Content
      data-quantum=""
      ref={ref}
      className={cn(
        'fixed left-[50%] top-[50%] z-overlay grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-6 shadow-overlay bg-background-surface dark:bg-background-surface-dark sm:rounded-lg',
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </ModalPortal>
))
ModalContent.displayName = DialogPrimitive.Content.displayName

const headerVariants = cva(
  [
    'flex',
    'items-center',
    'justify-between',
    'p-6',
    'text-center',
    'sm:text-left',
    'border-border-subtle',
    'dark:border-border-subtle-dark'
  ],
  {
    variants: {
      variant: {
        default: ['border-b'],
        form: ['pb-0', 'border-b-0']
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)

const ModalHeader = ({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof headerVariants>) => (
  <div
    data-quantum=""
    className={cn(headerVariants({ variant, className }))}
    {...props}
  />
)

ModalHeader.displayName = 'ModalHeader'

const ModalFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-quantum=""
    className={cn('flex flex-col p-6 pt-0 gap-2.5', className)}
    {...props}
  />
)
ModalFooter.displayName = 'ModalFooter'

const ModalTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    data-quantum=""
    ref={ref}
    className={cn(
      'text-lg font-semibold leading-none tracking-tight text-foreground dark:text-foreground-inverse',
      className
    )}
    {...props}
  />
))
ModalTitle.displayName = DialogPrimitive.Title.displayName

interface ModalCloseProps extends React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Close
> {
  label?: string
}

const ModalClose = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Close>,
  ModalCloseProps
>(({ className, label = 'Close', ...props }, ref) => (
  <DialogPrimitive.Close
    data-quantum=""
    ref={ref}
    className={cn(
      'rounded-sm opacity-70 transition-opacity disabled:pointer-events-none',
      'hover:opacity-100 focus-visible:opacity-100',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
      className
    )}
    {...props}
  >
    <span
      aria-hidden="true"
      className="block text-foreground dark:text-foreground-inverse"
    >
      <BsXLg className="w-5 h-5" strokeWidth={0.833} />
    </span>
    <span className="sr-only">{label}</span>
  </DialogPrimitive.Close>
))
ModalClose.displayName = 'ModalClose'

const descriptionVariants = cva(
  [
    'text-sm',
    'text-foreground-muted',
    'dark:text-foreground-muted-dark',
    'border-border-subtle',
    'dark:border-border-subtle-dark'
  ],
  {
    variants: {
      variant: {
        default: ['border-b'],
        form: ['border-b-0']
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)

const ModalDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description> &
    VariantProps<typeof descriptionVariants>
>(({ className, variant, ...props }, ref) => (
  <DialogPrimitive.Description
    data-quantum=""
    ref={ref}
    className={cn(descriptionVariants({ variant, className }))}
    {...props}
  />
))
ModalDescription.displayName = 'ModalDescription'

export {
  Modal,
  ModalPortal,
  ModalOverlay,
  ModalClose,
  ModalCloseFooter,
  ModalTrigger,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalTitle,
  ModalDescription,
  type ModalCloseProps
}
