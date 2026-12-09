import { colors } from './base.ts'
import { background } from './background.ts'

/**
 * Feedback colours named for the role they play rather than the hue they wear,
 * so a control reaches for them by what it means, not what it looks like.
 *
 * `success`, `warning`, `danger`, `error` and `info` map to the green, yellow,
 * orange, red and blue ramps respectively. Renaming them spells the utility the
 * variant asks for (`border-feedback-success`, `text-feedback-error`) instead
 * of one that only describes the swatch under it.
 */
export const feedback = {
  success: {
    DEFAULT: colors.green['500'],
    dark: colors.green['300'],
    subtle: {
      DEFAULT: colors.green['50'],
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.green['700'],
      dark: colors.green['300']
    }
  },
  warning: {
    DEFAULT: colors.yellow['300'],
    dark: colors.yellow['300'],
    subtle: {
      DEFAULT: colors.yellow['50'],
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.yellow['600'],
      dark: colors.yellow['300']
    }
  },
  danger: {
    DEFAULT: colors.orange['400'],
    dark: colors.orange['300']
  },
  error: {
    DEFAULT: colors.red['700'],
    dark: colors.red['300'],
    subtle: {
      DEFAULT: colors.red['50'],
      dark: background.dark
    },
    strong: {
      DEFAULT: colors.red['700'],
      dark: colors.red['300']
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
