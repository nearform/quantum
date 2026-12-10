'use client'

import * as React from 'react'
import * as ToastPrimitive from '@radix-ui/react-toast'
import { useDirection } from '@radix-ui/react-direction'
import { cva, type VariantProps } from 'class-variance-authority'

import { BsXLg } from 'react-icons/bs'
import { severityIcons } from '../../lib/severity.ts'
import { cn } from '../../lib/utils.ts'

const focusClasses = ['outline-hidden', 'focus-visible:focus-ring']

const subscribeToDocumentDirection = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir', 'style', 'class']
  })
  return () => observer.disconnect()
}

const documentDirection = () =>
  getComputedStyle(document.documentElement).direction

const noDocumentDirection = () => undefined

function ToastProvider({
  swipeDirection,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Provider>) {
  const contextDir = useDirection()
  const documentDir = React.useSyncExternalStore(
    subscribeToDocumentDirection,
    documentDirection,
    noDocumentDirection
  )
  const rtl = contextDir === 'rtl' || documentDir === 'rtl'
  return (
    <ToastPrimitive.Provider
      swipeDirection={swipeDirection ?? (rtl ? 'left' : 'right')}
      {...props}
    />
  )
}

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      'quantum-reset',
      'pointer-events-none',
      'fixed',
      'bottom-0',
      'inset-e-0',
      'z-toast',
      'flex',
      'max-h-screen',
      'w-full',
      'max-w-md',
      'flex-col',
      'items-end',
      'gap-3',
      'p-4',
      'outline-hidden',
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitive.Viewport.displayName

const toastVariants = cva(
  [
    'box-border',
    'pointer-events-auto',
    'grid',
    'grid-cols-[auto_minmax(0,1fr)_auto_auto]',
    'w-fit',
    'max-w-full',
    'items-center',
    'rounded-lg',
    'border',
    'px-2',
    'py-1.5',
    'font-sans',
    'text-xs',
    'text-foreground',
    'shadow-raised',
    'data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)',
    'data-[swipe=cancel]:translate-x-0',
    'data-[swipe=cancel]:transition-transform',
    'motion-reduce:data-[swipe=cancel]:transition-none',
    'data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x)',
    ...focusClasses
  ],
  {
    variants: {
      variant: {
        success: ['bg-feedback-success-subtle', 'border-feedback-success'],
        error: ['bg-feedback-error-subtle', 'border-feedback-error'],
        warning: ['bg-feedback-warning-subtle', 'border-feedback-warning'],
        info: ['bg-feedback-info-subtle', 'border-feedback-info']
      }
    },
    defaultVariants: {
      variant: 'info'
    }
  }
)

type ToastVariant = NonNullable<VariantProps<typeof toastVariants>['variant']>

interface ToastProps
  extends
    React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root>,
    VariantProps<typeof toastVariants> {
  /** Replaces the variant's icon. Pass `null` to show no icon. */
  icon?: React.ReactNode
}

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Root>,
  ToastProps
>(({ className, variant, icon, type, children, ...props }, ref) => {
  const resolved = variant ?? 'info'
  const { icon: Icon, className: iconClassName } = severityIcons[resolved]

  return (
    <ToastPrimitive.Root
      ref={ref}
      type={type ?? (resolved === 'error' ? 'foreground' : 'background')}
      className={cn(toastVariants({ variant: resolved }), className)}
      {...props}
    >
      {icon !== null && (
        <span
          aria-hidden="true"
          className={cn(
            'col-start-1',
            'row-start-1',
            'me-2',
            'flex',
            'shrink-0',
            'items-center',
            '[&>svg]:h-3',
            '[&>svg]:w-3',
            iconClassName
          )}
        >
          {icon ?? <Icon />}
        </span>
      )}
      {children}
    </ToastPrimitive.Root>
  )
})
Toast.displayName = ToastPrimitive.Root.displayName

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={cn(
      'col-start-2',
      'row-start-1',
      'font-medium',
      'wrap-break-word',
      className
    )}
    {...props}
  />
))
ToastTitle.displayName = ToastPrimitive.Title.displayName

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Description
    ref={ref}
    className={cn(
      'col-start-2',
      'row-start-2',
      'wrap-break-word',
      'text-foreground-muted',
      className
    )}
    {...props}
  />
))
ToastDescription.displayName = ToastPrimitive.Description.displayName

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Action
    ref={ref}
    className={cn(
      'quantum-reset',
      'col-start-3',
      'row-start-1',
      'ms-4',
      'shrink-0',
      'cursor-pointer',
      'rounded-sm',
      'font-medium',
      'underline',
      'underline-offset-2',
      'hover:no-underline',
      ...focusClasses,
      className
    )}
    {...props}
  />
))
ToastAction.displayName = ToastPrimitive.Action.displayName

interface ToastCloseProps extends React.ComponentPropsWithoutRef<
  typeof ToastPrimitive.Close
> {
  /** Accessible name for the close button. */
  label?: string
}

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Close>,
  ToastCloseProps
>(({ className, label = 'Close', children, ...props }, ref) => (
  <ToastPrimitive.Close
    ref={ref}
    aria-label={label}
    className={cn(
      'quantum-reset',
      'col-start-4',
      'row-start-1',
      'ms-1',
      'flex',
      'h-5',
      'w-5',
      'shrink-0',
      'cursor-pointer',
      'items-center',
      'justify-center',
      'rounded-sm',
      'hover:bg-foreground/10',
      '[&>svg]:h-3',
      '[&>svg]:w-3',
      ...focusClasses,
      className
    )}
    {...props}
  >
    {children ?? <BsXLg aria-hidden="true" />}
  </ToastPrimitive.Close>
))
ToastClose.displayName = ToastPrimitive.Close.displayName

export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport
}
export type { ToastCloseProps, ToastProps, ToastVariant }
