'use client'

import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'

import type { IconType } from 'react-icons'
import { BsArrowLeft, BsChevronRight } from 'react-icons/bs'
import { cn } from '../../lib/utils.ts'
import {
  truncateSlotChildren,
  truncateText,
  withTruncatedTitle
} from '../../lib/textOverflow.tsx'

const Breadcrumb = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ 'aria-label': ariaLabel = 'Breadcrumb', className, ...props }, ref) => (
  <nav
    ref={ref}
    aria-label={ariaLabel}
    className={cn('box-border font-sans', className)}
    {...props}
  />
))
Breadcrumb.displayName = 'Breadcrumb'

interface BreadcrumbListProps extends React.OlHTMLAttributes<HTMLOListElement> {
  collapse?: boolean
}

const BreadcrumbList = React.forwardRef<HTMLOListElement, BreadcrumbListProps>(
  ({ className, collapse = true, ...props }, ref) => (
    <ol
      ref={ref}
      className={cn(
        'quantum-reset flex flex-wrap items-center gap-2',
        'text-xs leading-normal',
        'text-foreground-muted dark:text-foreground-muted-dark',
        collapse && [
          'max-sm:[&:has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])>li]:hidden',
          'max-sm:[&:has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])>li:not([role=presentation]):has(~li_[aria-current=page]):not(:has(~li:not([role=presentation])~li_[aria-current=page]))]:inline-flex',
          'max-sm:[&:has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])>li:not([role=presentation]):has(~li_[aria-current=page]):not(:has(~li:not([role=presentation])~li_[aria-current=page]))_[data-breadcrumb-back]]:block',
          'max-sm:[&:has(>li:not([role=presentation])~li:not([role=presentation])~li_[aria-current=page])>li:not([role=presentation]):has(~li_[aria-current=page]):not(:has(~li:not([role=presentation])~li_[aria-current=page]))_[data-breadcrumb-icon]]:hidden',
          'max-sm:[&:not(:has([aria-current=page])):has(>li:not([role=presentation])~li:not([role=presentation])~li:not([role=presentation]))>li]:hidden',
          'max-sm:[&:not(:has([aria-current=page])):has(>li:not([role=presentation])~li:not([role=presentation])~li:not([role=presentation]))>li:not([role=presentation]):has(~li:not([role=presentation])):not(:has(~li:not([role=presentation])~li:not([role=presentation])))]:inline-flex',
          'max-sm:[&:not(:has([aria-current=page])):has(>li:not([role=presentation])~li:not([role=presentation])~li:not([role=presentation]))>li:not([role=presentation]):has(~li:not([role=presentation])):not(:has(~li:not([role=presentation])~li:not([role=presentation])))_[data-breadcrumb-back]]:block',
          'max-sm:[&:not(:has([aria-current=page])):has(>li:not([role=presentation])~li:not([role=presentation])~li:not([role=presentation]))>li:not([role=presentation]):has(~li:not([role=presentation])):not(:has(~li:not([role=presentation])~li:not([role=presentation])))_[data-breadcrumb-icon]]:hidden'
        ],
        className
      )}
      {...props}
    />
  )
)
BreadcrumbList.displayName = 'BreadcrumbList'

const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn(
      'inline-flex min-w-0 max-w-full items-center gap-2',
      className
    )}
    {...props}
  />
))
BreadcrumbItem.displayName = 'BreadcrumbItem'

interface BreadcrumbLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
  icon?: IconType
}

const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  (
    {
      className,
      asChild = false,
      icon: Icon,
      children,
      onPointerEnter,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'a'
    return (
      <Comp
        ref={ref}
        onPointerEnter={withTruncatedTitle(onPointerEnter)}
        className={cn(
          'quantum-reset inline-flex min-w-0 max-w-full items-center gap-2',
          'rounded-sm',
          'underline underline-offset-2',
          'cursor-pointer',
          'hover:text-foreground dark:hover:text-foreground-dark',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          className
        )}
        {...props}
      >
        <BsArrowLeft
          data-breadcrumb-back=""
          className="hidden h-3 w-3 shrink-0 text-foreground dark:text-foreground-dark"
          aria-hidden="true"
        />
        {Icon ? (
          <Icon
            data-breadcrumb-icon=""
            className="h-3.5 w-3.5 shrink-0 text-foreground dark:text-foreground-dark"
            aria-hidden="true"
          />
        ) : null}
        <Slottable>{truncateSlotChildren(children, asChild)}</Slottable>
      </Comp>
    )
  }
)
BreadcrumbLink.displayName = 'BreadcrumbLink'

const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, onPointerEnter, ...props }, ref) => (
  <span
    ref={ref}
    aria-current="page"
    data-truncate=""
    onPointerEnter={withTruncatedTitle(onPointerEnter)}
    className={cn(
      truncateText,
      'font-semibold text-foreground dark:text-foreground-dark',
      className
    )}
    {...props}
  />
))
BreadcrumbPage.displayName = 'BreadcrumbPage'

const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>(({ className, children, ...props }, ref) => (
  <li
    ref={ref}
    role="presentation"
    aria-hidden="true"
    className={cn(
      'inline-flex items-center',
      'text-foreground dark:text-foreground-dark',
      '[&>svg]:h-3 [&>svg]:w-3',
      className
    )}
    {...props}
  >
    {children ?? <BsChevronRight />}
  </li>
))
BreadcrumbSeparator.displayName = 'BreadcrumbSeparator'

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  type BreadcrumbLinkProps,
  type BreadcrumbListProps
}
