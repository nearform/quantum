import { addDays } from 'date-fns'
import { DateRange } from 'react-day-picker'

import * as React from 'react'
import { Calendar, CalendarProps } from '@/index'

function SingleCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(() => new Date())
  return <Calendar mode="single" selected={date} onSelect={setDate} />
}

function MultipleCalendar() {
  const [days, setDays] = React.useState<Date[] | undefined>()
  return <Calendar mode="multiple" selected={days} onSelect={setDays} />
}

function RangeCalendar({ numberOfMonths }: { numberOfMonths?: number }) {
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    const today = new Date()
    return { from: today, to: addDays(today, 7) }
  })
  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      numberOfMonths={numberOfMonths}
      showOutsideDays={false}
    />
  )
}

export function CalendarDemo({
  mode = 'single',
  numberOfMonths = 1
}: CalendarProps) {
  if (mode === 'single') return <SingleCalendar />
  if (mode === 'multiple') return <MultipleCalendar />
  if (mode === 'range') return <RangeCalendar numberOfMonths={numberOfMonths} />
}
