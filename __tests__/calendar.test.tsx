import { afterAll, beforeAll, describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DayFlag, SelectionState, UI } from 'react-day-picker'
import { enUS } from 'date-fns/locale'
import { Calendar, CalendarProps } from '../src/components/Calendar'

/**
 * Every element key react-day-picker v9 reads out of `classNames`. Anything
 * else in the map is silently dropped by the library, which is how the whole
 * v8 map stayed inert across the v9 bump (#877).
 */
const V9_CLASS_NAME_KEYS = new Set<string>([
  ...Object.values(UI),
  ...Object.values(DayFlag),
  ...Object.values(SelectionState)
])

/** A month with no "today" to depend on, and a selection inside it. */
const MONTH = new Date(2024, 5, 1)
const SELECTED = new Date(2024, 5, 15)

/**
 * `mode` is part of the default because react-day-picker only renders the
 * `day_button` `<button>` for a calendar that has a selection mode; without one
 * the day cell holds bare text.
 *
 * `CalendarProps` is a union discriminated on `mode`, which a spread of a
 * partial cannot narrow -- hence the assertion on the merged object.
 */
const render = (props: Partial<CalendarProps> = {}) =>
  renderToStaticMarkup(
    React.createElement(Calendar, {
      month: MONTH,
      mode: 'single',
      ...props
    } as CalendarProps)
  )

/** The full `<td>` for a day, addressed by the `data-day` v9 stamps on it. */
const cellFor = (html: string, day: string) => {
  const match = html.match(
    new RegExp(`<td[^>]*data-day="${day}"[^>]*>.*?</td>`)
  )
  if (!match) {
    throw new Error(`no day cell for ${day}`)
  }
  return match[0]
}

/**
 * The opening tag of the first `<tag>` carrying `marker` among its attributes.
 * Enough to pin a class attribute to an element without pulling in a DOM.
 */
const openingTag = (html: string, tag: string, marker = '') => {
  const tags = html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? []
  const match = tags.find(candidate => candidate.includes(marker))
  if (!match) {
    throw new Error(`no <${tag}> matching ${JSON.stringify(marker)}`)
  }
  return match
}

const classesOf = (tag: string) =>
  (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean)

/**
 * react-day-picker's animation hook calls `useLayoutEffect` unconditionally,
 * which React warns about once per server render. Nothing here depends on that
 * effect, so the warning is dropped rather than repeated eight times.
 */
const consoleError = console.error
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('useLayoutEffect')) {
      return
    }
    consoleError(...args)
  }
})
afterAll(() => {
  console.error = consoleError
})

describe('Calendar classNames', () => {
  it('only passes keys react-day-picker v9 reads', () => {
    const element = Calendar({}) as React.ReactElement<CalendarProps>
    const keys = Object.keys(element.props.classNames ?? {})

    expect(keys).not.toHaveLength(0)
    expect(keys.filter(key => !V9_CLASS_NAME_KEYS.has(key))).toEqual([])
  })

  it('forwards caller classNames over its own', () => {
    const element = Calendar({
      classNames: { day_button: 'caller-supplied' }
    }) as React.ReactElement<CalendarProps>

    expect(element.props.classNames?.day_button).toBe('caller-supplied')
  })
})

