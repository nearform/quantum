'use client'

import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../../lib/utils.ts'
import {
  truncateTextChildren,
  withTruncatedTitle
} from '../../lib/textOverflow.tsx'

const tabsVariants = cva([
  'box-border',
  'flex',
  'gap-4',
  'font-sans',
  'leading-normal',
  'data-[orientation=horizontal]:flex-col',
  'data-[orientation=vertical]:flex-row'
])

const tabsListVariants = cva([
  'box-border',
  'inline-flex',
  'gap-1',
  'data-[orientation=horizontal]:flex-row',
  'data-[orientation=horizontal]:items-center',
  'data-[orientation=vertical]:flex-col',
  'data-[orientation=vertical]:items-stretch'
])

const tabsTriggerVariants = cva(
  [
    'quantum-reset',
    'group',
    'inline-flex',
    'items-center',
    'gap-2',
    'rounded-md',
    'font-semibold',
    'whitespace-nowrap',
    'max-w-full',
    'transition-colors',
    'outline-hidden',
    'cursor-pointer',
    'data-[orientation=vertical]:justify-start',
    'text-foreground',
    'hover:bg-background-subtle',
    'focus-visible:bg-background-subtle',
    'focus-visible:shadow-brandGreen',
    'data-[state=active]:bg-accent',
    'data-[state=active]:text-foreground-inverse',
    'disabled:cursor-default',
    'disabled:pointer-events-none',
    'disabled:text-foreground-subtle',
    'dark:text-foreground-dark',
    'dark:hover:bg-background-subtle-dark',
    'dark:focus-visible:bg-background-subtle-dark',
    'dark:focus-visible:shadow-brandGreen10',
    'dark:data-[state=active]:bg-accent-dark',
    'dark:data-[state=active]:text-foreground-inverse-dark',
    'dark:disabled:text-foreground-subtle-dark',
    '[&_svg]:shrink-0'
  ],
  {
    variants: {
      size: {
        md: ['px-4', 'py-2', 'text-sm', '[&_svg]:size-4'],
        sm: ['px-3', 'py-1.5', 'text-xs', '[&_svg]:size-3.5']
      }
    },
    defaultVariants: {
      size: 'md'
    }
  }
)

const tabsCountVariants = cva(
  [
    'box-border',
    'inline-flex',
    'shrink-0',
    'items-center',
    'justify-center',
    'rounded-full',
    'border',
    'border-border-subtle',
    'bg-background',
    'text-foreground',
    'font-semibold',
    'tabular-nums',
    'dark:border-transparent',
    'dark:group-data-[state=active]:bg-background-dark',
    'dark:group-data-[state=active]:text-foreground-dark'
  ],
  {
    variants: {
      size: {
        md: ['min-w-5', 'h-5', 'px-1.5', 'text-xs'],
        sm: ['min-w-4', 'h-4', 'px-1', 'text-xs']
      }
    },
    defaultVariants: {
      size: 'md'
    }
  }
)

const tabsRootFit = 'data-[orientation=horizontal]:min-w-0'

const tabsListOverflow = [
  'data-[orientation=horizontal]:max-w-full',
  'data-[orientation=horizontal]:-my-1.5',
  'data-[orientation=horizontal]:p-1.5',
  'data-[orientation=horizontal]:overflow-x-auto',
  'data-[orientation=horizontal]:snap-x',
  'data-[orientation=horizontal]:snap-proximity',
  'data-[orientation=horizontal]:scroll-px-8',
  '[scrollbar-width:none]',
  '[&::-webkit-scrollbar]:hidden',
  '[--tabs-fade-start:0px]',
  '[--tabs-fade-end:0px]',
  'data-overflow-start:[--tabs-fade-start:2rem]',
  'data-overflow-end:[--tabs-fade-end:2rem]',
  'data-[orientation=horizontal]:[mask-image:linear-gradient(to_right,transparent,#000_var(--tabs-fade-start),#000_calc(100%_-_var(--tabs-fade-end)),transparent)]',
  'rtl:data-[orientation=horizontal]:[mask-image:linear-gradient(to_left,transparent,#000_var(--tabs-fade-start),#000_calc(100%_-_var(--tabs-fade-end)),transparent)]'
]

