'use client'

import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'

import { BsChevronDown } from 'react-icons/bs'
import { cn } from '../../lib/utils.ts'
import {
  TruncateText,
  withTruncatedTitle,
  wrapText
} from '../../lib/textOverflow.tsx'

import { SelectContent, SelectItem } from '../Select/index.tsx'

const SortAndShow = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    data-quantum=""
    ref={ref}
    className={cn(
      'flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3',
      'rounded-lg bg-background-surface dark:bg-background-surface-dark',
      className
    )}
    {...props}
  />
))
SortAndShow.displayName = 'SortAndShow'

interface SortAndShowOption {
  value: string
  label: React.ReactNode
  disabled?: boolean
}

interface SortAndShowControlProps extends Omit<
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root>,
  'children'
> {
  label: React.ReactNode
  options: SortAndShowOption[]
  className?: string
}

const SortAndShowControl = React.forwardRef<
  HTMLButtonElement,
  SortAndShowControlProps
>(({ label, options, className, ...props }, ref) => {
  const labelId = React.useId()

  return (
    <div
      data-quantum=""
      className={cn(
        'inline-flex min-w-0 max-w-full flex-wrap items-center gap-x-2 text-xs leading-normal',
        className
      )}
    >
      <span
        id={labelId}
        className={cn(
          wrapText,
          'max-w-full font-semibold text-foreground dark:text-foreground-dark'
        )}
      >
        {label}
      </span>
      <SelectPrimitive.Root {...props}>
        <SelectPrimitive.Trigger
          ref={ref}
          aria-labelledby={labelId}
          onPointerEnter={withTruncatedTitle()}
          className={cn(
            'inline-flex min-h-6 min-w-0 max-w-full items-center gap-1.5 rounded-sm px-1 -ml-1',
            'text-foreground dark:text-foreground-dark',
            'cursor-pointer outline-hidden',
            'hover:bg-background-alt dark:hover:bg-background-alt-dark',
            'data-[state=open]:bg-background-alt dark:data-[state=open]:bg-background-alt-dark',
            'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
            'disabled:cursor-not-allowed disabled:opacity-50'
          )}
        >
          <TruncateText>
            <SelectPrimitive.Value />
          </TruncateText>
          <SelectPrimitive.Icon asChild>
            <BsChevronDown className="h-2.5 w-2.5 shrink-0" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectContent align="start">
          {options.map(option => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="text-xs"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectPrimitive.Root>
    </div>
  )
})
SortAndShowControl.displayName = 'SortAndShowControl'

export {
  SortAndShow,
  SortAndShowControl,
  type SortAndShowControlProps,
  type SortAndShowOption
}
