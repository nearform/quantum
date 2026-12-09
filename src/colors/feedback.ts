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
    },
    field: {
      DEFAULT: colors.green['50'],
      dark: background.alt.dark
    },
    ring: {
      DEFAULT: colors.green['500'],
      dark: colors.green['400']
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
  /** @deprecated Unused. Removed in 2.0. */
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
    },
    field: {
      DEFAULT: colors.red['50'],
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
     * a group can sit on. Not `feedback-error`'s dark `red-300`, which text
     * takes because it owes 4.5:1 -- at 20px across, that weight reads as
     * pale grey rather than as red, and the border's whole job is to say
     * "this one". `red-400` is 4.14:1 at its worst, which is the dark surface
     * a card puts under it.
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
