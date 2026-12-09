import { colors } from './base.ts'

export const accent = {
  DEFAULT: colors.brandMidnight['100'],
  dark: colors.brandMidnight['10'],
  foreground: {
    DEFAULT: colors.brandMidnight['10'],
    dark: colors.brandMidnight['100']
  },
  alt: {
    DEFAULT: colors.brandMidnight['80'],
    dark: colors.grey['600']
  },
  hover: {
    DEFAULT: colors.brandMidnight['80'],
    dark: colors.brandMidnight['30']
  },
  focus: {
    DEFAULT: colors.brandMidnight['100'],
    dark: colors.grey['100']
  }
}
