import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { assertsInvalid, cn } from '../../lib/utils.ts'
import { BsCheck, BsDash } from 'react-icons/bs'
import { cva } from 'class-variance-authority'

/**
 * The border colour is a variant rather than a set of `aria-[invalid=true]:`
 * rules layered over the default one, because layering them would leave the
 * outcome to the cascade: `data-[state=checked]:border-border` and an
 * `aria-[invalid=true]:` rule have the same specificity, so which one a ticked
 * invalid box actually draws would come down to the order Tailwind happens to
 * emit the two variants in. A variant emits one of the two sets and not the
 * other, so there is nothing to resolve.
 */
const checkboxVariants = cva(
  [
    [
      'quantum-reset',
      'peer',
      'h-5 w-5',
      'p-0.5',
      'shrink-0',
      'inline-flex items-center justify-center gap-0',
      'align-middle',
      'rounded-sm',
      'border',
      'bg-background-alt',
      // The same dimming `Radio` has always had. Without it a disabled box was
      // indistinguishable from a live one -- only its label dimmed, which
      // reads as the label being disabled rather than the control.
      'cursor-pointer',
      'disabled:opacity-50',
      'disabled:cursor-not-allowed',
      'focus-visible:focus-ring'
    ],
    [
      'data-[state=checked]:bg-border',
      'data-[state=checked]:text-white',
      'data-[state=indeterminate]:bg-border',
      'data-[state=indeterminate]:text-white'
    ]
  ],
  {
    variants: {
      /**
       * Driven by the box's own `aria-invalid` rather than by a prop of its
       * own, so the box that announces itself as invalid is the box that looks
       * it and the two cannot drift apart.
       */
      invalid: {
        true: ['border-feedback-error-border'],
        false: [
          'border-border',
          'data-[state=checked]:border-border',
          'dark:data-[state=unchecked]:border-border',
          'dark:[tr[data-state=selected]_&]:border-grey-400'
        ]
      }
    },
    defaultVariants: {
      invalid: false
    }
  }
)

type CheckboxProps = React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
>

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      checkboxVariants({ invalid: assertsInvalid(props['aria-invalid']) }),
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn(
        'group/checkbox flex items-center justify-center text-inherit'
      )}
    >
      <BsCheck className="hidden group-data-[state=checked]/checkbox:block text-inherit stroke-current stroke-1 fill-current" />
      <BsDash className="hidden group-data-[state=indeterminate]/checkbox:block text-inherit stroke-current stroke-1 fill-current" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox, type CheckboxProps }
