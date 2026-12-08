import * as React from 'react'

import type { IconType } from 'react-icons'
import { cn } from '../../lib/utils.ts'
import { wrapText } from '../../lib/textOverflow.tsx'

const Stats = React.forwardRef<
  HTMLDListElement,
  React.HTMLAttributes<HTMLDListElement>
>(({ className, ...props }, ref) => (
  <dl
    data-quantum=""
    ref={ref}
    className={cn('flex flex-wrap items-center gap-x-4', className)}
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
      data-quantum=""
      ref={ref}
      className={cn(
        'inline-flex min-h-6 min-w-0 max-w-full items-center gap-1.5 py-1',
        'text-xs leading-normal',
        className
      )}
      {...props}
    >
      <dt className="inline-flex min-w-0 items-center gap-1 text-foreground-muted dark:text-foreground-muted-dark">
        {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
        <span className={cn(wrapText)}>{label}</span>
      </dt>
      <dd className="max-w-[calc(100%-4rem)] shrink-1000 wrap-break-word font-semibold text-foreground dark:text-foreground-dark">
        {value}
      </dd>
    </div>
  )
)
Stat.displayName = 'Stat'

export { Stats, Stat, type StatProps }
