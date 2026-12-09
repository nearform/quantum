import { colors } from './base.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { foreground } from './foreground.ts'

/**
 * The disabled look, shared by every component. A disabled control (a Button,
 * Chip, field, Checkbox, Radio, Switch or Select trigger) takes `fill`,
 * `border` and `foreground`; a disabled text-only item (a tab, page number,
 * step, Select option, Calendar day or Label) takes `foreground` alone.
 * WCAG 1.4.3 and 1.4.11 exempt inactive components, so these do not owe a
 * contrast ratio.
 */
export const disabled = {
  fill: {
    DEFAULT: background.subtle.DEFAULT,
    dark: background.subtle.dark
  },
  border: {
    DEFAULT: colors.grey['300'],
    dark: border.subtle.dark
  },
  foreground: {
    DEFAULT: foreground.subtle.DEFAULT,
    dark: foreground.subtle.dark
  }
}
