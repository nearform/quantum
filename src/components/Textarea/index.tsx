import React from 'react'
import { cn } from '../../lib/utils.ts'
import { cva } from 'class-variance-authority'
import {
  fieldControlDisabled,
  fieldControlStates,
  fieldDisabledControl,
  fieldTextDisabled,
  fieldTextStates
} from '../../lib/fieldStates.ts'
import {
  FieldShell,
  type FieldTextProps,
  fieldAriaInvalid,
  resolveInvalid,
  useFieldIds
} from '../../lib/field.tsx'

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

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldTextProps {
  variant?: 'primary' | 'success' | 'disabled'
  id?: string
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant,
      label,
      hint,
      invalid,
      error,
      id,
      'aria-describedby': ariaDescribedby,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const {
      controlId: textareaId,
      hintId,
      errorId,
      describedBy
    } = useFieldIds(id, { hint, error }, ariaDescribedby)
    const isInvalid = resolveInvalid(invalid, error, ariaInvalid)
    const disabled = props.disabled ?? variant === 'disabled'
    const state =
      variant === 'disabled' ? 'disabled' : isInvalid ? 'error' : variant

    return (
      <FieldShell
        controlId={textareaId}
        labelId={`${textareaId}-label`}
        hintId={hintId}
        errorId={errorId}
        label={label}
        hint={hint}
        error={error}
        disabled={disabled}
        className="leading-normal"
      >
        <textarea
          id={textareaId}
          className={cn(textareaVariants({ variant: state }), className)}
          ref={ref}
          aria-describedby={describedBy}
          aria-invalid={fieldAriaInvalid(isInvalid, ariaInvalid, invalid)}
          {...props}
          disabled={disabled}
        />
      </FieldShell>
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea, TextareaProps, textareaVariants }
