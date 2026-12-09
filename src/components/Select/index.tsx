'use client'

import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'

import { overlay } from '../../lib/overlay.ts'
import { usePortalTheme } from '../../lib/portalTheme.tsx'
import { assertsInvalid, cn } from '../../lib/utils.ts'
import { fieldAriaInvalid } from '../../lib/field.tsx'
import { cva } from 'class-variance-authority'
import { BsChevronDown } from 'react-icons/bs'
import { triggerVariants, type TriggerVariantProps } from './triggerVariants.ts'
import * as ScrollArea from '@radix-ui/react-scroll-area'

const Select = SelectPrimitive.Root

const SelectGroup = SelectPrimitive.Group

const SelectValue = SelectPrimitive.Value

const SelectPortal = SelectPrimitive.Portal

export interface TriggerProps
  extends
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>,
    TriggerVariantProps {}

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  TriggerProps
>(({ variant, size, invalid, className, children, ...props }, ref) => {
  const isInvalid = invalid ?? assertsInvalid(props['aria-invalid'])
  return (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        triggerVariants({ variant, size, invalid: isInvalid }),
        className
      )}
      {...props}
      aria-invalid={fieldAriaInvalid(isInvalid, props['aria-invalid'], invalid)}
    >
      {children}
      <SelectPrimitive.Icon asChild className="ml-6">
        <BsChevronDown className="h-2 w-2" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
})
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const contentVariants = cva(['relative', ...overlay, 'min-w-[8rem]'])
const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => {
  const { anchor, contentRef } = usePortalTheme(ref)
  return (
    <>
      {anchor}
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          ref={contentRef}
          className={cn(
            contentVariants(),
            position === 'popper' &&
              'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
            className
          )}
          position={position}
          {...props}
        >
          <ScrollArea.Root className="group/scroll w-full h-full" type="auto">
            <SelectPrimitive.Viewport
              asChild
              className={cn(
                'box-border p-1',
                'group-has-[>[data-orientation=vertical][data-state=visible]]/scroll:pr-4',
                position === 'popper' &&
                  'max-h-[var(--radix-select-content-available-height)] w-full min-w-[var(--radix-select-trigger-width)]'
              )}
            >
              <ScrollArea.Viewport
                className="w-full h-full"
                style={{ overflowY: 'auto' }}
              >
                {children}
              </ScrollArea.Viewport>
            </SelectPrimitive.Viewport>
            <ScrollArea.Scrollbar
              orientation="vertical"
              className="box-border w-3 pr-1 py-2"
            >
              <ScrollArea.Thumb className="bg-scrollbar-thumb w-2 rounded-lg" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </>
  )
})
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(
      'px-4 pt-2 pb-1 text-xs font-medium text-foreground-muted',
      className
    )}
    {...props}
  />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const itemVariants = cva([
  [
    'relative',
    'box-border',
    'flex',
    'w-full',
    'cursor-default',
    'select-none',
    'items-center',
    'py-2',
    'px-4',
    'text-sm',
    'outline-hidden',
    'data-[disabled]:pointer-events-none',
    'data-[disabled]:text-disabled-foreground',
    'hover:bg-background-alt',
    'data-[highlighted]:bg-background-alt',
    'data-[highlighted]:inset-ring-2',
    'data-[highlighted]:inset-ring-focus-ring-edge'
  ]
])

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(itemVariants(), className)}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-border-subtle', className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectPortal
}