describe('Calendar rendering', () => {
  it('styles the month grid, weekday header and week rows', () => {
    const html = render()

    expect(classesOf(openingTag(html, 'table'))).toContain('border-collapse')
    expect(classesOf(openingTag(html, 'th'))).toContain('text-foreground-muted')
    expect(classesOf(openingTag(html, 'tr'))).toContain('flex')
  })

  it('styles the day cell and the button inside it separately', () => {
    const cell = cellFor(render(), '2024-06-10')

    // v9 `day` is the <td> container, `day_button` the <button> within it.
    expect(classesOf(openingTag(cell, 'td'))).toContain('w-9')
    expect(classesOf(openingTag(cell, 'button'))).toContain('size-9')
  })

  it('sets days in regular weight and only today and the selected day in semibold', () => {
    const html = render({ selected: SELECTED, today: new Date(2024, 5, 10) })
    const tdClasses = (day: string) =>
      classesOf(openingTag(cellFor(html, day), 'td'))
    const buttonClasses = (day: string) =>
      classesOf(openingTag(cellFor(html, day), 'button'))

    expect(tdClasses('2024-06-11')).not.toContain('font-semibold')
    expect(tdClasses('2024-06-10')).toContain('font-semibold')
    expect(tdClasses('2024-06-15')).toContain('font-semibold')
    for (const day of ['2024-06-10', '2024-06-11', '2024-06-15']) {
      expect(buttonClasses(day)).not.toContain('font-bold')
      expect(buttonClasses(day)).not.toContain('font-semibold')
    }
  })

  it('styles the navigation buttons', () => {
    const html = render()
    const previous = openingTag(html, 'button', 'Previous Month')
    const next = openingTag(html, 'button', 'Next Month')

    expect(classesOf(previous)).toContain('w-7')
    expect(classesOf(next)).toContain('w-7')
  })

  it('rings focused navigation buttons with the library focus ring', () => {
    const html = render()

    for (const label of ['Previous Month', 'Next Month']) {
      const classes = classesOf(openingTag(html, 'button', label))
      expect(classes).toContain('focus-visible:shadow-brandGreen')
      expect(classes).toContain('dark:focus-visible:shadow-brandGreen10')
      expect(classes).not.toContain('focus-visible:shadow-blue')
    }
  })

  it('separates the dark day ring from the day fill with a surface-coloured gap', () => {
    const classes = classesOf(
      openingTag(
        cellFor(render({ selected: SELECTED }), '2024-06-15'),
        'button'
      )
    )

    expect(classes).toContain('focus-visible:shadow-brandGreen')
    expect(classes).toContain(
      'dark:focus-visible:shadow-[0_0_0_2px_var(--color-background-surface-dark),0_0_0_4px_var(--color-brandGreen-10)]'
    )
    expect(classes).not.toContain('dark:focus-visible:shadow-brandGreen10')
    expect(classes).not.toContain('focus-visible:shadow-blue')
  })

  it('puts the selected surface on the day cell', () => {
    const html = render({ selected: SELECTED })
    const cell = openingTag(cellFor(html, '2024-06-15'), 'td')

    expect(classesOf(cell)).toContain('bg-accent')
    expect(classesOf(cell)).toContain('text-foreground-inverse')
  })

  it('styles the three range states', () => {
    const html = render({
      mode: 'range',
      selected: { from: new Date(2024, 5, 10), to: new Date(2024, 5, 12) },
      showOutsideDays: false
    })

    const classesForDay = (day: string) =>
      classesOf(openingTag(cellFor(html, day), 'td'))

    expect(classesForDay('2024-06-10')).toContain('rounded-l-full!')
    expect(classesForDay('2024-06-11')).toContain('bg-grey-400!')
    expect(classesForDay('2024-06-11')).toContain('dark:bg-accent-alt!')
    expect(classesForDay('2024-06-10')).toContain('dark:bg-blue-400!')
    expect(classesForDay('2024-06-12')).toContain('rounded-r-full!')
  })

  it('styles outside and disabled days', () => {
    const html = render({ disabled: new Date(2024, 5, 20) })

    // 2024-06-01 is a Saturday, so the Monday-first grid opens with five outside days.
    const outside = classesOf(openingTag(cellFor(html, '2024-05-27'), 'td'))
    expect(outside).toContain('not-data-selected:text-grey-500')
    expect(outside).toContain('dark:not-data-selected:text-grey-400')
    expect(classesOf(openingTag(cellFor(html, '2024-06-20'), 'td'))).toContain(
      'opacity-50'
    )
  })
})

describe('Calendar outside days', () => {
  it('stamps data-selected on the same cell as the outside colour, so a selected outside day keeps the selected text colour', () => {
    const html = render({ selected: new Date(2024, 4, 27) })
    const cell = openingTag(cellFor(html, '2024-05-27'), 'td')

    expect(cell).toMatch(/\sdata-selected="true"/)
    expect(classesOf(cell)).toEqual(
      expect.arrayContaining([
        'not-data-selected:text-grey-500',
        'dark:not-data-selected:text-grey-400',
        'text-foreground-inverse'
      ])
    )
  })

  it('leaves data-selected off an unselected outside day', () => {
    const cell = openingTag(cellFor(render(), '2024-05-27'), 'td')

    expect(cell).not.toMatch(/\sdata-selected=/)
  })
})

describe('Calendar components', () => {
  it('keeps its arrow icons when the caller overrides another component', () => {
    const DayButton = (props: React.ButtonHTMLAttributes<HTMLButtonElement>) =>
      React.createElement('button', {
        type: 'button',
        ...props,
        'data-custom-day': ''
      })
    const html = render({ components: { DayButton } })

    expect(html).toContain('data-custom-day')
    expect(html).not.toContain('rdp-chevron')
    for (const label of ['Previous Month', 'Next Month']) {
      const button = html.match(
        new RegExp(`<button[^>]*${label}[^>]*>.*?</button>`)
      )?.[0]
      expect(button).toContain('h-5 w-5 fill-current stroke-current')
    }
  })

  it('lets the caller replace the Chevron', () => {
    const Chevron = () =>
      React.createElement('span', { 'data-own-chevron': '' })
    const html = render({ components: { Chevron } })

    expect(html).toContain('data-own-chevron')
    expect(html).not.toContain('h-5 w-5 fill-current stroke-current')
  })
})

describe('Calendar week start', () => {
  const weekdays = (html: string) =>
    [...html.matchAll(/<th[^>]*aria-label="([^"]+)"[^>]*>/g)].map(
      match => match[1]
    )
  const firstDay = (html: string) => html.match(/data-day="([^"]+)"/)![1]

  it('starts the week on Monday by default, like DateInput', () => {
    const html = render()

    expect(weekdays(html)[0]).toBe('Monday')
    expect(firstDay(html)).toBe('2024-05-27')
  })

  it('takes its week start from the locale it is given', () => {
    const html = render({ locale: enUS })

    expect(weekdays(html)[0]).toBe('Sunday')
    expect(firstDay(html)).toBe('2024-05-26')
  })

  it('lets weekStartsOn override the default locale', () => {
    expect(weekdays(render({ weekStartsOn: 0 }))[0]).toBe('Sunday')
  })
})
