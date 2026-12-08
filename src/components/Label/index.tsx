'use client'

import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../../lib/utils.ts'

const labelVariants = cva(
  'box-border font-sans font-medium leading-normal peer-disabled:cursor-not-allowed peer-disabled:opacity-70 dark:text-foreground-inverse',
  {
    variants: {
      size: {
        lg: 'text-lg',
        md: 'text-base',
        sm: 'text-sm',
        xs: 'text-xs',
        xl: 'text-xl'
      }
    },
    defaultVariants: {
      size: 'sm'
    }
  }
)

const alignVariants = cva('', {
  variants: {
    align: {
      left: 'text-left',
      right: 'text-right'
    }
  },
  defaultVariants: {
    align: 'left'
  }
})

interface LabelProps
  extends
    React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  hintText?: string
  /**
   * Id of the `hintText` element, for the control's `aria-describedby`.
   * Defaults to `${htmlFor}-hint`, or a generated id when there is no
   * `htmlFor`. `FormGroup` wires it to its control automatically.
   */
  hintId?: string
  align?: 'left' | 'right'
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, size, hintText, hintId, align, ...props }, ref) => {
  const generatedId = React.useId()
  const resolvedHintId =
    hintId ?? (props.htmlFor ? `${props.htmlFor}-hint` : `${generatedId}-hint`)
  const label = (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        labelVariants({ size }),
        alignVariants({ align }),
        className
      )}
      {...props}
    />
  )

  if (hintText) {
    return (
      <div className="box-border flex flex-col font-sans">
        {label}
        <div
          id={resolvedHintId}
          className={cn(
            alignVariants({ align }),
            'font-semibold	text-xs text-foreground-muted dark:text-foreground-muted-dark'
          )}
        >
          {hintText}
        </div>
      </div>
    )
  }

  return label
})
Label.displayName = LabelPrimitive.Root.displayName

export { Label, LabelProps }
