'use client'

import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils.ts'
import type { IconType } from 'react-icons'

const linkVariants = cva('quantum-reset cursor-pointer outline-hidden', {
  variants: {
    variant: {
      nav: [
        'flex items-center space-x-3',
        'py-1 px-1.5',
        'rounded-sm',
        'text-button-link',
        'focus-visible:focus-ring focus-visible:underline'
      ],
      inline: [
        'inline',
        'rounded-xs',
        'underline underline-offset-2 decoration-1',
        'hover:decoration-2',
        'focus-visible:decoration-2',
        'focus-visible:focus-ring'
      ]
    },
    selected: {
      true: '',
      false: ''
    }
  },
  compoundVariants: [
    {
      variant: 'nav',
      selected: true,
      className: 'cursor-default text-foreground-inverse bg-background-inverse'
    },
    {
      variant: 'nav',
      selected: false,
      className:
        'hover:bg-background-alt hover:underline focus-visible:bg-background-alt'
    },
    {
      variant: 'inline',
      selected: true,
      className: 'cursor-default font-semibold no-underline'
    }
  ],
  defaultVariants: {
    variant: 'nav',
    selected: false
  }
})

interface LinkProps
  extends
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    Omit<VariantProps<typeof linkVariants>, 'selected'> {
  selected?: boolean
  icon?: IconType
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      className,
      onClick,
      variant,
      selected = false,
      children,
      icon: Icon,
      'aria-current': ariaCurrent,
      ...props
    },
    ref
  ) => {
    const inline = variant === 'inline'

    return (
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- href arrives through props
      <a
        className={cn(linkVariants({ variant, selected }), className)}
        ref={ref}
        aria-current={ariaCurrent ?? (selected ? 'page' : undefined)}
        onClick={e => {
          if (selected) {
            e.preventDefault()
          } else {
            onClick?.(e)
          }
        }}
        {...props}
      >
        {Icon ? (
          <Icon
            className={inline ? 'me-1 inline-block align-[-0.125em]' : 'me-1'}
            aria-hidden="true"
          />
        ) : null}
        {children}
      </a>
    )
  }
)

Link.displayName = 'Link'

export { Link, linkVariants, type LinkProps }
