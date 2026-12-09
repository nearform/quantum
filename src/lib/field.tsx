import React from 'react'
import { Label } from '../components/Label/index.tsx'
import { assertsInvalid, cn, type AriaInvalid } from './utils.ts'

export interface FieldTextProps {
  /** Visible label, wired to the control with `htmlFor`. */
  label?: string
  /** Help text under the field. Replaced by `error` while that is set. */
  hint?: React.ReactNode
  /**
   * Shows the error state and sets `aria-invalid`. Defaults to whether `error`
   * is set or `aria-invalid` asserts it, so a `FormGroup` with an error styles
   * the control too. `invalid={false}` shows an `error` without the flag.
   */
  invalid?: boolean
  /** Validation message under the field, announced when it appears. */
  error?: React.ReactNode
}

export const resolveInvalid = (
  invalid: boolean | undefined,
  error: React.ReactNode,
  ariaInvalid: AriaInvalid
) => invalid ?? (Boolean(error) || assertsInvalid(ariaInvalid))

export const fieldAriaInvalid = (
  isInvalid: boolean,
  ariaInvalid: AriaInvalid,
  invalid?: boolean
) => {
  if (invalid === false && !isInvalid) return undefined
  return assertsInvalid(ariaInvalid) ? ariaInvalid : isInvalid || undefined
}

export const useFieldIds = (
  id: string | undefined,
  { hint, error }: Pick<FieldTextProps, 'hint' | 'error'>,
  ...describedBy: (string | undefined)[]
) => {
  const generatedId = React.useId()
  const controlId = id ?? generatedId
  const hintId = `${controlId}-field-hint`
  const errorId = `${controlId}-field-error`
  const messageId = error ? errorId : hint ? hintId : undefined
  const tokens = [...describedBy, messageId].flatMap(
    ids => ids?.split(/\s+/).filter(Boolean) ?? []
  )
  return {
    controlId,
    hintId,
    errorId,
    describedBy: [...new Set(tokens)].join(' ') || undefined
  }
}

interface FieldShellProps extends FieldTextProps {
  controlId: string
  hintId: string
  errorId: string
  labelId?: string
  disabled?: boolean
  className?: string
  children: React.ReactNode
}

export const FieldShell = ({
  controlId,
  hintId,
  errorId,
  labelId,
  label,
  hint,
  error,
  disabled,
  className,
  children
}: FieldShellProps) => (
  <div className={cn('box-border flex flex-col gap-3 font-sans', className)}>
    {label && (
      <Label
        id={labelId}
        htmlFor={controlId}
        className={disabled ? 'text-disabled-foreground' : 'text-foreground'}
      >
        {label}
      </Label>
    )}
    {children}
    {error ? (
      <span
        id={errorId}
        role="alert"
        className="text-sm font-medium text-feedback-error"
      >
        {error}
      </span>
    ) : (
      hint && (
        <span id={hintId} className="text-sm text-foreground-muted">
          {hint}
        </span>
      )
    )}
  </div>
)

export const hasFieldText = ({ label, hint, error }: FieldTextProps) =>
  Boolean(label || hint || error)
