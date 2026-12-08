'use client'

import * as React from 'react'
import { cva } from 'class-variance-authority'
import { cn, toCount } from '../../lib/utils.ts'
import { Step } from './Step.tsx'

const stepsVariant = cva([
  'box-border',
  'flex',
  'font-sans',
  'text-accent-alt',
  'space-x-1 ',
  'content-center items-center'
])

const stepMarkerVariant = cva('flex h-6 w-6 items-center justify-center m-0')

const stepButtonVariant = cva([
  'quantum-reset',
  stepMarkerVariant(),
  'enabled:cursor-pointer',
  'rounded-full',
  'outline-hidden',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-1',
  'focus-visible:outline-current'
])

interface StepsIndicatorProp {
  selectedIndex?: number
  length?: number
  props?: React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLDivElement>,
    HTMLDivElement
  >
  name?: string
  onClick?: (i: number) => void
  label?: string
  stepLabel?: (step: number, total: number) => string
}

const StepsIndicator = React.forwardRef<HTMLDivElement, StepsIndicatorProp>(
  (
    {
      name = '',
      selectedIndex = 0,
      length = 1,
      onClick,
      label = 'Progress',
      stepLabel = (step, total) => `Step ${step} of ${total}`,
      props
    },
    ref
  ) => {
    const total = toCount(length)
    const Steps = Array(total)
      .fill(null)
      .map((_, i) => {
        const selected = i === selectedIndex
        if (!onClick) {
          return (
            <span
              key={`${i}-step-${name}`}
              aria-hidden="true"
              className={stepMarkerVariant()}
            >
              <Step
                selected={selected ? 'true' : 'false'}
                interactive={false}
              />
            </span>
          )
        }
        return (
          <button
            key={`${i}-step-${name}`}
            type="button"
            aria-label={stepLabel(i + 1, total)}
            aria-current={selected ? 'step' : undefined}
            className={stepButtonVariant()}
            onClick={() => onClick(i)}
          >
            <Step selected={selected ? 'true' : 'false'} />
          </button>
        )
      })
    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className={cn(stepsVariant())}
        {...props}
      >
        {Steps}
        {!onClick && selectedIndex >= 0 && selectedIndex < total && (
          <span className="sr-only">{stepLabel(selectedIndex + 1, total)}</span>
        )}
      </div>
    )
  }
)

StepsIndicator.displayName = 'StepsIndicator'

export { StepsIndicator, StepsIndicatorProp }
