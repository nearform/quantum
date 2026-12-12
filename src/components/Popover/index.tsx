'use client'

import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cva, type VariantProps } from 'class-variance-authority'
import * as SeparatorPrimitive from '@radix-ui/react-separator'
import * as ScrollArea from '@radix-ui/react-scroll-area'

import { overlay, overlayCollisionPadding } from '../../lib/overlay.ts'
import { usePortalTheme } from '../../lib/portalTheme.tsx'
import { cn } from '../../lib/utils.ts'

const popoverVariants = cva([
  ...overlay,
  'text-sm font-normal',
  'outline-hidden',
  'min-w-72',
  'max-h-[var(--radix-popover-content-available-height)]',
  'overflow-x-hidden overflow-y-auto',
  'ps-2 pe-5 py-3'
])

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverClose = PopoverPrimitive.Close

export interface PopoverProps
  extends
    React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root>,
    VariantProps<typeof popoverVariants> {}

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(
  (
    {
      className,
      align = 'center',
      sideOffset = 4,
      collisionPadding = overlayCollisionPadding,
      children,
      ...props
    },
    ref
  ) => {
    const { anchor, contentRef } = usePortalTheme(ref)
    return (
      <>
        {anchor}
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            ref={contentRef}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(popoverVariants(), className)}
            {...props}
          >
            {children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </>
    )
  }
)
PopoverContent.displayName = PopoverPrimitive.Content.displayName

type PopoverScrollAreaProps = React.PropsWithChildren<{
  className?: string
}>

const PopoverScrollArea: React.FC<PopoverScrollAreaProps> = ({
  className,
  children
}) => {
  return (
    <ScrollArea.Root className={cn('w-full h-full', className)} type="auto">
      <ScrollArea.Viewport className="w-full h-full">
        {children}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="vertical"
        className="box-border w-3 pe-1 py-2 -me-5"
      >
        <ScrollArea.Thumb className="bg-scrollbar-thumb w-2 rounded-lg" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}

interface PopoverSeparatorProps extends React.ComponentPropsWithoutRef<
  typeof SeparatorPrimitive.Root
> {
  fullLength?: boolean
}

const PopoverSeparator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  PopoverSeparatorProps
>(
  (
    { className, orientation = 'horizontal', fullLength = false, ...props },
    ref
  ) => (
    <div
      className={orientation === 'horizontal' ? 'w-full' : 'flex self-stretch'}
    >
      <SeparatorPrimitive.Root
        ref={ref}
        decorative
        orientation={orientation}
        className={cn(
          'shrink-0 bg-border-overlay',
          orientation === 'horizontal' ? 'h-px' : 'w-px self-stretch',
          fullLength && orientation === 'horizontal' ? '-ms-2 -me-5' : '',
          className
        )}
        {...props}
      />
    </div>
  )
)
PopoverSeparator.displayName = SeparatorPrimitive.Root.displayName

type PopoverHeaderProps = React.PropsWithChildren<{
  className?: string
}>

const PopoverHeader: React.FC<PopoverHeaderProps> = ({
  className,
  children
}) => {
  return (
    <>
      <div className={cn('w-full pb-4', className)}>{children}</div>
      <PopoverSeparator fullLength />
    </>
  )
}

type PopoverFooterProps = React.PropsWithChildren<{
  className?: string
}>

const PopoverFooter: React.FC<PopoverFooterProps> = ({
  className,
  children
}) => {
  return (
    <div className="w-full -mb-3">
      <PopoverSeparator fullLength />
      <div className={cn('py-2', className)}>{children}</div>
    </div>
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverScrollArea,
  PopoverHeader,
  PopoverFooter,
  PopoverSeparator,
  PopoverClose
}
