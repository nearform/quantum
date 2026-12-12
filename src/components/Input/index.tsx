'use client'

import React from 'react'
import { resolveRenamedProp } from '../../lib/deprecated.ts'
import { cn } from '../../lib/utils.ts'
import { cva } from 'class-variance-authority'
import { BsX, BsSearch } from 'react-icons/bs'
import {
  fieldTextDisabled,
  fieldTextStates,
  fieldWrapperDisabled,
  fieldWrapperStates
} from '../../lib/fieldStates.ts'
import {
  FieldShell,
  type FieldTextProps,
  fieldAriaInvalid,
  hasFieldText,
  resolveInvalid,
  useFieldIds
} from '../../lib/field.tsx'

/**
 * The design draws the leading icon at 16x16, so the size is set here rather
 * than left to the icon that is passed in. `react-icons` renders at `1em`,
 * which ties every glyph to whatever font size the field inherits -- a search
 * icon and a caller's own icon then come out at different sizes in the same
 * form, and both move when the surrounding text does.
 */
const startSideVariants = cva([
  'flex',
  'shrink-0',
  'items-center',
  'text-inherit',
  '[&>svg]:h-4',
  '[&>svg]:w-4'
])

/**
 * The clear control is a 24x24 target around a 12x12 glyph: the cross is drawn
 * at 12, and 24 is the smallest target WCAG 2.5.8 accepts. The negative margin
 * is half the difference between the two -- the padding the target gains on
 * the right is taken back out of the field's own padding, so the target grows
 * around the cross rather than pushing it inwards, and the cross stays exactly
 * where the design puts it.
 */
const endSideVariants = cva([
  'quantum-reset',
  'flex',
  'h-6',
  'w-6',
  'shrink-0',
  '-me-1.5',
  'items-center',
  'justify-center',
  'self-center text-inherit',
  'rounded-sm',
  'enabled:cursor-pointer',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'focus-visible:outline-current',
  '[&>svg]:h-3',
  '[&>svg]:w-3'
])

