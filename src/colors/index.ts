import { colors } from './base.ts'
import { foreground } from './foreground.ts'
import { background } from './background.ts'
import { button } from './button.ts'
import { accent } from './accent.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { disabled } from './disabled.ts'
import { focusRing } from './focus.ts'
import {
  calendar,
  card,
  checkbox,
  control,
  meter,
  progress,
  scrollbar,
  separator,
  slider,
  stepper,
  steps,
  tabs,
  track
} from './components.ts'

export default {
  transparent: 'transparent',
  current: 'currentColor',
  primary: colors.brandMidnight,
  secondary: colors.brandGreen,
  foreground: foreground,
  background: background,
  accent: accent,
  border: border,
  feedback: feedback,
  button: button,
  disabled,
  'focus-ring': focusRing,
  card,
  calendar,
  checkbox,
  control,
  meter,
  progress,
  scrollbar,
  separator,
  slider,
  steps,
  stepper,
  tabs,
  track,
  white: {
    DEFAULT: '#fff'
  },
  black: {
    DEFAULT: '#000'
  },
  ...colors
}
