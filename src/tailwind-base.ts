import defaultTheme from 'tailwindcss/defaultTheme'
import { darkScheme, lightScheme } from './colorScheme.ts'

const reset = '.quantum-reset'

const MONO = defaultTheme.fontFamily.mono.join(', ')

export const DARK_THEME = '[data-theme="dark"], .dark'
export const LIGHT_THEME = '[data-theme="light"], .light'

export default {
  ':root': {
    '--quantum-focus-ring': 'var(--color-brandMidnight-100, #000e38)'
  },
  [DARK_THEME]: {
    colorScheme: 'dark',
    '--quantum-focus-ring': 'var(--color-white, #fff)',
    ...darkScheme
  },
  [LIGHT_THEME]: {
    colorScheme: 'light',
    '--quantum-focus-ring': 'var(--color-brandMidnight-100, #000e38)',
    ...lightScheme
  },
  [`${reset}, ${reset}::before, ${reset}::after, ${reset}::backdrop`]: {
    boxSizing: 'border-box',
    margin: '0',
    padding: '0',
    border: '0 solid'
  },
  [`${reset}:where(hr)`]: {
    height: '0',
    color: 'inherit',
    borderTopWidth: '1px'
  },
  [`${reset}:where(abbr[title])`]: {
    textDecoration: 'underline dotted'
  },
  [`${reset}:where(h1, h2, h3, h4, h5, h6)`]: {
    fontSize: 'inherit',
    fontWeight: 'inherit'
  },
  [`${reset}:where(a)`]: {
    color: 'inherit',
    textDecoration: 'inherit'
  },
  [`${reset}:where(b, strong)`]: {
    fontWeight: 'bolder'
  },
  [`${reset}:where(code, kbd, samp, pre)`]: {
    fontFamily: MONO,
    fontFeatureSettings: 'normal',
    fontVariationSettings: 'normal',
    fontSize: '1em'
  },
  [`${reset}:where(small)`]: {
    fontSize: '80%'
  },
  [`${reset}:where(sub, sup)`]: {
    fontSize: '75%',
    lineHeight: '0',
    position: 'relative',
    verticalAlign: 'baseline'
  },
  [`${reset}:where(sub)`]: {
    bottom: '-0.25em'
  },
  [`${reset}:where(sup)`]: {
    top: '-0.5em'
  },
  [`${reset}:where(table)`]: {
    textIndent: '0',
    borderColor: 'inherit',
    borderCollapse: 'collapse'
  },
  [`${reset}:where(progress)`]: {
    verticalAlign: 'baseline'
  },
  [`${reset}:where(summary)`]: {
    display: 'list-item'
  },
  [`${reset}:where(ol, ul, menu)`]: {
    listStyle: 'none'
  },
  [`${reset}:where(img, svg, video, canvas, audio, iframe, embed, object)`]: {
    display: 'block',
    verticalAlign: 'middle'
  },
  [`${reset}:where(img, video)`]: {
    maxWidth: '100%',
    height: 'auto'
  },
  [`${reset}:where(button, input, select, optgroup, textarea)`]: {
    font: 'inherit',
    fontFeatureSettings: 'inherit',
    fontVariationSettings: 'inherit',
    letterSpacing: 'inherit',
    color: 'inherit',
    borderRadius: '0',
    backgroundColor: 'transparent',
    opacity: '1'
  },
  [`${reset}::file-selector-button`]: {
    boxSizing: 'border-box',
    margin: '0',
    padding: '0',
    border: '0 solid',
    font: 'inherit',
    fontFeatureSettings: 'inherit',
    fontVariationSettings: 'inherit',
    letterSpacing: 'inherit',
    color: 'inherit',
    borderRadius: '0',
    backgroundColor: 'transparent',
    opacity: '1',
    marginInlineEnd: '4px',
    appearance: 'button'
  },
  [`${reset}:where(select) :where(option, optgroup)`]: {
    boxSizing: 'border-box',
    margin: '0',
    padding: '0',
    border: '0 solid'
  },
  [`${reset}:where(select:is([multiple], [size])) optgroup`]: {
    fontWeight: 'bolder'
  },
  [`${reset}:where(select:is([multiple], [size])) optgroup option`]: {
    paddingInlineStart: '20px'
  },
  [`${reset}::placeholder`]: {
    opacity: '1'
  },
  '@supports (not (-webkit-appearance: -apple-pay-button)) or (contain-intrinsic-size: 1px)':
    {
      [`${reset}::placeholder`]: {
        color: 'color-mix(in oklab, currentcolor 50%, transparent)'
      }
    },
  [`${reset}:where(textarea)`]: {
    resize: 'vertical'
  },
  [`${reset}::-webkit-search-decoration`]: {
    WebkitAppearance: 'none'
  },
  [`${reset}::-webkit-date-and-time-value`]: {
    minHeight: '1lh',
    textAlign: 'inherit'
  },
  [`${reset}::-webkit-datetime-edit`]: {
    display: 'inline-flex'
  },
  [`${reset}::-webkit-datetime-edit-fields-wrapper`]: {
    padding: '0'
  },
  [`${reset}::-webkit-datetime-edit, ${reset}::-webkit-datetime-edit-year-field, ${reset}::-webkit-datetime-edit-month-field, ${reset}::-webkit-datetime-edit-day-field, ${reset}::-webkit-datetime-edit-hour-field, ${reset}::-webkit-datetime-edit-minute-field, ${reset}::-webkit-datetime-edit-second-field, ${reset}::-webkit-datetime-edit-millisecond-field, ${reset}::-webkit-datetime-edit-meridiem-field`]:
    {
      paddingBlock: '0'
    },
  [`${reset}::-webkit-calendar-picker-indicator`]: {
    lineHeight: '1'
  },
  [`${reset}:-moz-focusring:where(:not(iframe))`]: {
    outline: 'auto'
  },
  [`${reset}:-moz-ui-invalid`]: {
    boxShadow: 'none'
  },
  [`${reset}:where(button, input:where([type='button'], [type='reset'], [type='submit']))`]:
    {
      appearance: 'button'
    },
  [`${reset}::-webkit-inner-spin-button, ${reset}::-webkit-outer-spin-button`]:
    {
      height: 'auto'
    },
  [`${reset}:where([hidden]:not([hidden='until-found']))`]: {
    display: 'none !important'
  }
}