const formVariants = cva(
  [
    'box-border',
    'flex',
    'rounded-md',
    'overflow-hidden',
    'px-3',
    'font-sans',
    'leading-normal',
    'items-center',
    'gap-1.5',
    ...fieldWrapperDisabled
  ],
  {
    variants: {
      variant: {
        primary: [...fieldWrapperStates.primary, 'text-foreground-muted'],
        error: [...fieldWrapperStates.error, 'text-feedback-error'],
        success: [...fieldWrapperStates.success, 'text-feedback-success']
      },
      size: {
        sm: ['h-9'],
        default: ['h-10'],
        lg: ['h-12']
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default'
    }
  }
)

const inputVariants = cva(
  [
    'quantum-reset',
    'flex',
    'flex-grow',
    'items-center',
    'outline-hidden',
    'bg-transparent',
    ...fieldTextDisabled
  ],
  {
    variants: {
      variant: fieldTextStates,
      hideNativeClear: {
        true: ['[&::-webkit-search-cancel-button]:appearance-none'],
        false: []
      }
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
)

type InputType =
  | 'color'
  | 'date'
  | 'datetime-local'
  | 'email'
  | 'month'
  | 'number'
  | 'password'
  | 'search'
  | 'tel'
  | 'text'
  | 'time'
  | 'url'
  | 'week'
  | (string & {})

/**
 * `size` is the field's height rather than the HTML attribute of that name,
 * which is omitted. The attribute asks for a width in characters, and the
 * `<input>` here is `flex-grow` inside the field, so it was already being
 * overruled by the layout before it could mean anything.
 */
interface InputProps
  extends
    Omit<React.HTMLProps<HTMLInputElement>, 'size' | 'label'>,
    FieldTextProps {
  variant?: 'primary' | 'success'
  size?: 'sm' | 'default' | 'lg'
  type?: InputType
  formClassName?: string
  startSideClassName?: string
  /** Content before the text. Defaults to a magnifier on `type="search"`; `null` removes it. */
  startSideChild?: React.ReactNode
  /** Content after the text, inside the clear button when there is one. */
  endSideChild?: React.ReactNode
  /** @deprecated Use `startSideClassName`. Removed in 3.0. */
  leftSideClassName?: string
  /** @deprecated Use `startSideChild`. Removed in 3.0. */
  leftSideChild?: React.ReactNode
  /** @deprecated Use `endSideChild`. Removed in 3.0. */
  rightSideChild?: React.ReactNode
  clearLabel?: string
  clearable?: boolean | 'auto'
  onClear?: () => void
}

const convertTypeToStartComponent = (type: InputType | undefined) => {
  const mapping: Partial<Record<InputType, React.ReactNode>> = {
    search: <BsSearch aria-hidden="true" />
  }
  return (type && mapping[type]) ?? null
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type,
      id,
      className,
      formClassName,
      startSideClassName: startSideClassNameProp,
      leftSideClassName,
      variant,
      size,
      startSideChild: startSideChildProp,
      endSideChild: endSideChildProp,
      leftSideChild,
      rightSideChild,
      label,
      hint,
      invalid,
      error,
      clearLabel = 'Clear input',
      clearable = 'auto',
      onClear,
      onChange,
      'aria-describedby': ariaDescribedby,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const {
      controlId: inputId,
      hintId,
      errorId,
      describedBy
    } = useFieldIds(id, { hint, error }, ariaDescribedby)
    const isInvalid = resolveInvalid(invalid, error, ariaInvalid)
    const state = isInvalid ? 'error' : (variant ?? 'primary')

    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      },
      [ref]
    )

    const isControlled = props.value !== undefined
    const [uncontrolledHasValue, setUncontrolledHasValue] = React.useState(
      () => props.defaultValue != null && String(props.defaultValue) !== ''
    )
    const hasValue = isControlled
      ? props.value != null && String(props.value) !== ''
      : uncontrolledHasValue

    const showClearButton =
      onClear !== undefined &&
      clearable !== false &&
      (clearable !== 'auto' || hasValue)

    const syncUncontrolledHasValue = React.useCallback(() => {
      setUncontrolledHasValue((inputRef.current?.value ?? '') !== '')
    }, [])

    React.useEffect(() => {
      if (!isControlled) syncUncontrolledHasValue()
    })

    React.useEffect(() => {
      const form = inputRef.current?.form
      if (isControlled || !form) return
      let timeout: ReturnType<typeof setTimeout> | undefined
      const handleReset = () => {
        timeout = setTimeout(syncUncontrolledHasValue)
      }
      form.addEventListener('reset', handleReset)
      return () => {
        form.removeEventListener('reset', handleReset)
        clearTimeout(timeout)
      }
    }, [isControlled, syncUncontrolledHasValue])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setUncontrolledHasValue(event.currentTarget.value !== '')
      onChange?.(event)
    }

    const handleClear = () => {
      onClear?.()
      if (clearable === 'auto') {
        syncUncontrolledHasValue()
        inputRef.current?.focus()
      }
    }

    const startSideChild = resolveRenamedProp(
      'Input',
      { current: 'startSideChild', deprecated: 'leftSideChild' },
      startSideChildProp,
      leftSideChild
    )
    const endSideChild = resolveRenamedProp(
      'Input',
      { current: 'endSideChild', deprecated: 'rightSideChild' },
      endSideChildProp,
      rightSideChild
    )
    const startSideClassName = resolveRenamedProp(
      'Input',
      { current: 'startSideClassName', deprecated: 'leftSideClassName' },
      startSideClassNameProp,
      leftSideClassName
    )

    const startSideComponent =
      startSideChild === undefined
        ? convertTypeToStartComponent(type)
        : startSideChild
    const endSideComponent = endSideChild ?? (
      <BsX strokeWidth={0.6} aria-hidden="true" />
    )

    const field = (
      <div
        className={cn(formVariants({ variant: state, size }), formClassName)}
      >
        {startSideComponent && (
          <div className={cn(startSideVariants(), startSideClassName)}>
            {startSideComponent}
          </div>
        )}
        <input
          id={inputId}
          type={type}
          className={cn(
            inputVariants({
              variant: state,
              hideNativeClear:
                onClear !== undefined && clearable !== false && !props.readOnly
            }),
            className
          )}
          ref={setRefs}
          aria-describedby={describedBy}
          aria-invalid={fieldAriaInvalid(isInvalid, ariaInvalid, invalid)}
          onChange={handleChange}
          {...props}
        />
        {/*
         * The clear button empties the field, so it follows the field's own
         * editability rather than offering a way round it.
         *
         * A disabled field gets a disabled button: it keeps the field's
         * drawing, and it leaves the tab order and stops calling `onClear`
         * along with the input. A read-only field gets no button at all --
         * disabling it there would also trip `[&:has(:disabled)]` on the field
         * and give a read-only field the disabled look.
         * An `endSideChild` is still shown there, just not as a button.
         */}
        {props.readOnly || !showClearButton ? (
          endSideChild && (
            <div className={endSideVariants()}>{endSideChild}</div>
          )
        ) : (
          <button
            type="button"
            onClick={handleClear}
            aria-label={clearLabel}
            disabled={props.disabled}
            className={endSideVariants()}
          >
            {endSideComponent}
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

Input.displayName = 'Input'

export { Input, InputProps, formVariants }
