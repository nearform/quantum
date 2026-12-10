import { colors } from './base.ts'
import { accent } from './accent.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { disabled } from './disabled.ts'

export const button = {
  primary: {
    DEFAULT: accent.DEFAULT,
    dark: accent.dark,
    hover: {
      DEFAULT: colors.brand['80'],
      dark: colors.brand['30']
    },
    focus: {
      DEFAULT: accent.DEFAULT,
      dark: accent.dark
    },
    disabled: { ...disabled.fill }
  },
  secondary: {
    DEFAULT: '#FFF',
    dark: colors.grey['900'],
    hover: {
      DEFAULT: background.subtle.DEFAULT,
      dark: background.subtle.dark
    },
    focus: {
      DEFAULT: background.alt.DEFAULT,
      dark: background.alt.dark
    },
    disabled: { ...disabled.fill },
    border: {
      DEFAULT: border.DEFAULT,
      dark: border.dark,
      hover: {
        DEFAULT: border.hover.DEFAULT,
        dark: border.hover.dark
      },
      disabled: { ...disabled.border }
    }
  },
  separator: {
    DEFAULT: border.subtle.DEFAULT,
    dark: border.dark
  },
  link: {
    DEFAULT: 'currentColor',
    dark: '#FFF'
  },
  tertiary: {
    hover: {
      DEFAULT: background.subtle.DEFAULT,
      dark: background.subtle.dark
    },
    focus: {
      DEFAULT: background.DEFAULT,
      dark: colors.blue['900']
    }
  },
  success: {
    DEFAULT: colors.brandAlt['100'],
    dark: colors.brandAlt['100'],
    foreground: {
      DEFAULT: colors.grey['900'],
      dark: colors.grey['900']
    },
    hover: {
      DEFAULT: colors.green['400'],
      dark: colors.green['400']
    },
    focus: {
      DEFAULT: colors.brandAlt['100'],
      dark: colors.brandAlt['100']
    },
    disabled: { ...disabled.fill }
  },
  warning: {
    DEFAULT: feedback.warning.DEFAULT,
    dark: feedback.warning.dark,
    foreground: {
      DEFAULT: colors.grey['900'],
      dark: colors.grey['900']
    },
    hover: {
      DEFAULT: colors.yellow['400'],
      dark: colors.yellow['400']
    },
    focus: {
      DEFAULT: feedback.warning.DEFAULT,
      dark: feedback.warning.dark
    },
    disabled: { ...disabled.fill }
  },
  danger: {
    DEFAULT: feedback.error.DEFAULT,
    dark: feedback.error.dark,
    foreground: {
      DEFAULT: '#fff',
      dark: colors.grey['900']
    },
    hover: {
      DEFAULT: colors.red['800'],
      dark: colors.red['400']
    },
    disabled: { ...disabled.fill }
  }
}
