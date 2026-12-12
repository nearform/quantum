import { cva, type VariantProps } from 'class-variance-authority'
import {
  fieldControlDisabled,
  fieldControlStates,
  fieldTextDisabled,
  fieldTextStates
} from '../../lib/fieldStates.ts'

/**
 * The closed field of a select: `SelectTrigger`'s button and `NativeSelect`'s
 * `<select>`, so the two look and size alike side by side. Kept out of either
 * component's index so it is shared without becoming public API.
 */
const variants = cva(
  [
    'quantum-reset',
    'flex',
    'w-full',
    'items-center',
    'justify-between',
    'rounded-md',
    'px-3',
    'font-sans',
    'text-sm',
    'enabled:cursor-pointer',
    'focus:outline-hidden',
    '[&>span]:line-clamp-1',
    ...fieldControlDisabled,
    ...fieldTextDisabled
  ],
  {
    variants: {
      variant: {
        default: [
          ...fieldControlStates.primary,
          ...fieldTextStates.primary,
          'enabled:data-[placeholder]:text-foreground-muted'
        ],
        error: [...fieldControlStates.error, ...fieldTextStates.error],
        success: [...fieldControlStates.success, ...fieldTextStates.success]
      },
      size: {
        sm: ['h-9'],
        default: ['h-10'],
        lg: ['h-12']
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

export interface TriggerVariantProps {
  variant?: 'default' | 'success' | null
  size?: VariantProps<typeof variants>['size']
  /** Shows the error state. Defaults to whether `aria-invalid` asserts it. */
  invalid?: boolean
}

export const triggerVariants = ({
  variant,
  size,
  invalid
}: TriggerVariantProps = {}) =>
  variants({ size, variant: invalid ? 'error' : (variant ?? 'default') })
