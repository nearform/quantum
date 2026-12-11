import { colors } from './base.ts'
import { background } from './background.ts'
import { border } from './border.ts'
import { feedback } from './feedback.ts'
import { foreground } from './foreground.ts'
import { followsHighlight } from './highlight.ts'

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
    dark: colors.brand['100']
  },
  selected: { ...followsHighlight }
}

export const calendar = {
  selected: { ...followsHighlight },
  range: {
    DEFAULT: colors.grey['400'],
    dark: colors.grey['700'],
    edge: { ...followsHighlight },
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

export const chat = {
  received: {
    DEFAULT: colors.grey['200'],
    dark: background.alt.dark
  }
}

export const checkbox = {
  'selected-row': {
    DEFAULT: border.DEFAULT,
    dark: colors.grey['400']
  }
}

export const control = {
  indicator: {
    DEFAULT: '#fff',
    dark: '#fff'
  }
}

export const meter = {
  stripe: {
    DEFAULT: 'rgba(255, 255, 255, 0.4)',
    dark: 'rgba(255, 255, 255, 0.4)'
  }
}

export const pageHeader = {
  DEFAULT: colors.grey['100'],
  dark: background.surface.dark
}

export const progress = {
  ring: {
    DEFAULT: 'transparent',
    dark: colors.grey['400']
  }
}

export const scrollbar = {
  thumb: {
    DEFAULT: colors.grey['400'],
    dark: colors.grey['200']
  }
}

export const separator = {
  DEFAULT: border.subtle.DEFAULT,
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

export const sortAndShow = {
  hover: {
    DEFAULT: colors.grey['200'],
    dark: background.alt.dark
  }
}

export const steps = {
  selected: { ...followsHighlight }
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

export const table = {
  border: {
    DEFAULT: colors.grey['300'],
    dark: colors.grey['600']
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

export const track = {
  DEFAULT: colors.grey['500'],
  dark: colors.grey['500']
}
