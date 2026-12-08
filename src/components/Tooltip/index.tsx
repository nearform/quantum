import * as React from 'react'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '../../lib/utils.ts'
import { cva } from 'class-variance-authority'

const tooltipVariants = cva([
  [
    'box-border',
    'fill-accent',
    'bg-accent',
    'z-overlay',
    'overflow-hidden',
    'rounded-sm',
    'max-w-xs',
    'p-2',
    'font-sans',
    'text-xs',
    'text-left',
    'break-words',
    'text-foreground-inverse',
    'font-semibold'
  ],
  [
    'dark:text-foreground-inverse-dark',
    'dark:bg-accent-dark',
    'dark:fill-accent-dark'
  ]
])

interface TooltipProps {
  children?: React.ReactNode
  side?: TooltipPrimitive.TooltipContentProps['side']
  content?: React.ReactNode
  sideOffset?: number
  className?: string
}

const Tooltip = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipProps
>(({ children, side, content, sideOffset, className }, ref) => {
  const asChild = React.isValidElement(children)
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root delayDuration={100}>
        <TooltipPrimitive.Trigger
          asChild={asChild}
          className={
            asChild ? undefined : 'quantum-reset enabled:cursor-pointer'
          }
        >
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Content
          side={side ?? 'top'}
          sideOffset={sideOffset ?? 4}
          className={cn(tooltipVariants(), className)}
          ref={ref}
        >
          {content}
          <TooltipPrimitive.Arrow className={'fill-inherit'} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
})

Tooltip.displayName = 'Tooltip'

export { Tooltip }
export type { TooltipProps }
