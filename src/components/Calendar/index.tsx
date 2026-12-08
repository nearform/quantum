'use client'

import * as React from 'react'
import { Chevron, DayPicker } from 'react-day-picker'
import { enGB } from 'date-fns/locale/en-GB'
import { overlaySurface } from '../../lib/overlay.ts'
import { cn } from '../../lib/utils.ts'
import { BsArrowLeft, BsArrowRight } from 'react-icons/bs'
import { cva } from 'class-variance-authority'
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
        'dark:text-foreground-muted-dark'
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
        'focus-visible:shadow-brandGreen',
        'dark:focus-visible:shadow-brandGreen10',
        'aria-disabled:opacity-50'
      ],
      weekday: [
        'quantum-reset',
        'text-foreground-muted',
        'dark:text-foreground-muted-dark',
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
        'text-foreground-muted',
        'dark:text-foreground-muted-dark'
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
        'focus-visible:shadow-brandGreen',
        'dark:focus-visible:shadow-[0_0_0_2px_var(--color-background-surface-dark),0_0_0_4px_var(--color-brandGreen-10)]',
        'outline-hidden',
        'disabled:cursor-not-allowed'
      ],
      today: ['font-semibold'],
      selected: [
        'font-semibold',
        'bg-accent',
        'text-foreground-inverse',
        'dark:bg-brandGreen-100',
        'dark:text-foreground-inverse-dark'
      ],
      outside: [
        'not-data-selected:text-grey-500',
        'dark:not-data-selected:text-grey-400'
      ],
      disabled: [
        'text-foreground-muted',
        'dark:text-foreground-muted-dark',
        'opacity-50'
      ]
    }
  }
})

/**
 * Range days always carry `selected` as well, and both sets land on the same
 * `<td>`. `!` pins the range surface above `selected`'s rather than leaving the
 * winner to the order Tailwind happens to emit the two backgrounds in.
 */
const rangeEdge = [
  'bg-accent!',
  'text-foreground-inverse!',
  'dark:bg-blue-400!',
  'dark:text-foreground-inverse-dark!'
]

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
  ...props
}: CalendarProps) {
  return (
    <DayPicker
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
        range_start: cn(rangeEdge, 'rounded-l-full! rounded-r-none!'),
        range_end: cn(rangeEdge, 'rounded-r-full! rounded-l-none!'),
        range_middle:
          'rounded-none! bg-grey-400! text-grey-900! dark:bg-accent-alt! dark:text-foreground-inverse!',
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
