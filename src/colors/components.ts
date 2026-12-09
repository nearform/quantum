import { colors } from './base.ts'
import { accent } from './accent.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { foreground } from './foreground.ts'

export const card = {
  border: {
    DEFAULT: border.DEFAULT,
    dark: border.subtle.dark,
    hover: {
      DEFAULT: border.hover.DEFAULT,
      dark: colors.grey['400']
    }
  },
  filled: {
    DEFAULT: feedback.info.subtle.DEFAULT,
    dark: colors.brandMidnight['100']
  }
}

export const calendar = {
  selected: {
    DEFAULT: accent.DEFAULT,
    dark: colors.brandGreen['100']
  },
  range: {
    DEFAULT: colors.grey['400'],
    dark: colors.brandMidnight['80'],
    edge: {
      DEFAULT: accent.DEFAULT,
      dark: colors.blue['400']
    },
    foreground: {
      DEFAULT: foreground.DEFAULT,
      dark: foreground.dark
    }
  },
  outside: {
    DEFAULT: foreground.subtle.DEFAULT,
    dark: colors.grey['400']
  }
}

export const checkbox = {
  'selected-row': {
    DEFAULT: border.DEFAULT,
    dark: colors.grey['400']
  }
}

export const progress = {
  ring: {
    DEFAULT: 'transparent',
    dark: colors.grey['400']
  }
}

export const separator = {
  DEFAULT: colors.grey['300'],
  dark: border.subtle.dark
}

export const slider = {
  thumb: {
    disabled: {
      DEFAULT: colors.grey['700'],
      dark: colors.grey['300']
    }
  }
}

export const steps = {
  selected: {
    DEFAULT: colors.brandGreen['100'],
    dark: accent.dark
  }
}

export const stepper = {
  current: {
    DEFAULT: background.inverse.DEFAULT,
    dark: background.dark,
    foreground: {
      DEFAULT: foreground.inverse.DEFAULT,
      dark: foreground.dark
    }
  }
}

export const tabs = {
  count: {
    DEFAULT: background.DEFAULT,
    dark: background.inverse.dark,
    foreground: {
      DEFAULT: foreground.DEFAULT,
      dark: foreground.inverse.dark
    },
    border: {
      DEFAULT: border.subtle.DEFAULT,
      dark: 'transparent'
    }
  }
}
