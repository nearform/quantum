import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils.ts'

const buttonGroupVariants = cva(
  [
    'box-border',
    'inline-flex',
    'items-start',
    'font-sans',
    'p-0',
    'rounded-md',
    '[&>*]:flex',
    '[&>*]:items-center',
    '[&>*]:justify-center',
    '[&>*]:gap-[10px]',
    '[&>*]:px-3',
    '[&>*]:outline-hidden',
    '[&>*:focus-visible]:focus-ring',
    '[&>*:focus]:z-10'
  ],
  {
    variants: {
      variant: {
        primary: [
          '[&>*]:bg-button-primary',
          '[&>*]:text-white',
          '[&>*:hover]:bg-button-primary-hover',
          '[&>*:focus]:bg-button-primary-focus',
          '[&>*:disabled]:bg-button-primary-disabled',
          '[&>*:disabled]:text-foreground-subtle',
          'dark:[&>*]:bg-button-primary',
          'dark:[&>*]:text-foreground-inverse',
          'dark:[&>*:hover]:bg-button-primary-hover',
          'dark:[&>*:focus]:bg-button-primary',
          'dark:[&>*:disabled]:bg-button-primary-disabled',
          'dark:[&>*:disabled]:text-foreground-subtle'
        ],
        secondary: [
          '[&>*]:bg-white',
          '[&>*]:text-grey-900',
          '[&>*:hover]:bg-button-secondary-hover',
          '[&>*:disabled]:bg-button-secondary-disabled',
          '[&>*:disabled]:border-button-secondary-border-disabled',
          '[&>*:disabled]:text-foreground-subtle',
          'dark:[&>*]:bg-button-secondary',
          'dark:[&>*]:text-foreground',
          'dark:[&>*:hover]:bg-button-secondary-hover',
          'dark:[&>*:disabled]:bg-button-secondary-disabled',
          'dark:[&>*:disabled]:border-button-secondary-disabled',
          'dark:[&>*:disabled]:text-foreground-subtle'
        ]
      },
      orientation: {
        horizontal: [
          'inline-flex',
          '[&>*:first-child]:rounded-l-md',
          '[&>*:last-child]:rounded-r-md',
          '[&>*:not(:first-child)]:rounded-l-none',
          '[&>*:not(:last-child)]:rounded-r-none'
        ],
        vertical: [
          'flex-col',
          '[&>*]:self-stretch',
          '[&>*:first-child]:rounded-t-md',
          '[&>*:last-child]:rounded-b-md',
          '[&>*:not(:first-child)]:rounded-t-none',
          '[&>*:not(:last-child)]:rounded-b-none'
        ]
      },
      size: {
        md: ['[&>*]:py-2.5'],
        sm: ['[&>*]:py-2']
      }
    },
    defaultVariants: {
      orientation: 'horizontal',
      variant: 'primary',
      size: 'md'
    }
  }
)

interface ButtonGroupProps
  extends
    React.ComponentPropsWithoutRef<'div'>,
    VariantProps<typeof buttonGroupVariants> {}

const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  (
    { className, orientation, variant, size, role = 'group', ...props },
    ref
  ) => {
    return (
      <div
        role={role}
        className={cn(
          buttonGroupVariants({ orientation, variant, size }),
          className
        )}
        {...props}
        ref={ref}
      ></div>
    )
  }
)
ButtonGroup.displayName = 'ButtonGroup'
export { ButtonGroup, type ButtonGroupProps }
