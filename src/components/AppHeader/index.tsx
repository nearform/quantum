'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'

import {
  menuButtonHandlers,
  mobileMenuKeyDown,
  warnUnlinkedMenu
} from '../../lib/mobileMenu.ts'
import { cn } from '../../lib/utils.ts'

const AppHeader = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <header
    ref={ref}
    className={cn(
      'box-border flex items-center justify-between',
      'w-full px-6 py-2 font-sans leading-normal',
      'bg-background-surface dark:bg-background-surface-dark',
      'border-b border-border-subtle dark:border-border-subtle-dark',
      'text-foreground dark:text-foreground-dark',
      className
    )}
    {...props}
  />
))
AppHeader.displayName = 'AppHeader'

interface AppHeaderLogoProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
}

const AppHeaderLogo = React.forwardRef<HTMLAnchorElement, AppHeaderLogoProps>(
  ({ className, asChild = false, ...props }, ref) => {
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
  }
)
AppHeaderLogo.displayName = 'AppHeaderLogo'

const AppHeaderNav = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <nav
    ref={ref}
    className={cn('hidden sm:flex items-center gap-1', className)}
    {...props}
  />
))
AppHeaderNav.displayName = 'AppHeaderNav'

interface AppHeaderLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
  active?: boolean
}

const AppHeaderLink = React.forwardRef<HTMLAnchorElement, AppHeaderLinkProps>(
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
          'aria-[current=page]:bg-background dark:aria-[current=page]:bg-background-dark',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          className
        )}
        {...props}
      />
    )
  }
)
AppHeaderLink.displayName = 'AppHeaderLink'

interface AppHeaderActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  collapse?: boolean
}

const AppHeaderActions = React.forwardRef<
  HTMLDivElement,
  AppHeaderActionsProps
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
AppHeaderActions.displayName = 'AppHeaderActions'

interface AppHeaderMenuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  menuId?: string
  openMenuLabel?: string
  closeMenuLabel?: string
}

const AppHeaderMenuButton = React.forwardRef<
  HTMLButtonElement,
  AppHeaderMenuButtonProps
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
      warnUnlinkedMenu('AppHeaderMenuButton', 'menuId')
    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? closeMenuLabel : openMenuLabel}
        className={cn(
          'quantum-reset inline-flex sm:hidden items-center justify-center',
          'size-8 rounded-sm',
          'cursor-pointer',
          'text-foreground dark:text-foreground-dark',
          'hover:bg-background dark:hover:bg-background-dark',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          className
        )}
        {...props}
        {...menuButtonHandlers({ open, onOpenChange, onClick, onKeyDown })}
      >
        {children ?? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            {open ? (
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2 4H14M2 8H14M2 12H14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </svg>
        )}
      </button>
    )
  }
)
AppHeaderMenuButton.displayName = 'AppHeaderMenuButton'

interface AppHeaderMobileMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const AppHeaderMobileMenu = React.forwardRef<
  HTMLDivElement,
  AppHeaderMobileMenuProps
>(({ className, open = false, onOpenChange, onKeyDown, ...props }, ref) => {
  if (!open) return null
  if (process.env.NODE_ENV !== 'production' && onOpenChange && !props.id)
    warnUnlinkedMenu('AppHeaderMobileMenu', 'id')
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape bubbles up from the menu's links
    <div
      ref={ref}
      className={cn(
        'box-border sm:hidden flex flex-col gap-1',
        'w-full px-6 py-3 font-sans leading-normal',
        'bg-background-surface dark:bg-background-surface-dark',
        'border-b border-border-subtle dark:border-border-subtle-dark',
        className
      )}
      {...props}
      onKeyDown={mobileMenuKeyDown(onOpenChange, onKeyDown)}
    />
  )
})
AppHeaderMobileMenu.displayName = 'AppHeaderMobileMenu'

export {
  AppHeader,
  AppHeaderLogo,
  AppHeaderNav,
  AppHeaderLink,
  AppHeaderActions,
  AppHeaderMenuButton,
  AppHeaderMobileMenu,
  type AppHeaderLogoProps,
  type AppHeaderLinkProps,
  type AppHeaderActionsProps,
  type AppHeaderMenuButtonProps,
  type AppHeaderMobileMenuProps
}
