import { focusRing } from './colors/focus.ts'
import { highlightFollowers, schemeTokens } from './colorScheme.ts'

export type ThemeToken = {
  variable: string
  light?: string
  dark?: string
  /** The token this one defaults to, so a theme may leave it out. */
  follows?: string
}

export type ThemeTokenGroup = {
  purpose: string
  tokens: ThemeToken[]
}

const COLOR_PURPOSES = {
  foreground: 'Text and icons on the page and its surfaces.',
  background: 'Page, surface, subtle and inverse fills.',
  accent: 'The brand emphasis fill and the text drawn on it.',
  highlight:
    'The brand colour for selected and current states, and the text drawn on it. The selected Card edge, the current StepsIndicator dot and the selected Calendar days follow it, so setting it alone recolours them all.',
  border: 'Control edges, dividers and overlay outlines.',
  feedback:
    'Success, warning, error and info: text, tints, field fills, rings and edges.',
  button:
    'Fill, text and edge of each Button variant at rest and in each state.',
  disabled:
    'Every disabled component: the fill, edge and text of a disabled control, and the text of a disabled tab, page, step, option or day.',
  card: 'Card edges, the selected Card edge and the filled Card.',
  calendar: 'Selected days, date ranges and days outside the month.',
  chat: 'The fill of a received ChatBubble.',
  checkbox: 'The Checkbox edge inside a selected table row.',
  control: 'The tick and dash on a Checkbox and the dot on a selected Radio.',
  meter: 'The stripes on a striped Meter segment.',
  'page-header': 'The PageHeader fill.',
  progress: 'The ring around the ProgressBar track.',
  scrollbar: 'The scrollbar thumb in Popover and Select.',
  separator: 'The Separator line.',
  slider: 'The disabled Slider thumb.',
  'sort-and-show':
    'The SortAndShow trigger fill when hovered or open, a step darker than the PageHeader it sits in.',
  steps: 'The current dot in StepsIndicator.',
  stepper: 'The current step in Stepper.',
  table: 'The edge of a bordered Table and the lines between divided rows.',
  tabs: 'The count badge on a tab.',
  track: 'The ProgressBar and Slider track.'
} as const

export type ThemeColorGroup = keyof typeof COLOR_PURPOSES

const followers = new Set(highlightFollowers.map(({ name }) => name))

const colorGroup = (family: ThemeColorGroup): ThemeTokenGroup => ({
  purpose: COLOR_PURPOSES[family],
  tokens: schemeTokens
    .filter(({ name }) => name === family || name.startsWith(`${family}-`))
    .map(({ name, light, dark }) => ({
      variable: `--color-${name}`,
      light,
      dark,
      ...(followers.has(name) && { follows: '--color-highlight' })
    }))
})

/** The tokens a Quantum theme sets, grouped by role. */
export const themeTokens = {
  color: Object.fromEntries(
    (Object.keys(COLOR_PURPOSES) as ThemeColorGroup[]).map(family => [
      family,
      colorGroup(family)
    ])
  ) as Record<ThemeColorGroup, ThemeTokenGroup>,
  focusRing: {
    purpose:
      'The focus ring: a halo, and an outer edge that keeps it visible on any fill. Both are read where the ring is drawn, so each can be set per theme or on any element.',
    tokens: [
      {
        variable: '--color-focus-ring-halo',
        light: focusRing.halo.DEFAULT,
        dark: focusRing.halo.dark
      },
      {
        variable: '--color-focus-ring-edge',
        light: focusRing.edge.DEFAULT,
        dark: focusRing.edge.dark
      }
    ]
  },
  ring: {
    purpose:
      'The focus ring, and the ring on an invalid or valid field that has focus. Their colours come from the focus ring tokens and from `--color-feedback-error-ring` and `--color-feedback-success-ring`.',
    tokens: [
      { variable: '--shadow-focus' },
      { variable: '--shadow-focus-error' },
      { variable: '--shadow-focus-success' }
    ]
  },
  font: {
    purpose: 'Typefaces for interface text and code.',
    tokens: [{ variable: '--font-sans' }, { variable: '--font-mono' }]
  },
  shadow: {
    purpose: 'Elevation of raised surfaces and of overlays.',
    tokens: [{ variable: '--shadow-raised' }, { variable: '--shadow-overlay' }]
  }
}
