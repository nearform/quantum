'use client'

import React, { useState } from 'react'
import { cva } from 'class-variance-authority'

import { cn } from '../../lib/utils.ts'
import { fieldTextDisabled, fieldTextStates } from '../../lib/fieldStates.ts'
import {
  FieldShell,
  type FieldTextProps,
  fieldAriaInvalid,
  hasFieldText,
  resolveInvalid,
  useFieldIds
} from '../../lib/field.tsx'
import { BsEye, BsEyeSlash } from 'react-icons/bs'

import { formVariants } from '../Input/index.tsx'

/**
 * A 24x24 target around the 16x16 eye, for the same reason `Input`'s clear
 * control has one: 24 is the smallest target WCAG 2.5.8 accepts. The negative
 * margin is half the difference between the two, so the target grows around
 * the eye rather than pushing it in from the edge of the field.
 */
const toggleMaskVariants = cva([
  'quantum-reset',
  'flex',
  'h-6',
  'w-6',
  'shrink-0',
  '-me-1',
  'items-center',
  'justify-center',
  'self-center text-inherit',
  'rounded-sm',
  'enabled:cursor-pointer',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-current',
  '[&>svg]:h-4',
  '[&>svg]:w-4'
])

const passwordVariants = cva(
  [
    'quantum-reset',
    'flex',
    'flex-grow',
    'items-center',
    'outline-hidden',
    'bg-transparent',
    '[&::-ms-reveal]:hidden',
    ...fieldTextDisabled
  ],
  {
    variants: {
      variant: fieldTextStates
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
)

/**
 * `size` is the field's height, and is passed through to the same variants
 * `Input` uses so the two line up in a form. As there, it displaces the HTML
 * attribute of that name, which the `flex-grow` input was overruling anyway.
 */
interface PasswordProps
  extends
    Omit<React.HTMLProps<HTMLInputElement>, 'size' | 'type' | 'label'>,
    FieldTextProps {
  formClassName?: string
  variant?: 'primary' | 'success'
  size?: 'sm' | 'default' | 'lg'
  toggleMask?: boolean
  showLabel?: string
  hideLabel?: string
}

const Password = React.forwardRef<HTMLInputElement, PasswordProps>(
  (
    {
      id,
      className,
      formClassName,
      variant = 'primary',
      size,
      toggleMask = true,
      label,
      hint,
      invalid,
      error,
      showLabel = 'Show password',
      hideLabel = 'Hide password',
      'aria-describedby': ariaDescribedby,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const [isMaskOn, setIsMaskOn] = useState(true)
    const [wasDisabled, setWasDisabled] = useState(props.disabled)
    if (props.disabled !== wasDisabled) {
      setWasDisabled(props.disabled)
      if (props.disabled) setIsMaskOn(true)
    }

    const {
      controlId: inputId,
      hintId,
      errorId,
      describedBy
    } = useFieldIds(id, { hint, error }, ariaDescribedby)
    const isInvalid = resolveInvalid(invalid, error, ariaInvalid)
    const state = isInvalid ? 'error' : variant

    const onToggleMask = () => setIsMaskOn(isMaskOn => !isMaskOn)

    const field = (
      <div
        className={cn(formVariants({ variant: state, size }), formClassName)}
      >
        <input
          id={inputId}
          className={cn(passwordVariants({ variant: state }), className)}
          ref={ref}
          aria-describedby={describedBy}
          aria-invalid={fieldAriaInvalid(isInvalid, ariaInvalid, invalid)}
          {...props}
          type={isMaskOn ? 'password' : 'text'}
        />
        {toggleMask && (
          <button
            type="button"
            onClick={onToggleMask}
            disabled={props.disabled}
            aria-label={isMaskOn ? showLabel : hideLabel}
            aria-pressed={!isMaskOn}
            aria-controls={inputId}
            className={toggleMaskVariants()}
          >
            {isMaskOn ? (
              <BsEye aria-hidden="true" />
            ) : (
              <BsEyeSlash aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    )

    if (!hasFieldText({ label, hint, error })) {
      return field
    }

    return (
      <FieldShell
        controlId={inputId}
        hintId={hintId}
        errorId={errorId}
        label={label}
        hint={hint}
        error={error}
        disabled={props.disabled}
      >
        {field}
      </FieldShell>
    )
  }
)

Password.displayName = 'Password'

export { Password, PasswordProps }
