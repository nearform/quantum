import * as React from 'react'
import { cva } from 'class-variance-authority'

import { BsChevronDown } from 'react-icons/bs'
import { assertsInvalid, cn } from '../../lib/utils.ts'
import { fieldAriaInvalid } from '../../lib/field.tsx'
import {
  triggerVariants,
  type TriggerVariantProps
} from '../Select/triggerVariants.ts'

/**
 * The chevron sits beside the `<select>` rather than inside it, so it cannot
 * inherit the field's text colour and is given the same one per variant.
 */
const chevronVariants = cva(
  [
    'pointer-events-none',
    'absolute',
    'inset-e-3',
    'top-1/2',
    '-translate-y-1/2',
    'h-2',
    'w-2',
    'peer-disabled:text-disabled-foreground'
  ],
  {
    variants: {
      variant: {
        default: ['text-foreground'],
        error: ['text-feedback-error-strong'],
        success: ['text-feedback-success-strong']
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)

/**
 * `size` is the field's height, as on `SelectTrigger`, rather than the HTML
 * attribute of that name, which asks for a list box of that many rows.
 */
interface NativeSelectProps
  extends
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'>,
    TriggerVariantProps {
  /** Classes for the wrapper that positions the chevron, e.g. a width. */
  wrapperClassName?: string
}

/**
 * The browser's own `<select>`, drawn like `SelectTrigger` so the two can sit
 * in one form. Use it where the platform's picker is the better choice -- on
 * touch devices, in long forms, or where a test or a screen reader needs a
 * real `<select>` -- and `Select` where the options need styling. The open
 * list is the browser's and cannot be styled; in dark mode it follows the
 * page through `color-scheme`.
 *
 * It has no placeholder: start with an empty, disabled option instead.
 */
const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    { variant, size, invalid, className, wrapperClassName, multiple, ...props },
    ref
  ) => {
    const isInvalid = invalid ?? assertsInvalid(props['aria-invalid'])
    const state = isInvalid ? 'error' : (variant ?? 'default')
    return (
      <span
        className={cn(
          'relative box-border flex w-full font-sans',
          wrapperClassName
        )}
      >
        <select
          ref={ref}
          multiple={multiple}
          className={cn(
            triggerVariants({ variant, size, invalid: isInvalid }),
            'peer',
            'cursor-pointer',
            // A list box shows its options, so it takes their height and has
            // no chevron to make room for
            multiple ? 'h-auto' : 'appearance-none pe-8',
            className
          )}
          {...props}
          aria-invalid={fieldAriaInvalid(
            isInvalid,
            props['aria-invalid'],
            invalid
          )}
        />
        {!multiple && (
          <BsChevronDown
            aria-hidden="true"
            data-native-select-chevron=""
            className={chevronVariants({ variant: state })}
          />
        )}
      </span>
    )
  }
)
NativeSelect.displayName = 'NativeSelect'

export { NativeSelect, type NativeSelectProps }
