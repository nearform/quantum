import { colors } from './base.ts'
import { background } from './background.ts'

const brandStatus = {
  success: '#2b7d63',
  warning: '#b45309',
  warningSubtle: '#fdf6ec',
  warningDark: '#f0b429',
  errorSubtle: '#fef1f0',
  errorDark: '#ff8177'
}

/**
 * Feedback colours named for the role they play rather than the hue they wear,
 * so a control reaches for them by what it means, not what it looks like.
 *
 * They take the brand's status colours where those clear contrast, and the
 * green, yellow, red and blue ramps where they do not. Naming them by role
 * spells the utility the variant asks for (`border-feedback-success`,
 * `text-feedback-error`) instead of one that only describes the swatch under
 * it.
 */
export const feedback = {
  success: {
    DEFAULT: brandStatus.success,
    dark: colors.brandAlt['80'],
    subtle: {
      DEFAULT: colors.brandAlt['10'],
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.green['700'],
      dark: colors.brandAlt['80']
    },
    field: {
      DEFAULT: colors.brandAlt['10'],
      dark: background.alt.dark
    },
    ring: {
      DEFAULT: colors.green['500'],
      dark: colors.green['400']
    }
  },
  warning: {
    DEFAULT: colors.yellow['300'],
    dark: brandStatus.warningDark,
    subtle: {
      DEFAULT: brandStatus.warningSubtle,
      dark: background.dark
    },
    strong: {
      DEFAULT: brandStatus.warning,
      dark: brandStatus.warningDark
    }
  },
  error: {
    DEFAULT: colors.red['700'],
    dark: brandStatus.errorDark,
    subtle: {
      DEFAULT: brandStatus.errorSubtle,
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.red['700'],
      dark: brandStatus.errorDark
    },
    field: {
      DEFAULT: brandStatus.errorSubtle,
      dark: background.alt.dark
    },
    ring: {
      DEFAULT: colors.red['500'],
      dark: colors.red['400']
    },
    /**
     * The invalid border of a Checkbox or Radio.
     *
     * `red-400` in dark mode: a border owes 3:1 under 1.4.11 on every surface
     * a group can sit on, and `red-400` is 5.77:1 at its worst, on dark
     * `background-alt`.
     */
    border: {
      DEFAULT: colors.red['700'],
      dark: colors.red['400']
    }
  },
  info: {
    DEFAULT: colors.blue['500'],
    dark: colors.blue['300'],
    subtle: {
      DEFAULT: colors.blue['50'],
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.blue['600'],
      dark: colors.blue['300']
    }
  }
}
