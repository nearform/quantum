import React from 'react'
import { cn } from '../../lib/utils.ts'
import { Label } from '../Label/index.tsx'
import { cva } from 'class-variance-authority'

const textareaVariants = cva(
  [
    'flex',
    'flex-grow',
    'outline-hidden',
    'resize-none',
    'border',
    'border-2',
    'rounded-md',
    'field-sizing-content',
    'p-3',
    'gap-1.5',
    '[&:has(:disabled)]:border-none'
  ],
  {
    variants: {
      variant: {
        primary: [
          'border-border',
          'dark:border-border-dark',
          'bg-background-alt',
          'dark:bg-background-alt-dark',
          'hover:border-border-hover',
          'dark:hover:border-border-hover-dark',
          'hover:focus-within:shadow-brandGreen',
          'dark:hover:focus-within:border-border-focus-dark',
          'focus-within:shadow-brandGreen',
          'text-foreground',
          'dark:text-foreground-dark',
          'dark:focus-within:shadow-brandGreen10'
        ],
        error: [
          'border-feedback-error',
          'text-feedback-error',
          'bg-red-50',
          'hover:border-red-700',
          'focus-within:shadow-brandGreen',
          'dark:focus-within:shadow-brandGreen10',
          'dark:border-feedback-error-dark',
          'dark:text-feedback-error-dark',
          'dark:bg-background-alt-dark'
        ],
        success: [
          'border-feedback-success',
          'text-green-700',
          'bg-green-50',
          'hover:border-green-700',
          'focus-within:shadow-brandGreen',
          'dark:focus-within:shadow-brandGreen10',
          'dark:border-feedback-success-dark',
          'dark:text-feedback-success-dark',
          'dark:bg-background-alt-dark'
        ],
        disabled: [
          'bg-background-subtle',
          'dark:bg-background-subtle-dark',
          'cursor-not-allowed',
          'text-foreground-muted',
          'dark:text-foreground-muted-dark'
        ]
      }
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
)

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant: 'primary' | 'error' | 'success' | 'disabled'
  labelText?: string
  helpText?: string
  id?: string
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant,
      labelText,
      helpText,
      id,
      'aria-describedby': ariaDescribedby,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const textareaId = id ?? generatedId
    const helpTextId = `${textareaId}-helptext`
    const describedBy =
      [ariaDescribedby, helpText ? helpTextId : undefined]
        .filter(Boolean)
        .join(' ') || undefined

    return (
      <div className="flex flex-col gap-3">
        {labelText && (
          <Label
            id={`${textareaId}-label`}
            htmlFor={textareaId}
            className="text-foreground dark:text-foreground-dark"
          >
            {labelText}
          </Label>
        )}
        <textarea
          id={textareaId}
          className={cn(textareaVariants({ variant }), className)}
          ref={ref}
          aria-describedby={describedBy}
          {...props}
        />
        {helpText && (
          <span
            id={helpTextId}
            className="text-sm text-foreground-muted dark:text-foreground-muted-dark"
          >
            {helpText}
          </span>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea, TextareaProps, textareaVariants }
