import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { BsTrash } from 'react-icons/bs'
import { Checkbox } from '../Checkbox/index.tsx'
import { IconButton } from '../IconButton/index.tsx'
import { Switch } from '../Switch/index.tsx'
import { cn } from '../../lib/utils.ts'
import { wrapText } from '../../lib/textOverflow.tsx'

const selectedClasses = [
  'border-brandGreen-100',
  'outline-1',
  '-outline-offset-2',
  'outline-brandGreen-100',
  'dark:border-brandGreen-100'
]

const checkedClasses = [
  'has-[[data-state=checked]]:border-brandGreen-100',
  'has-[[data-state=checked]]:outline-1',
  'has-[[data-state=checked]]:-outline-offset-2',
  'has-[[data-state=checked]]:outline-brandGreen-100',
  'dark:has-[[data-state=checked]]:border-brandGreen-100'
]

const cardVariants = cva(
  ['rounded-lg', 'border', 'text-foreground', 'dark:text-foreground-dark'],
  {
    variants: {
      variant: {
        outline: [
          'bg-background-surface',
          'border-border',
          'dark:bg-background-surface-dark',
          'dark:border-grey-700'
        ],
        filled: [
          'bg-blue-50',
          'border-transparent',
          'dark:bg-brandMidnight-100'
        ]
      },
      interactive: {
        true: [
          'cursor-pointer',
          'transition-colors',
          'hover:border-border-hover',
          'dark:hover:border-grey-400',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen',
          'dark:focus-visible:shadow-brandGreen10'
        ],
        false: ''
      },
      selected: {
        true: selectedClasses,
        false: ''
      }
    },
    compoundVariants: [
      {
        interactive: true,
        selected: true,
        class: [
          'hover:border-brandGreen-100',
          'dark:hover:border-brandGreen-100'
        ]
      }
    ],
    defaultVariants: {
      variant: 'outline',
      interactive: false,
      selected: false
    }
  }
)

interface CardProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  asChild?: boolean
}

const Card = React.forwardRef<HTMLElement, CardProps>(
  (
    {
      className,
      variant,
      interactive,
      selected,
      asChild = false,
      children,
      ...props
    },
    ref
  ) => {
    const classes = cn(
      cardVariants({ variant, interactive, selected }),
      'block min-w-0 p-4',
      className
    )

    if (asChild && React.isValidElement<{ className?: string }>(children)) {
      return (
        <Slot data-quantum="" ref={ref} {...props}>
          {React.cloneElement(children, {
            className: cn(classes, children.props.className)
          })}
        </Slot>
      )
    }

    return (
      <div
        data-quantum=""
        ref={ref as React.Ref<HTMLDivElement>}
        className={classes}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Card.displayName = 'Card'

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  asChild?: boolean
}

const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const classes = cn(
      'text-lg font-medium leading-normal',
      wrapText,
      className
    )

    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement<{
        className?: string
      }>

      return (
        <Slot data-quantum="" ref={ref} {...props}>
          {React.cloneElement(child, {
            className: cn(classes, child.props.className)
          })}
        </Slot>
      )
    }

    return (
      <h3 data-quantum="" ref={ref} className={classes} {...props}>
        {children}
      </h3>
    )
  }
)
CardTitle.displayName = 'CardTitle'

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    data-quantum=""
    ref={ref}
    className={cn(
      'text-xs text-foreground-muted dark:text-foreground-muted-dark',
      wrapText,
      className
    )}
    {...props}
  />
))
CardDescription.displayName = 'CardDescription'

type CheckboxRootProps = React.ComponentPropsWithoutRef<typeof Checkbox>

interface SelectableCardProps extends Omit<
  CheckboxRootProps,
  'title' | 'children' | 'asChild'
> {
  title: React.ReactNode
  description?: React.ReactNode
}

const SelectableCard = React.forwardRef<
  React.ElementRef<typeof Checkbox>,
  SelectableCardProps
>(({ className, title, description, id, disabled, ...props }, ref) => {
  const generatedId = React.useId()
  const checkboxId = id ?? generatedId
  const titleId = `${checkboxId}-title`
  const descriptionId = `${checkboxId}-description`

  return (
    <label
      data-quantum=""
      htmlFor={checkboxId}
      className={cn(
        cardVariants({ interactive: !disabled }),
        'flex items-start gap-2 px-4 py-3',
        checkedClasses,
        'has-[:focus-visible]:shadow-brandGreen',
        'dark:has-[:focus-visible]:shadow-brandGreen10',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      <Checkbox
        ref={ref}
        id={checkboxId}
        disabled={disabled}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        {...props}
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          id={titleId}
          className={cn('text-sm font-medium leading-normal', wrapText)}
        >
          {title}
        </span>
        {description && (
          <span
            id={descriptionId}
            className={cn(
              'text-xs text-foreground-muted dark:text-foreground-muted-dark',
              wrapText
            )}
          >
            {description}
          </span>
        )}
      </span>
    </label>
  )
})
SelectableCard.displayName = 'SelectableCard'

type SwitchRootProps = React.ComponentPropsWithoutRef<typeof Switch>

interface SwitchCardProps extends Omit<
  SwitchRootProps,
  'children' | 'asChild'
> {
  label: React.ReactNode
  onRemove?: () => void
  removeLabel?: string
}

const SwitchCard = React.forwardRef<
  React.ElementRef<typeof Switch>,
  SwitchCardProps
>(
  (
    { className, label, onRemove, removeLabel, id, disabled, ...props },
    ref
  ) => {
    const generatedId = React.useId()
    const switchId = id ?? generatedId

    return (
      <div
        data-quantum=""
        className={cn(
          cardVariants(),
          'flex items-center gap-2 px-2 py-1',
          checkedClasses,
          disabled && 'opacity-50',
          className
        )}
      >
        <Switch ref={ref} id={switchId} disabled={disabled} {...props} />
        <label
          htmlFor={switchId}
          className={cn(
            'flex-1 text-xs font-medium',
            wrapText,
            disabled ? 'cursor-not-allowed' : 'cursor-pointer'
          )}
        >
          {label}
        </label>
        {onRemove && (
          <IconButton
            variant="tertiary"
            size="xs"
            label={
              removeLabel ??
              (typeof label === 'string' ? `Remove ${label}` : 'Remove')
            }
            icon={<BsTrash />}
            disabled={disabled}
            onClick={onRemove}
            className="h-7 w-7"
          />
        )}
      </div>
    )
  }
)
SwitchCard.displayName = 'SwitchCard'

export {
  Card,
  CardTitle,
  CardDescription,
  SelectableCard,
  SwitchCard,
  cardVariants,
  type CardProps,
  type CardTitleProps,
  type SelectableCardProps,
  type SwitchCardProps
}
