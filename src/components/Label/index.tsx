'use client'

import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cva, type VariantProps } from 'class-variance-authority'

import {
  toLogicalSide,
  type LogicalSide,
  type PhysicalSide
} from '../../lib/deprecated.ts'
import { cn } from '../../lib/utils.ts'

const labelVariants = cva(
  'box-border font-sans font-medium leading-normal peer-disabled:cursor-not-allowed peer-disabled:text-disabled-foreground text-foreground',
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
      start: 'text-start',
      end: 'text-end'
    }
  },
  defaultVariants: {
    align: 'start'
  }
})

interface LabelProps
  extends
    React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  hint?: React.ReactNode
  /**
   * Id of the `hint` element, for the control's `aria-describedby`.
   * Defaults to `${htmlFor}-hint`, or a generated id when there is no
   * `htmlFor`. `FormGroup` wires it to its control automatically.
   */
  hintId?: string
  /**
   * Which edge the text lines up with. `'left'` and `'right'` are deprecated
   * aliases for `'start'` and `'end'`, removed in 3.0.
   */
  align?: LogicalSide | PhysicalSide
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, size, hint, hintId, align: alignProp, ...props }, ref) => {
  const align = toLogicalSide('Label', 'align', alignProp)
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

  if (hint) {
    return (
      <div className="box-border flex flex-col font-sans">
        {label}
        <div
          id={resolvedHintId}
          className={cn(
            alignVariants({ align }),
            'font-semibold	text-xs text-foreground-muted'
          )}
        >
          {hint}
        </div>
      </div>
    )
  }

  return label
})
Label.displayName = LabelPrimitive.Root.displayName

export { Label, LabelProps }
