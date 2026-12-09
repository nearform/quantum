import React from 'react'
import { cn } from '../../lib/utils.ts'
import { Label } from '../Label/index.tsx'
import { cva } from 'class-variance-authority'
import {
  fieldControlDisabled,
  fieldControlStates,
  fieldDisabledControl,
  fieldTextDisabled,
  fieldTextStates
} from '../../lib/fieldStates.ts'

const textareaVariants = cva(
  [
    'quantum-reset',
    'flex',
    'flex-grow',
    'outline-hidden',
    'resize-none',
    'rounded-md',
    'field-sizing-content',
    'p-3',
    'gap-1.5',
    ...fieldControlDisabled,
    ...fieldTextDisabled
  ],
  {
    variants: {
      variant: {
        primary: [...fieldControlStates.primary, ...fieldTextStates.primary],
        error: [...fieldControlStates.error, ...fieldTextStates.error],
        success: [...fieldControlStates.success, ...fieldTextStates.success],
        disabled: fieldDisabledControl
      }
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
)

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'primary' | 'error' | 'success' | 'disabled'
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
      <div className="box-border flex flex-col gap-3 font-sans leading-normal">
        {labelText && (
          <Label
            id={`${textareaId}-label`}
            htmlFor={textareaId}
            className={cn(
              (props.disabled ?? variant === 'disabled')
                ? 'text-disabled-foreground'
                : 'text-foreground'
            )}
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
          disabled={props.disabled ?? variant === 'disabled'}
        />
        {helpText && (
          <span id={helpTextId} className="text-sm text-foreground-muted">
            {helpText}
          </span>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea, TextareaProps, textareaVariants }
