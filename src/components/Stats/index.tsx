'use client'

import * as React from 'react'

import type { IconType } from 'react-icons'
import { cn } from '../../lib/utils.ts'
import { truncateText, withTruncatedTitle } from '../../lib/textOverflow.tsx'

const Stats = React.forwardRef<
  HTMLDListElement,
  React.HTMLAttributes<HTMLDListElement>
>(({ className, ...props }, ref) => (
  <dl
    ref={ref}
    className={cn(
      'quantum-reset flex flex-wrap items-center gap-x-4 font-sans',
      className
    )}
    {...props}
  />
))
Stats.displayName = 'Stats'

interface StatProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  label: React.ReactNode
  value: React.ReactNode
  icon?: IconType
}

const Stat = React.forwardRef<HTMLDivElement, StatProps>(
  ({ className, label, value, icon: Icon, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'box-border inline-grid min-h-6 min-w-0 max-w-full items-center gap-x-1.5 py-1',
        'grid-cols-[minmax(0,max-content)_minmax(0,max-content)]',
        'text-xs leading-normal',
        className
      )}
      {...props}
    >
      <dt
        onPointerEnter={withTruncatedTitle()}
        className="flex min-w-0 items-center gap-1 text-foreground-muted"
      >
        {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
        <span data-truncate="" className={cn(truncateText)}>
          {label}
        </span>
      </dt>
      <dd
        data-truncate=""
        onPointerEnter={withTruncatedTitle()}
        className={cn(
          'quantum-reset font-semibold text-foreground',
          truncateText
        )}
      >
        {value}
      </dd>
    </div>
  )
)
Stat.displayName = 'Stat'

export { Stats, Stat, type StatProps }
