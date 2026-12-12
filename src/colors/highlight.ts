import { colors } from './base.ts'

export const highlight = {
  DEFAULT: colors.brandAlt['100'],
  dark: colors.brandAlt['100'],
  foreground: {
    DEFAULT: colors.grey['900'],
    dark: colors.grey['900']
  }
}

export const followsHighlight = {
  DEFAULT: `var(--color-highlight, ${highlight.DEFAULT})`,
  dark: `var(--color-highlight, ${highlight.dark})`
}
