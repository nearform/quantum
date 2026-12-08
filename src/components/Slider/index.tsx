'use client'

import * as React from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'

import { cn } from '../../lib/utils.ts'
import { cva } from 'class-variance-authority'

/**
 * The track shows how far the slider runs, so WCAG 1.4.11 holds it to 3:1
 * against the surface. `grey-200` was 1.2:1 on white and `grey-600` 2.3:1 on
 * `background-surface-dark`. `grey-500` is 4.83:1 and 3.64:1, and the filled
 * range stays clear of it in both modes (3.88:1 and 4.52:1).
 */
const trackVariants = cva([
  [
    'relative',
    'grow',
    'h-1.5',
    'w-full',
    'overflow-hidden',
    'rounded-full',
    'bg-grey-500'
  ],
  ['dark:bg-grey-500']
])

const rangeVariants = cva([
  ['absolute', 'h-full', 'rounded-full', 'bg-accent'],
  ['dark:bg-accent-dark']
])

const thumbVariants = cva([
  [
    'box-border',
    'block',
    'h-4',
    'w-4',
    'rounded-full',
    'bg-accent',
    'border-2',
    'border-white',
    'shadow-sm',
    'transition-colors',
    'focus-visible:outline-hidden',
    'focus-visible:shadow-brandGreen',
    'data-[disabled]:pointer-events-none',
    'data-[disabled]:bg-grey-700'
  ],
  [
    'dark:bg-accent-dark',
    'dark:border-grey-900',
    'dark:focus-visible:shadow-brandGreen10',
    'dark:data-[disabled]:bg-grey-300'
  ]
])

const endLabelVariants = cva([
  ['text-sm', 'text-foreground-muted', 'tabular-nums'],
  ['dark:text-foreground-muted-dark']
])

const labelVariants = cva([
  ['text-sm', 'font-medium', 'leading-normal', 'text-foreground'],
  ['dark:text-foreground-inverse']
])

const valueVariants = cva([
  [
    'text-sm',
    'font-medium',
    'leading-normal',
    'text-foreground',
    'tabular-nums'
  ],
  ['dark:text-foreground-inverse']
])

const hintVariants = cva([
  ['text-xs', 'font-semibold', 'text-foreground-muted'],
  ['dark:text-foreground-muted-dark']
])

type SliderProps = Omit<
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
  'orientation'
> & {
  label?: string
  hintText?: string
  minLabel?: React.ReactNode
  maxLabel?: React.ReactNode
  endLabelPosition?: 'inline' | 'below'
  getAriaValueText?: (value: number, index: number) => string
  showValue?: boolean
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(
  (
    {
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      label,
      hintText,
      minLabel,
      maxLabel,
      endLabelPosition = 'inline',
      getAriaValueText,
      showValue = false,
      onValueChange,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(
      props.defaultValue ?? [props.min ?? 0]
    )
    const values = props.value ?? uncontrolledValue
    const handleValueChange = (next: number[]) => {
      setUncontrolledValue(next)
      onValueChange?.(next)
    }

    const generatedId = React.useId()
    const labelId = label ? `${generatedId}-label` : undefined
    const hintId = label && hintText ? `${generatedId}-hint` : undefined
    const thumbLabelledBy = ariaLabelledBy ?? labelId
    const isRange = values.length > 1
    const thumbSuffix = (i: number) =>
      isRange ? (i === 0 ? '(minimum)' : '(maximum)') : ''
    const thumbSuffixId = (i: number) => `${generatedId}-thumb-${i}`

    const formatValue = (v: number, i: number) =>
      getAriaValueText?.(v, i) || String(v)
    const valueReadout = showValue ? (
      <span aria-hidden="true" className={cn(valueVariants())}>
        {values.map(formatValue).join(' – ')}
      </span>
    ) : null

    const hasEndLabels = minLabel != null || maxLabel != null

    const slider = (
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          'relative flex w-full touch-none select-none items-center',
          'data-[disabled]:opacity-50'
        )}
        {...props}
        onValueChange={handleValueChange}
      >
        <SliderPrimitive.Track className={cn(trackVariants())}>
          <SliderPrimitive.Range className={cn(rangeVariants())} />
        </SliderPrimitive.Track>
        {values.map((v, i) => (
          <SliderPrimitive.Thumb
            key={i}
            className={cn(thumbVariants())}
            aria-label={
              thumbLabelledBy
                ? undefined
                : [ariaLabel, thumbSuffix(i)].filter(Boolean).join(' ') ||
                  undefined
            }
            aria-labelledby={
              thumbLabelledBy && isRange
                ? `${thumbLabelledBy} ${thumbSuffixId(i)}`
                : thumbLabelledBy
            }
            aria-describedby={hintId}
            aria-valuetext={getAriaValueText?.(v, i) || undefined}
          />
        ))}
      </SliderPrimitive.Root>
    )

    const thumbSuffixes =
      thumbLabelledBy && isRange
        ? values.map((_, i) => (
            <span key={i} id={thumbSuffixId(i)} hidden>
              {thumbSuffix(i)}
            </span>
          ))
        : null

    const track = hasEndLabels ? (
      endLabelPosition === 'below' ? (
        <div className="flex w-full flex-col gap-1">
          {slider}
          <div className="flex justify-between">
            <span className={cn(endLabelVariants())}>{minLabel ?? ''}</span>
            <span className={cn(endLabelVariants())}>{maxLabel ?? ''}</span>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-center gap-3">
          {minLabel != null && (
            <span className={cn(endLabelVariants())}>{minLabel}</span>
          )}
          {slider}
          {maxLabel != null && (
            <span className={cn(endLabelVariants())}>{maxLabel}</span>
          )}
        </div>
      )
    ) : (
      slider
    )

    if (!label) {
      if (!valueReadout)
        return (
          <div className={cn('box-border w-full font-sans', className)}>
            {track}
            {thumbSuffixes}
          </div>
        )
      return (
        <div
          className={cn(
            'box-border flex w-full flex-col gap-2 font-sans',
            className
          )}
        >
          <div className="flex justify-end">{valueReadout}</div>
          {track}
          {thumbSuffixes}
        </div>
      )
    }

    return (
      <div
        className={cn(
          'box-border flex w-full flex-col gap-2 font-sans',
          className
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col">
            <span id={labelId} className={cn(labelVariants())}>
              {label}
            </span>
            {hintText && (
              <span id={hintId} className={cn(hintVariants())}>
                {hintText}
              </span>
            )}
          </div>
          {valueReadout}
        </div>
        {track}
        {thumbSuffixes}
      </div>
    )
  }
)
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
export type { SliderProps }
