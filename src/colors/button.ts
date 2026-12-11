import { colors } from './base.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { disabled } from './disabled.ts'

export const button = {
  primary: {
    DEFAULT: colors.brandAlt['100'],
    dark: colors.brandAlt['100'],
    foreground: {
      DEFAULT: colors.brand['100'],
      dark: colors.brand['100']
    },
    hover: {
      DEFAULT: colors.brandPurple['10'],
      dark: colors.brandPurple['10']
    },
    focus: {
      DEFAULT: colors.brandAlt['100'],
      dark: colors.brandAlt['100']
    },
    disabled: { ...disabled.fill }
  },
  secondary: {
    DEFAULT: '#FFF',
    dark: colors.grey['900'],
    hover: {
      DEFAULT: colors.brand['10'],
      dark: background.subtle.dark
    },
    focus: {
      DEFAULT: background.alt.DEFAULT,
      dark: background.alt.dark
    },
    disabled: { ...disabled.fill },
    border: {
      DEFAULT: colors.brand['100'],
      dark: '#FFF',
      hover: {
        DEFAULT: colors.brand['100'],
        dark: '#FFF'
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
    DEFAULT: feedback.success.DEFAULT,
    foreground: {
      DEFAULT: '#fff',
      dark: '#fff'
    },
    hover: {
      DEFAULT: colors.green['700']
    },
    focus: {
      DEFAULT: colors.green['800']
    },
    disabled: { ...disabled.fill }
  },
  warning: {
    DEFAULT: feedback.warning.DEFAULT,
    foreground: {
      DEFAULT: colors.grey['900'],
      dark: colors.grey['900']
    },
    hover: {
      DEFAULT: colors.yellow['400']
    },
    focus: {
      DEFAULT: colors.yellow['400']
    },
    disabled: { ...disabled.fill }
  },
  danger: {
    DEFAULT: feedback.error.DEFAULT,
    foreground: {
      DEFAULT: '#fff',
      dark: '#fff'
    },
    hover: {
      DEFAULT: colors.red['800']
    },
    disabled: { ...disabled.fill }
  }
}
