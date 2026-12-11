import { colors } from './base.ts'
import { foreground } from './foreground.ts'
import { background } from './background.ts'
import { button } from './button.ts'
import { accent } from './accent.ts'
import { highlight } from './highlight.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { disabled } from './disabled.ts'
import { focusRing } from './focus.ts'
import {
  calendar,
  card,
  chat,
  checkbox,
  control,
  meter,
  pageHeader,
  progress,
  scrollbar,
  separator,
  slider,
  sortAndShow,
  stepper,
  steps,
  table,
  tabs,
  track
} from './components.ts'

export default {
  transparent: 'transparent',
  current: 'currentColor',
  foreground: foreground,
  background: background,
  accent: accent,
  highlight,
  border: border,
  feedback: feedback,
  button: button,
  disabled,
  'focus-ring': focusRing,
  card,
  calendar,
  chat,
  checkbox,
  control,
  meter,
  'page-header': pageHeader,
  progress,
  scrollbar,
  separator,
  slider,
  'sort-and-show': sortAndShow,
  steps,
  stepper,
  table,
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
