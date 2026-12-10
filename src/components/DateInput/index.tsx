'use client'

import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cva } from 'class-variance-authority'
import { format as formatDate, isValid, parse, startOfDay } from 'date-fns'
import type { Locale } from 'date-fns'
import { enGB } from 'date-fns/locale/en-GB'
import type { Matcher } from 'react-day-picker'

import { usePortalTheme } from '../../lib/portalTheme.tsx'
import { cn } from '../../lib/utils.ts'
import { overlayCollisionPadding } from '../../lib/overlay.ts'
import { fieldTextDisabled, fieldTextStates } from '../../lib/fieldStates.ts'
import {
  FieldShell,
  type FieldTextProps,
  fieldAriaInvalid,
  hasFieldText,
  resolveInvalid,
  useFieldIds
} from '../../lib/field.tsx'
import { BsCalendar3 } from 'react-icons/bs'

import { Calendar, type CalendarProps } from '../Calendar/index.tsx'
import { formVariants } from '../Input/index.tsx'

const calendarTriggerVariants = cva([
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
  'disabled:cursor-not-allowed',
  '[&>svg]:h-4',
  '[&>svg]:w-4'
])

const dateInputVariants = cva(
  [
    'quantum-reset',
    'flex',
    'flex-grow',
    'min-w-0',
    'items-center',
    'outline-hidden',
    'bg-transparent',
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

const ISO_FORMAT = 'yyyy-MM-dd'

const withinBounds = (date: Date, min?: Date, max?: Date) => {
  const day = startOfDay(date)
  return !(min && day < startOfDay(min)) && !(max && day > startOfDay(max))
}

type DateInputInvalidReason = 'format' | 'range'

interface ReadDate {
  date: Date | null
  reason: DateInputInvalidReason | null
}

const readDate = (
  text: string,
  pattern: string,
  locale: Locale,
  min?: Date,
  max?: Date
): ReadDate => {
  const trimmed = text.trim()
  if (!trimmed) {
    return { date: null, reason: null }
  }
  const date = parse(trimmed, pattern, new Date(), { locale })
  if (!isValid(date)) {
    return { date: null, reason: 'format' }
  }
  if (
    date.getFullYear() < 1000 &&
    formatDate(date, pattern, { locale }) !== trimmed
  ) {
    return { date: null, reason: 'format' }
  }
  return withinBounds(date, min, max)
    ? { date, reason: null }
    : { date: null, reason: 'range' }
}

const describeRange = (
  pattern: string,
  locale: Locale,
  min?: Date,
  max?: Date
) => {
  const write = (date: Date) => formatDate(date, pattern, { locale })
  if (min && max) {
    return `Enter a date from ${write(min)} to ${write(max)}`
  }
  if (min) {
    return `Enter a date on or after ${write(min)}`
  }
  if (max) {
    return `Enter a date on or before ${write(max)}`
  }
  return ''
}

const validOrNull = (date: Date | null | undefined) =>
  date && isValid(date) ? date : null

const dayOf = (date: Date | null) => (date ? startOfDay(date).getTime() : null)

const sameDay = (a: Date | null, b: Date | null) =>
  a === b || (!!a && !!b && a.toDateString() === b.toDateString())

interface DateInputValueDetails {
  text: string
  invalid: boolean
  reason: DateInputInvalidReason | null
}

type DateInputCalendarProps = Pick<
  CalendarProps,
  'weekStartsOn' | 'showWeekNumber' | 'fixedWeeks' | 'numberOfMonths'
>

interface DateInputProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<'input'>,
      'size' | 'type' | 'value' | 'defaultValue' | 'min' | 'max'
    >,
    FieldTextProps {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (date: Date | null, details: DateInputValueDetails) => void
  format?: string
  formatHint?: string
  locale?: Locale
  calendarProps?: DateInputCalendarProps
  min?: Date
  max?: Date
  variant?: 'primary' | 'success'
  size?: 'sm' | 'default' | 'lg'
  formClassName?: string
  calendarLabel?: string
  invalidMessage?: string
  rangeMessage?: string
}

const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  (
    {
      id,
      name,
      className,
      formClassName,
      variant = 'primary',
      size,
      value,
      defaultValue = null,
      onValueChange,
      format = 'dd/MM/yyyy',
      formatHint,
      locale = enGB,
      calendarProps,
      min,
      max,
      label,
      hint,
      invalid: invalidProp,
      error,
      calendarLabel = 'Choose date',
      invalidMessage = 'Enter a valid date',
      rangeMessage,
      disabled,
      readOnly,
      form,
      placeholder,
      onChange,
      onBlur,
      'aria-describedby': ariaDescribedby,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = React.useState(defaultValue)
    const selected = validOrNull(isControlled ? value : internalValue)
    const selectedDay = dayOf(selected)

    const write = (date: Date) => formatDate(date, format, { locale })

    const [text, setText] = React.useState(() =>
      selected ? write(selected) : ''
    )
    const [open, setOpen] = React.useState(false)
    const [showInvalid, setShowInvalid] = React.useState(false)

    const minTime = validOrNull(min)?.getTime()
    const maxTime = validOrNull(max)?.getTime()
    const lower = minTime === undefined ? undefined : new Date(minTime)
    const upper = maxTime === undefined ? undefined : new Date(maxTime)

    const shown = readDate(text, format, locale, lower, upper)
    const { reason } = shown
    const invalid = reason !== null
    const shownDay = dayOf(shown.date)
    const declined = shownDay !== null && shownDay !== selectedDay

    const report = (
      date: Date | null,
      nextText: string,
      nextReason: DateInputInvalidReason | null
    ) => {
      if (!isControlled) {
        setInternalValue(date)
      }
      onValueChange?.(date, {
        text: nextText,
        invalid: nextReason !== null,
        reason: nextReason
      })
    }

    const commit = (
      date: Date | null,
      nextText: string,
      nextReason: DateInputInvalidReason | null
    ) => {
      if (dayOf(date) === shownDay && nextReason === reason) {
        return
      }
      report(date, nextText, nextReason)
    }

    React.useEffect(() => {
      setText(current => {
        const parsed = readDate(current, format, locale, lower, upper).date
        if (selected) {
          return sameDay(parsed, selected) ? current : write(selected)
        }
        return parsed ? '' : current
      })
      // oxlint-disable-next-line react/exhaustive-deps -- keyed on day and bound timestamps, not Date identity
    }, [selectedDay, format, locale, minTime, maxTime])

    const selectedText = selected ? write(selected) : null

    React.useEffect(() => {
      if (
        selected &&
        selectedText !== null &&
        !withinBounds(selected, lower, upper)
      ) {
        report(null, selectedText, 'range')
        setShowInvalid(true)
      }
      // oxlint-disable-next-line react/exhaustive-deps -- keyed on day, written text and bound timestamps, not Date or locale identity
    }, [selectedDay, selectedText, minTime, maxTime])

    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const setRefs = (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    }

    const validityMessage =
      reason === 'range'
        ? (rangeMessage ?? describeRange(format, locale, lower, upper))
        : reason === 'format' || declined
          ? invalidMessage
          : ''

    React.useEffect(() => {
      inputRef.current?.setCustomValidity(validityMessage)
    }, [validityMessage])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextText = event.target.value
      const next = readDate(nextText, format, locale, lower, upper)
      setText(nextText)
      commit(next.date, nextText, next.reason)
      if (next.reason === null) {
        setShowInvalid(false)
      }
      onChange?.(event)
    }

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      if (declined) {
        setText(selected ? write(selected) : '')
        setShowInvalid(false)
      } else {
        if (shown.date) {
          setText(write(shown.date))
        }
        setShowInvalid(invalid)
      }
      onBlur?.(event)
    }

    const handleSelect = (next: Date) => {
      const nextText = write(next)
      setText(nextText)
      commit(next, nextText, null)
      setShowInvalid(false)
      setOpen(false)
    }

    const flagged = showInvalid && invalid
    const isInvalid = flagged || resolveInvalid(invalidProp, error, ariaInvalid)
    const shownVariant = isInvalid ? 'error' : variant

    const formatText = formatHint ?? format.toUpperCase()

    const generatedId = React.useId()
    const formatHintId = `${id ?? generatedId}-format`
    const {
      controlId: inputId,
      hintId,
      errorId,
      describedBy
    } = useFieldIds(
      id ?? generatedId,
      { hint, error },
      ariaDescribedby,
      formatHintId
    )

    const disabledDays: Matcher[] = []
    if (lower) {
      disabledDays.push({ before: startOfDay(lower) })
    }
    if (upper) {
      disabledDays.push({ after: startOfDay(upper) })
    }

    const { anchor, contentRef } = usePortalTheme()

    const field = (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div
            className={cn(
              formVariants({ variant: shownVariant, size }),
              formClassName
            )}
          >
            <input
              id={inputId}
              type="text"
              autoComplete="off"
              className={cn(
                dateInputVariants({ variant: shownVariant }),
                className
              )}
              ref={setRefs}
              form={form}
              value={text}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={placeholder ?? formatText}
              aria-describedby={describedBy}
              aria-invalid={fieldAriaInvalid(
                isInvalid,
                ariaInvalid,
                invalidProp
              )}
              {...props}
            />
            <span id={formatHintId} className="sr-only">
              {formatText}
            </span>
            {readOnly ? (
              <span aria-hidden="true" className={calendarTriggerVariants()}>
                <BsCalendar3 />
              </span>
            ) : (
              <PopoverPrimitive.Trigger
                type="button"
                disabled={disabled}
                aria-label={calendarLabel}
                className={calendarTriggerVariants()}
              >
                <BsCalendar3 aria-hidden="true" />
              </PopoverPrimitive.Trigger>
            )}
            {anchor}
          </div>
        </PopoverPrimitive.Anchor>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            ref={contentRef}
            align="start"
            sideOffset={4}
            collisionPadding={overlayCollisionPadding}
            aria-label={calendarLabel}
            className="z-overlay max-h-[var(--radix-popover-content-available-height)] overflow-x-hidden overflow-y-auto rounded-lg shadow-overlay outline-hidden"
            onOpenAutoFocus={event => event.preventDefault()}
          >
            <Calendar
              {...calendarProps}
              locale={locale}
              mode="single"
              required
              autoFocus
              selected={selected ?? undefined}
              onSelect={handleSelect}
              defaultMonth={selected ?? undefined}
              startMonth={lower}
              endMonth={upper}
              disabled={disabledDays}
            />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
        {name && (
          <input
            type="hidden"
            name={name}
            form={form}
            disabled={disabled}
            value={selected ? formatDate(selected, ISO_FORMAT) : ''}
          />
        )}
      </PopoverPrimitive.Root>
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
        disabled={disabled}
      >
        {field}
      </FieldShell>
    )
  }
)

DateInput.displayName = 'DateInput'

export {
  DateInput,
  DateInputProps,
  DateInputCalendarProps,
  DateInputValueDetails,
  DateInputInvalidReason
}
