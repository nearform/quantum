import { colors } from './colors/base.ts'
import { focusRing } from './colors/focus.ts'
import { schemeTokens } from './colorScheme.ts'

export type ThemeToken = {
  variable: string
  light?: string
  dark?: string
}

export type ThemeTokenGroup = {
  purpose: string
  tokens: ThemeToken[]
}

export const deprecatedColorTokens = [
  'accent-hover',
  'accent-focus',
  'feedback-danger',
  'button-primary-selected',
  'button-secondary-border-focus',
  'button-secondary-border-selected',
  'button-tertiary-selected',
  'button-success-selected',
  'button-warning-selected',
  'button-danger-focus',
  'button-danger-selected'
]

const COLOR_PURPOSES = {
  foreground: 'Text and icons on the page and its surfaces.',
  background: 'Page, surface, subtle and inverse fills.',
  accent: 'The brand emphasis fill and the text drawn on it.',
  border: 'Control edges, dividers and overlay outlines.',
  feedback:
    'Success, warning, error and info: text, tints, field fills, rings and edges.',
  button:
    'Fill, text and edge of each Button variant at rest and in each state.',
  disabled:
    'Every disabled component: the fill, edge and text of a disabled control, and the text of a disabled tab, page, step, option or day.',
  card: 'Card edges, the selected Card edge and the filled Card.',
  calendar: 'Selected days, date ranges and days outside the month.',
  checkbox: 'The Checkbox edge inside a selected table row.',
  control: 'The tick and dash on a Checkbox and the dot on a selected Radio.',
  meter: 'The stripes on a striped Meter segment.',
  progress: 'The ring around the ProgressBar track.',
  scrollbar: 'The scrollbar thumb in Popover and Select.',
  separator: 'The Separator line.',
  slider: 'The disabled Slider thumb.',
  steps: 'The current dot in StepsIndicator.',
  stepper: 'The current step in Stepper.',
  tabs: 'The count badge on a tab.',
  track: 'The ProgressBar and Slider track.'
} as const

export type ThemeColorGroup = keyof typeof COLOR_PURPOSES

const colorGroup = (family: ThemeColorGroup): ThemeTokenGroup => ({
  purpose: COLOR_PURPOSES[family],
  tokens: schemeTokens
    .filter(
      ({ name }) =>
        (name === family || name.startsWith(`${family}-`)) &&
        !deprecatedColorTokens.includes(name)
    )
    .map(({ name, light, dark }) => ({
      variable: `--color-${name}`,
      light,
      dark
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
        variable: '--color-brandGreen-100',
        light: colors.brandGreen['100'],
        dark: colors.brandGreen['100']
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
