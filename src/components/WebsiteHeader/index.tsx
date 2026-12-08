'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'

import {
  menuButtonHandlers,
  mobileMenuKeyDown,
  warnUnlinkedMenu
} from '../../lib/mobileMenu.ts'
import { cn } from '../../lib/utils.ts'

const WebsiteHeader = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <header
    ref={ref}
    className={cn(
      'box-border flex items-center justify-between',
      'w-full px-6 py-3 font-sans leading-normal',
      'bg-background dark:bg-background-dark',
      'border-b border-border-subtle dark:border-border-subtle-dark',
      className
    )}
    {...props}
  />
))
WebsiteHeader.displayName = 'WebsiteHeader'

interface WebsiteHeaderLogoProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
}

const WebsiteHeaderLogo = React.forwardRef<
  HTMLAnchorElement,
  WebsiteHeaderLogoProps
>(({ className, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'a'
  return (
    <Comp
      ref={ref}
      className={cn(
        'quantum-reset inline-flex items-center shrink-0',
        'text-foreground dark:text-foreground-dark',
        'focus-visible:outline-hidden',
        'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
        'rounded-sm',
        className
      )}
      {...props}
    />
  )
})
WebsiteHeaderLogo.displayName = 'WebsiteHeaderLogo'

const WebsiteHeaderNav = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <nav
    ref={ref}
    className={cn('hidden sm:flex items-center gap-1', className)}
    {...props}
  />
))
WebsiteHeaderNav.displayName = 'WebsiteHeaderNav'

interface WebsiteHeaderLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
  active?: boolean
}

const WebsiteHeaderLink = React.forwardRef<
  HTMLAnchorElement,
  WebsiteHeaderLinkProps
>(
  (
    {
      className,
      asChild = false,
      active = false,
      'aria-current': ariaCurrent,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'a'
    return (
      <Comp
        ref={ref}
        aria-current={ariaCurrent ?? (active ? 'page' : undefined)}
        className={cn(
          'quantum-reset inline-flex items-center px-3 py-1.5',
          'text-sm font-medium rounded-sm',
          'cursor-pointer',
          'text-foreground-subtle dark:text-foreground-muted-dark',
          'hover:text-foreground dark:hover:text-foreground-dark',
          'aria-[current=page]:text-foreground dark:aria-[current=page]:text-foreground-dark',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          className
        )}
        {...props}
      />
    )
  }
)
WebsiteHeaderLink.displayName = 'WebsiteHeaderLink'

interface WebsiteHeaderActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  collapse?: boolean
}

const WebsiteHeaderActions = React.forwardRef<
  HTMLDivElement,
  WebsiteHeaderActionsProps
>(({ className, collapse = true, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      collapse ? 'hidden sm:flex' : 'flex',
      'items-center gap-2',
      className
    )}
    {...props}
  />
))
WebsiteHeaderActions.displayName = 'WebsiteHeaderActions'

interface WebsiteHeaderMenuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  menuId?: string
  openMenuLabel?: string
  closeMenuLabel?: string
}

const WebsiteHeaderMenuButton = React.forwardRef<
  HTMLButtonElement,
  WebsiteHeaderMenuButtonProps
>(
  (
    {
      className,
      open = false,
      onOpenChange,
      menuId,
      openMenuLabel = 'Open menu',
      closeMenuLabel = 'Close menu',
      onClick,
      onKeyDown,
      children,
      ...props
    },
    ref
  ) => {
    if (process.env.NODE_ENV !== 'production' && onOpenChange && !menuId)
      warnUnlinkedMenu('WebsiteHeaderMenuButton', 'menuId')
    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? closeMenuLabel : openMenuLabel}
        className={cn(
          'quantum-reset inline-flex sm:hidden items-center gap-1',
          'px-3 py-1.5 text-sm font-medium',
          'text-foreground dark:text-foreground-dark',
          'cursor-pointer',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          'rounded-sm',
          className
        )}
        {...props}
        {...menuButtonHandlers({ open, onOpenChange, onClick, onKeyDown })}
      >
        {children ?? (
          <>
            Menu{' '}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className={cn(
                'transition-transform motion-reduce:transition-none',
                open && 'rotate-180'
              )}
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}
      </button>
    )
  }
)
WebsiteHeaderMenuButton.displayName = 'WebsiteHeaderMenuButton'

interface WebsiteHeaderMobileMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const WebsiteHeaderMobileMenu = React.forwardRef<
  HTMLDivElement,
  WebsiteHeaderMobileMenuProps
>(({ className, open = false, onOpenChange, onKeyDown, ...props }, ref) => {
  if (!open) return null
  if (process.env.NODE_ENV !== 'production' && onOpenChange && !props.id)
    warnUnlinkedMenu('WebsiteHeaderMobileMenu', 'id')
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape bubbles up from the menu's links
    <div
      ref={ref}
      className={cn(
        'box-border sm:hidden flex flex-col gap-1',
        'w-full px-6 py-3 font-sans leading-normal',
        'bg-background dark:bg-background-dark',
        'border-b border-border-subtle dark:border-border-subtle-dark',
        className
      )}
      {...props}
      onKeyDown={mobileMenuKeyDown(onOpenChange, onKeyDown)}
    />
  )
})
WebsiteHeaderMobileMenu.displayName = 'WebsiteHeaderMobileMenu'

export {
  WebsiteHeader,
  WebsiteHeaderLogo,
  WebsiteHeaderNav,
  WebsiteHeaderLink,
  WebsiteHeaderActions,
  WebsiteHeaderMenuButton,
  WebsiteHeaderMobileMenu,
  type WebsiteHeaderLogoProps,
  type WebsiteHeaderLinkProps,
  type WebsiteHeaderActionsProps,
  type WebsiteHeaderMenuButtonProps,
  type WebsiteHeaderMobileMenuProps
}