const tabsTriggerSnap = 'snap-start'

const tabsContentVariants = cva([
  'flex-1',
  'rounded-lg',
  'outline-hidden',
  'focus-visible:shadow-brandGreen',
  'dark:focus-visible:shadow-brandGreen10'
])

const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Root
    ref={ref}
    className={cn(tabsVariants(), tabsRootFit, className)}
    {...props}
  />
))
Tabs.displayName = 'Tabs'

const FADE_PX = 32

function updateOverflow(list: HTMLElement) {
  const horizontal = list.getAttribute('aria-orientation') !== 'vertical'
  const max = list.scrollWidth - list.clientWidth
  const offset = Math.abs(list.scrollLeft)
  list.toggleAttribute('data-overflow-start', horizontal && offset > 1)
  list.toggleAttribute('data-overflow-end', horizontal && offset < max - 1)
}

function activeTab(list: HTMLElement) {
  return list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
}

function revealTab(list: HTMLElement, tab: HTMLElement | null) {
  if (!tab) return
  if (list.getAttribute('aria-orientation') === 'vertical') return
  if (list.scrollWidth <= list.clientWidth) return
  const bounds = list.getBoundingClientRect()
  const rect = tab.getBoundingClientRect()
  if (rect.left < bounds.left + FADE_PX) {
    list.scrollLeft -= bounds.left + FADE_PX - rect.left
  } else if (rect.right > bounds.right - FADE_PX) {
    list.scrollLeft += rect.right - (bounds.right - FADE_PX)
  }
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, onScroll, ...props }, forwardedRef) => {
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useImperativeHandle(forwardedRef, () => listRef.current!, [])

  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    let revealed = activeTab(list)
    let width = list.clientWidth
    revealTab(list, revealed)
    updateOverflow(list)
    const resize =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            if (list.clientWidth !== width) {
              width = list.clientWidth
              revealTab(list, activeTab(list))
            }
            updateOverflow(list)
          })
    const observeSizes = () => {
      resize?.observe(list)
      list.querySelectorAll('[role="tab"]').forEach(tab => resize?.observe(tab))
    }
    observeSizes()
    const mutation = new MutationObserver(() => {
      observeSizes()
      const active = activeTab(list)
      if (active !== revealed) {
        revealed = active
        revealTab(list, active)
      }
      updateOverflow(list)
    })
    mutation.observe(list, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-state']
    })
    return () => {
      resize?.disconnect()
      mutation.disconnect()
    }
  }, [])

  return (
    <TabsPrimitive.List
      ref={listRef}
      className={cn(tabsListVariants(), tabsListOverflow, className)}
      onScroll={event => {
        updateOverflow(event.currentTarget)
        onScroll?.(event)
      }}
      {...props}
    />
  )
})
TabsList.displayName = 'TabsList'

interface TabsTriggerProps
  extends
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
    VariantProps<typeof tabsTriggerVariants> {
  count?: React.ReactNode
}

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, size, count, children, onPointerEnter, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(tabsTriggerVariants({ size }), tabsTriggerSnap, className)}
    onPointerEnter={withTruncatedTitle(onPointerEnter)}
    {...props}
  >
    <Slottable>
      {props.asChild ? children : truncateTextChildren(children)}
    </Slottable>
    {count != null && typeof count !== 'boolean' && (
      <span className={tabsCountVariants({ size })}>{count}</span>
    )}
  </TabsPrimitive.Trigger>
))
TabsTrigger.displayName = 'TabsTrigger'

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(tabsContentVariants(), className)}
    {...props}
  />
))
TabsContent.displayName = 'TabsContent'

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsVariants,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsTriggerProps
}
