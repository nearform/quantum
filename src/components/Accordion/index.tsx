'use client'

import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { BsChevronDown } from 'react-icons/bs'
import { cn } from '../../lib/utils.ts'

const sizeVariants = cva('', {
  variants: {
    size: {
      sm: ['text-sm'],
      md: ['text-base'],
      lg: ['text-lg']
    }
  },
  defaultVariants: {
    size: 'md'
  }
})

type AccordionProps = React.ComponentPropsWithoutRef<
  typeof AccordionPrimitive.Root
> &
  VariantProps<typeof sizeVariants>

const Accordion = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Root>,
  AccordionProps
>(({ children, className, size, ...props }, ref) => (
  <AccordionPrimitive.Root
    data-quantum=""
    className={cn(
      sizeVariants({ size }),
      'dark:bg-grey-900 bg-white w-full rounded-lg shadow-raised',
      className
    )}
    {...props}
    ref={ref}
  >
    {children}
  </AccordionPrimitive.Root>
))
Accordion.displayName = AccordionPrimitive.Root.displayName

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Item
    data-quantum=""
    className={cn(
      'first:mt-0 first:rounded-t-sm last:rounded-b-sm border-b border-grey-200 dark:border-grey-700 last:border-0',
      className
    )}
    {...props}
    ref={ref}
  >
    {children}
  </AccordionPrimitive.Item>
))
AccordionItem.displayName = AccordionPrimitive.Item.displayName

const AccordionHeader = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Header>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Header>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Header
    data-quantum=""
    className={cn('flex font-semibold', className)}
    {...props}
    ref={ref}
  >
    {children}
  </AccordionPrimitive.Header>
))
AccordionHeader.displayName = AccordionPrimitive.Header.displayName

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

type AccordionTriggerProps = React.ComponentPropsWithoutRef<
  typeof AccordionPrimitive.Trigger
> & {
  headingLevel?: HeadingLevel
}

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(({ children, className, headingLevel = 3, ...props }, ref) => {
  const Heading = `h${headingLevel}` as const
  return (
    <AccordionHeader data-quantum="" asChild>
      <Heading>
        <AccordionPrimitive.Trigger
          className={cn(
            'relative px-4 py-4 dark:text-white group flex flex-1 cursor-pointer items-center justify-between leading-none',
            'focus-visible:z-10 focus-visible:outline-hidden focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
            className
          )}
          {...props}
          ref={ref}
        >
          {children}
          <BsChevronDown
            className="ease-[cubic-bezier(0.87,_0,_0.13,_1)] transition-transform duration-300 motion-reduce:transition-none group-data-[state=open]:rotate-180 w-3 h-3"
            aria-hidden
          />
        </AccordionPrimitive.Trigger>
      </Heading>
    </AccordionHeader>
  )
})
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Content
    data-quantum=""
    className={cn(
      'dark:text-white data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp overflow-hidden',
      'motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none',
      className
    )}
    {...props}
    ref={ref}
  >
    <div className="pb-3 px-4">{children}</div>
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = AccordionPrimitive.Content.displayName

export {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger
}
