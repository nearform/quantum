'use client'

import * as React from 'react'
import { Chevron, DayPicker } from 'react-day-picker'
import { enGB } from 'date-fns/locale/en-GB'
import { overlaySurface } from '../../lib/overlay.ts'
import { cn } from '../../lib/utils.ts'
import { BsArrowLeft, BsArrowRight } from 'react-icons/bs'
import { cva } from 'class-variance-authority'
import { useDirection } from '@radix-ui/react-direction'
export type CalendarProps = React.ComponentProps<typeof DayPicker>

/**
 * Keys match react-day-picker v9's `UI`, `DayFlag` and `SelectionState` enums.
 * v9 moved the day modifiers (`selected`, `outside`, the range states, ...)
 * onto the `<td>` that `day` styles, and introduced `day_button` for the
 * `<button>` inside it — so the selection surface lives on `day`'s element and
 * `day_button` only carries sizing, typography and focus.
 */
const calendarVariants = cva([], {
  variants: {
    component: {
      months: ['relative', 'flex', 'flex-col', 'sm:flex-row', 'gap-4'],
      month: ['flex', 'w-full', 'flex-col', 'gap-2'],
      month_caption: ['flex', 'h-7', 'items-center', 'justify-center'],
      caption_label: ['text-sm', 'font-medium'],
      // v9 renders `nav` as a sibling of the months rather than inside the
      // caption, so it is positioned over the caption row of `months` here.
      nav: [
        'absolute',
        'inset-x-0',
        'top-0',
        'z-10',
        'flex',
        'h-7',
        'items-center',
        'justify-between',
        'bg-transparent',
        'text-foreground-muted',
        'rtl:[&_svg]:-scale-x-100'
      ],
      nav_button: [
        'quantum-reset',
        'flex',
        'h-7',
        'w-7',
        'items-center',
        'justify-center',
        'rounded-md',
        'bg-transparent',
        'p-0',
        'outline-hidden',
        'enabled:cursor-pointer',
        'focus-visible:focus-ring',
        'aria-disabled:text-disabled-foreground'
      ],
      weekday: [
        'quantum-reset',
        'text-foreground-muted',
        'px-1',
        'size-9',
        'font-semibold',
        'text-xs'
      ],
      week_number: [
        'quantum-reset',
        'flex',
        'size-9',
        'shrink-0',
        'items-center',
        'justify-center',
        'text-xs',
        'font-semibold',
        'text-foreground-muted'
      ],
      day: [
        [
          'quantum-reset',
          'w-9',
          'p-0',
          'flex',
          'flex-col',
          'items-center',
          'text-center',
          'gap-1',
          'text-sm',
          'relative',
          'rounded-md'
        ],
        ['focus-within:relative', 'focus-within:z-20']
      ],
      day_button: [
        'quantum-reset',
        'cursor-pointer',
        'rounded-md',
        'px-1',
        'size-9',
        'flex',
        'flex-col',
        'justify-center',
        'text-sm',
        'items-center',
        'shrink-0',
        'focus-visible:focus-ring',
        'outline-hidden',
        'disabled:cursor-not-allowed'
      ],
      today: ['font-semibold'],
      selected: [
        'font-semibold',
        'bg-calendar-selected',
        'text-highlight-foreground'
      ],
      outside: ['not-data-selected:text-calendar-outside'],
      disabled: ['text-disabled-foreground']
    }
  }
})

/**
 * Range days always carry `selected` as well, and both sets land on the same
 * `<td>`. `!` pins the range surface above `selected`'s rather than leaving the
 * winner to the order Tailwind happens to emit the two backgrounds in.
 */
const rangeEdge = ['bg-calendar-range-edge!', 'text-highlight-foreground!']

function CalendarChevron(props: React.ComponentProps<typeof Chevron>) {
  switch (props.orientation) {
    case 'left':
      return <BsArrowLeft className="h-5 w-5 fill-current stroke-current" />
    case 'right':
      return <BsArrowRight className="h-5 w-5 fill-current stroke-current" />
    default:
      return <Chevron {...props} />
  }
}

function Calendar({
  className,
  classNames,
  components,
  showOutsideDays = true,
  locale = enGB,
  dir,
  ...props
}: CalendarProps) {
  const contextDir = useDirection()
  return (
    <DayPicker
      dir={dir ?? (contextDir === 'rtl' ? 'rtl' : undefined)}
      showOutsideDays={showOutsideDays}
      locale={locale}
      className={cn(overlaySurface, 'p-4 flex w-fit', className)}
      classNames={{
        months: calendarVariants({ component: 'months' }),
        month: calendarVariants({ component: 'month' }),
        month_caption: calendarVariants({ component: 'month_caption' }),
        caption_label: calendarVariants({ component: 'caption_label' }),
        nav: calendarVariants({ component: 'nav' }),
        button_previous: calendarVariants({ component: 'nav_button' }),
        button_next: calendarVariants({ component: 'nav_button' }),
        month_grid: 'quantum-reset w-full border-collapse',
        weekdays: 'flex',
        weekday: calendarVariants({ component: 'weekday' }),
        week_number_header: calendarVariants({ component: 'weekday' }),
        week_number: calendarVariants({ component: 'week_number' }),
        week: 'flex w-full',
        day: calendarVariants({ component: 'day' }),
        day_button: calendarVariants({ component: 'day_button' }),
        today: calendarVariants({ component: 'today' }),
        selected: calendarVariants({ component: 'selected' }),
        range_start: cn(rangeEdge, 'rounded-s-full! rounded-e-none!'),
        range_end: cn(rangeEdge, 'rounded-e-full! rounded-s-none!'),
        range_middle:
          'rounded-none! bg-calendar-range! text-calendar-range-foreground!',
        outside: calendarVariants({ component: 'outside' }),
        disabled: calendarVariants({ component: 'disabled' }),
        hidden: 'invisible',
        ...classNames
      }}
      components={{
        Chevron: CalendarChevron,
        ...components
      }}
      {...props}
    />
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }
