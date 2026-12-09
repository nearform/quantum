import { colors } from './base.ts'
import { accent } from './accent.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'

export const button = {
  primary: {
    DEFAULT: accent.DEFAULT,
    dark: accent.dark,
    hover: {
      DEFAULT: colors.brandMidnight['80'],
      dark: colors.brandMidnight['30']
    },
    focus: {
      DEFAULT: accent.DEFAULT,
      dark: accent.dark
    },
    disabled: {
      DEFAULT: background.subtle.DEFAULT,
      dark: background.subtle.dark
    },
    /** @deprecated Unused. Removed in 2.0. */
    selected: {
      DEFAULT: colors.grey['100'],
      dark: background.subtle.dark
    }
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
    disabled: {
      DEFAULT: background.subtle.DEFAULT,
      dark: background.subtle.dark
    },
    border: {
      DEFAULT: border.DEFAULT,
      dark: border.dark,
      hover: {
        DEFAULT: border.hover.DEFAULT,
        dark: border.hover.dark
      },
      /** @deprecated Unused. Removed in 2.0. */
      focus: {
        DEFAULT: border.DEFAULT,
        dark: border.focus.dark
      },
      disabled: {
        DEFAULT: border.subtle.DEFAULT,
        dark: background.subtle.dark
      },
      /** @deprecated Unused. Removed in 2.0. */
      selected: {
        DEFAULT: colors.grey['100'],
        dark: background.subtle.dark
      }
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
    },
    /** @deprecated Unused. Removed in 2.0. */
    selected: {
      DEFAULT: colors.grey['100'],
      dark: background.subtle.dark
    }
  },
  success: {
    DEFAULT: colors.green['600'],
    hover: {
      DEFAULT: colors.green['700']
    },
    focus: {
      DEFAULT: colors.green['800']
    },
    disabled: {
      DEFAULT: colors.grey['50'],
      dark: background.subtle.dark
    },
    /** @deprecated Unused. Removed in 2.0. */
    selected: {
      DEFAULT: colors.grey['100'],
      dark: background.subtle.dark
    }
  },
  warning: {
    DEFAULT: feedback.warning.DEFAULT,
    hover: {
      DEFAULT: colors.yellow['400']
    },
    focus: {
      DEFAULT: colors.yellow['400']
    },
    disabled: {
      DEFAULT: colors.grey['50'],
      dark: background.subtle.dark
    },
    /** @deprecated Unused. Removed in 2.0. */
    selected: {
      DEFAULT: colors.grey['100'],
      dark: background.subtle.dark
    }
  },
  danger: {
    DEFAULT: feedback.error.DEFAULT,
    hover: {
      DEFAULT: colors.red['800']
    },
    /** @deprecated Unused. Removed in 2.0. */
    focus: {
      DEFAULT: colors.red['800']
    },
    disabled: {
      DEFAULT: colors.grey['50'],
      dark: background.subtle.dark
    },
    /** @deprecated Unused. Removed in 2.0. */
    selected: {
      DEFAULT: colors.grey['100'],
      dark: background.subtle.dark
    }
  }
}
