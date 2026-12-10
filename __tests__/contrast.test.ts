import { describe, expect, it } from '@jest/globals'

import { accent } from '../src/colors/accent'
import palette from '../src/colors'
import { colors } from '../src/colors/base'
import { background } from '../src/colors/background'
import { border } from '../src/colors/border'
import { button } from '../src/colors/button'
import { feedback } from '../src/colors/feedback'
import { foreground } from '../src/colors/foreground'
import baseStyles, { DARK_THEME, LIGHT_THEME } from '../src/tailwind-base'
import { severityIcons, type Severity } from '../src/lib/severity'
import theme from '../src/theme'

/**
 * WCAG 2.x relative luminance and contrast ratio.
 *
 * The same arithmetic axe runs, reimplemented here because the axe gate only
 * sees the pairs a story happens to render. A token pair that no story puts on
 * screen — `foreground-muted` on `background-subtle`, say — can drop below AA
 * and leave the whole suite green, so the palette is checked at the source as
 * well as at the render.
 */
const luminance = (hex: string) => {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map(c => c + c)
          .join('')
      : value

  const [r, g, b] = [0, 2, 4]
    .map(i => parseInt(full.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrastRatio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const AA_TEXT = 4.5
const AA_NON_TEXT = 3

/** Rounded the way a report states a ratio, so a failure message is readable. */
const ratioOf = (fg: string, bg: string) =>
  Math.round(contrastRatio(fg, bg) * 100) / 100

const SURFACES = {
  light: {
    background: background.DEFAULT,
    'background-alt': background.alt.DEFAULT,
    'background-subtle': background.subtle.DEFAULT,
    'background-surface': background.surface.DEFAULT
  },
  dark: {
    background: background.dark,
    'background-alt': background.alt.dark,
    'background-subtle': background.subtle.dark,
    'background-surface': background.surface.dark
  }
} as const

const surfaceCases = (mode: keyof typeof SURFACES) =>
  Object.entries(SURFACES[mode]).map(
    ([name, value]) => [`${name} in ${mode} mode`, value] as const
  )

describe('body-text tokens against every surface', () => {
  describe.each([
    ['foreground', foreground.DEFAULT, foreground.dark],
    ['foreground-muted', foreground.muted.DEFAULT, foreground.muted.dark]
  ])('%s', (_token, light, dark) => {
    it.each(surfaceCases('light'))('clears AA on %s', (_name, surface) => {
      expect(ratioOf(light, surface)).toBeGreaterThanOrEqual(AA_TEXT)
    })

    it.each(surfaceCases('dark'))('clears AA on %s', (_name, surface) => {
      expect(ratioOf(dark, surface)).toBeGreaterThanOrEqual(AA_TEXT)
    })
  })

  it.each([
    ['light', foreground.inverse.DEFAULT, background.inverse.DEFAULT],
    ['dark', foreground.inverse.dark, background.inverse.dark]
  ])(
    'clears AA for foreground-inverse on background-inverse in %s mode',
    (_mode, fg, bg) => {
      expect(ratioOf(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT)
    }
  )
})

/**
 * `foreground-subtle` is deliberately not a body-text token: it is 4.39:1 on
 * `background-alt`, and darkening it again would land it on `grey-600` and
 * collapse it into `foreground-muted`. What it owes instead is the 3:1 of
 * 1.4.11, for Switch's track and StepsIndicator's dots — and, as a floor rather
 * than a requirement, for the disabled control text 1.4.3 exempts.
 *
 * Only the two surfaces it is rendered on are checked. It is 2.13:1 on
 * dark `background-alt` and does not belong there at all — that gap is what
 * scopes the token, so holding the whole of `background` to 3:1 would be
 * asserting a rule the palette does not keep. The dark pairing it does keep has
 * almost no room (3.01:1), which is the point: a nudge to either end of it is a
 * decision, not a detail.
 */
describe('foreground-subtle as a non-text token', () => {
  it.each([
    ['light', foreground.subtle.DEFAULT, SURFACES.light],
    ['dark', foreground.subtle.dark, SURFACES.dark]
  ])(
    'stays distinguishable on the surfaces it is rendered on in %s mode',
    (_mode, fg, mode) => {
      // Switch's track and StepsIndicator's dots sit on the page itself;
      // disabled Button, ButtonGroup and Chip text sits on `background-subtle`.
      for (const surface of [mode.background, mode['background-subtle']]) {
        expect(ratioOf(fg, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
      }
    }
  )

  // The obvious way to make it clear AA is to darken it to `grey-600`, at which
  // point there is one token wearing two names.
  it('stays lighter than foreground-muted', () => {
    expect(luminance(foreground.subtle.DEFAULT)).toBeGreaterThan(
      luminance(foreground.muted.DEFAULT)
    )
  })
})

describe('Calendar outside-month days', () => {
  it.each([
    ['light', colors.grey['500'], background.surface.DEFAULT],
    ['dark', colors.grey['400'], background.surface.dark]
  ])('clear AA on the calendar surface in %s mode', (_mode, fg, surface) => {
    expect(ratioOf(fg, surface)).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

/**
 * A hue's `-600` on its own `-100` is the usual chip or badge pairing, and it
 * clears AA on most ramps but not all. The failures are recorded rather than
 * fixed — the ramps are shared with every other use of the colour — so the
 * contract worth holding is that the set does not grow silently, and that the
 * weight the docs send people to instead still works.
 */
describe('a -600 foreground on a -100 background', () => {
  const ramps = Object.entries(colors).filter(
    ([, shades]) => '100' in shades && '600' in shades
  ) as [string, Record<string, string>][]

  it('fails AA on exactly the ramps the palette docs call out', () => {
    const failing = ramps
      .filter(([, shades]) => ratioOf(shades['600'], shades['100']) < AA_TEXT)
      .map(([name]) => name)

    expect(failing.sort()).toEqual(['blue', 'orange', 'pink', 'red'])
  })

  /**
   * The rebrand proposes `#166BFF` for `blue-700` (nearform/quantum#929). It is
   * not carried here: its luminance is 0.179 against `blue-600`'s 0.152, so it
   * is the lighter of the two and `-700` stops being a dark weight at all. On
   * `blue-100` it is 3.92:1, where the current value is 5.29:1. That is not an
   * exception this assertion can absorb — excepting `blue` would leave the ramp
   * with no readable weight on its own `-100`, which is the thing the test
   * exists to guarantee. Moving the value to a lighter stop, or restating the
   * pairing the docs send people to, is a design call rather than a test edit.
   */
  it('clears AA at -700 on every ramp but pink, which needs -800', () => {
    const short = ramps
      .map(([name, shades]) => {
        const weight = name === 'pink' ? '800' : '700'
        return { name, weight, ratio: ratioOf(shades[weight], shades['100']) }
      })
      .filter(({ ratio }) => ratio < AA_TEXT)

    expect(short).toEqual([])
  })
})

describe('feedback descriptors in dark mode', () => {
  const descriptors = Object.entries(feedback)

  it.each(descriptors)('%s has a dark half', (_name, descriptor) => {
    expect(descriptor).toHaveProperty('dark')
  })

  it.each(
    descriptors.flatMap(([name, descriptor]) =>
      surfaceCases('dark').map(
        ([surface, hex]) =>
          [`${name} on ${surface}`, descriptor.dark, hex] as const
      )
    )
  )('clears AA for %s', (_case, token, surface) => {
    expect(ratioOf(token, surface)).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

/**
 * A control's edge is what WCAG 1.4.11 holds to 3:1. In dark mode Checkbox,
 * Radio, a secondary Button and the outline of Input, Textarea and Select
 * all draw dark `border`, and a hovered secondary Button draws its hover.
 *
 * Checked Checkbox and Radio also fill with dark `border` under a
 * `foreground-inverse` tick or dot, so the token cannot simply be lightened
 * until the edge is comfortable: the glyph drawn on it is held here too.
 *
 * dark `background-alt` is left out of the sweep: it is the fill of an
 * unchecked box and of a field. It is also a selected table row, where a
 * Checkbox lifts its edge to `grey-400`, held below.
 */
describe('control edges in dark mode', () => {
  const surfaces = surfaceCases('dark').filter(
    ([name]) => !name.startsWith('background-alt')
  )

  it.each(surfaces)('keeps the dark border at 3:1 on %s', (_name, surface) => {
    expect(ratioOf(border.dark, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  it.each(surfaces)(
    'keeps the hovered border at 3:1 on %s',
    (_name, surface) => {
      expect(ratioOf(border.hover.dark, surface)).toBeGreaterThanOrEqual(
        AA_NON_TEXT
      )
    }
  )

  it('strengthens the edge on hover rather than fading it', () => {
    expect(ratioOf(border.hover.dark, background.surface.dark)).toBeGreaterThan(
      ratioOf(border.dark, background.surface.dark)
    )
  })

  it('changes the edge on hover enough to see', () => {
    expect(ratioOf(border.hover.dark, border.dark)).toBeGreaterThanOrEqual(1.5)
  })

  it('keeps a Checkbox edge at 3:1 on a selected table row', () => {
    expect(
      ratioOf(colors.grey['400'], background.alt.dark)
    ).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  it('keeps the checked tick and dot clear of the fill they are drawn on', () => {
    expect(
      ratioOf(foreground.inverse.DEFAULT, border.dark)
    ).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })
})

/**
 * In light mode the same controls draw `border`, the page is `background-alt`,
 * and the checked tick and dot are drawn on `border` too.
 */
describe('control edges in light mode', () => {
  it.each(surfaceCases('light'))(
    'keeps border at 3:1 on %s',
    (_name, surface) => {
      expect(ratioOf(border.DEFAULT, surface)).toBeGreaterThanOrEqual(
        AA_NON_TEXT
      )
    }
  )

  it.each(surfaceCases('light'))(
    'keeps the hovered border at 3:1 on %s',
    (_name, surface) => {
      expect(ratioOf(border.hover.DEFAULT, surface)).toBeGreaterThanOrEqual(
        AA_NON_TEXT
      )
    }
  )

  it('strengthens the edge on hover rather than fading it', () => {
    expect(ratioOf(border.hover.DEFAULT, background.DEFAULT)).toBeGreaterThan(
      ratioOf(border.DEFAULT, background.DEFAULT)
    )
  })

  it('changes the edge on hover enough to see', () => {
    expect(
      ratioOf(border.hover.DEFAULT, border.DEFAULT)
    ).toBeGreaterThanOrEqual(1.5)
  })

  it('keeps the checked tick and dot clear of the fill they are drawn on', () => {
    expect(
      ratioOf(foreground.inverse.DEFAULT, border.DEFAULT)
    ).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })
})

describe('the ProgressBar track and fill', () => {
  const track = colors.grey['500']
  const darkOutline = colors.grey['400']

  describe.each([
    ['light', accent.DEFAULT, surfaceCases('light')],
    ['dark', accent.dark, surfaceCases('dark')]
  ] as const)('in %s mode', (_mode, fill, surfaces) => {
    it.each(surfaces)('keeps the fill at 3:1 on %s', (_name, surface) => {
      expect(ratioOf(fill, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    })

    it('keeps the fill at 3:1 on the track', () => {
      expect(ratioOf(fill, track)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    })
  })

  it.each(surfaceCases('light'))(
    'keeps the light track at 3:1 on %s',
    (_name, surface) => {
      expect(ratioOf(track, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    }
  )

  it.each(surfaceCases('dark'))(
    'keeps the dark track outline at 3:1 on %s',
    (_name, surface) => {
      expect(ratioOf(darkOutline, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    }
  )
})

describe('disabled success and danger Buttons in dark mode', () => {
  it.each([
    ['success', button.success.disabled],
    ['danger', button.danger.disabled]
  ])('disables %s onto a dark surface', (_variant, disabled) => {
    expect(disabled.dark).toBe(background.subtle.dark)
    expect(
      ratioOf(foreground.subtle.dark, disabled.dark)
    ).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })
})

/**
 * Elevation, which is a relationship between two tokens rather than a property
 * of either.
 *
 * The page is `background-alt` in light and `background` in dark, so a
 * container painted `background` is a step off the page in one mode and the
 * page itself in the other. That is not a contrast failure - nothing here
 * carries text - so none of the sweeps above can see it, and it is why
 * `background-surface` exists.
 */
describe('a surface is distinguishable from the page it sits on', () => {
  const PAGE = {
    light: background.alt.DEFAULT,
    dark: background.dark
  } as const

  const SURFACE = {
    light: background.surface.DEFAULT,
    dark: background.surface.dark
  } as const

  // Deliberately low: these are adjacent greys, and the point is that the step
  // exists at all. `background` in dark mode scores exactly 1.00 here.
  const MIN_STEP = 1.05

  it.each(['light', 'dark'] as const)(
    'raises a surface off the page in %s mode',
    mode => {
      expect(ratioOf(SURFACE[mode], PAGE[mode])).toBeGreaterThanOrEqual(
        MIN_STEP
      )
    }
  )

  it.each(['light', 'dark'] as const)(
    'keeps the subtle step above the surface in %s mode',
    mode => {
      const subtle =
        mode === 'light' ? background.subtle.DEFAULT : background.subtle.dark

      expect(ratioOf(subtle, SURFACE[mode])).toBeGreaterThanOrEqual(MIN_STEP)
    }
  )

  it('leaves the selected row clear of the subtle step in dark mode', () => {
    // `alt` is the selected row; `subtle` is the header and the zebra stripe.
    // Widening the header step to `alt` instead of raising the surface would
    // have collapsed those two.
    expect(
      ratioOf(background.alt.dark, background.subtle.dark)
    ).toBeGreaterThanOrEqual(MIN_STEP)
  })
})

describe('the focus indicator', () => {
  const ring = {
    light: colors.brand[100],
    dark: palette.white.DEFAULT
  } as const

  it('draws the contrast ring from brand-100 and white', () => {
    const block = (selector: string) =>
      (baseStyles as unknown as Record<string, Record<string, string>>)[
        selector
      ]

    expect(block(LIGHT_THEME)['--color-focus-ring-edge']).toBe(ring.light)
    expect(block(DARK_THEME)['--color-focus-ring-edge']).toBe(ring.dark)
  })

  it('keeps the brand green halo inside the contrast ring', () => {
    expect(theme.boxShadow.focus).toBe(
      `0px 0px 0px 4px var(--color-focus-ring-halo, ${colors.brandAlt[100]}), 0px 0px 0px 6px var(--color-focus-ring-edge, ${ring.light})`
    )
  })

  it.each(['light', 'dark'] as const)(
    'clears 3:1 on every surface in %s mode',
    mode => {
      for (const [, surface] of surfaceCases(mode)) {
        expect(ratioOf(ring[mode], surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
      }
    }
  )

  it.each(surfaceCases('dark'))(
    'clears 3:1 with the dark mode halo on %s',
    (_name, surface) => {
      expect(ratioOf(colors.brandAlt[10], surface)).toBeGreaterThanOrEqual(
        AA_NON_TEXT
      )
    }
  )
})

describe('severity icons on the surfaces they are drawn on', () => {
  const resolveColour = (name: string, mode: 'light' | 'dark') => {
    let node: unknown = theme.colors
    for (const part of name.split('-')) {
      node = (node as Record<string, unknown>)[part]
    }
    if (typeof node === 'string') return node
    const pair = node as { DEFAULT: string; dark?: string }
    return mode === 'dark' && pair.dark ? pair.dark : pair.DEFAULT
  }

  const iconColour = (severity: Severity, mode: 'light' | 'dark') => {
    const classes = severityIcons[severity].className.split(' ')
    const light = classes.find(c => c.startsWith('text-'))!
    const dark = classes.find(c => c.startsWith('dark:text-'))
    const cls = mode === 'dark' && dark ? dark.slice('dark:'.length) : light
    return resolveColour(cls.slice('text-'.length), mode)
  }

  const SURFACES_BY_COMPONENT: Record<
    'Toast' | 'Notice',
    Record<Severity, { light: string; dark: string }>
  > = {
    Toast: {
      info: { light: colors.blue['50'], dark: background.dark },
      success: { light: colors.green['50'], dark: background.dark },
      warning: { light: colors.yellow['50'], dark: background.dark },
      error: { light: colors.red['50'], dark: background.dark }
    },
    Notice: {
      info: { light: background.DEFAULT, dark: background.dark },
      success: { light: background.DEFAULT, dark: background.dark },
      warning: { light: background.DEFAULT, dark: background.dark },
      error: { light: background.DEFAULT, dark: background.dark }
    }
  }

  const cases = Object.entries(SURFACES_BY_COMPONENT).flatMap(
    ([component, bySeverity]) =>
      Object.entries(bySeverity).flatMap(([severity, surface]) =>
        (['light', 'dark'] as const).map(
          mode =>
            [
              `${component} ${severity} in ${mode} mode`,
              iconColour(severity as Severity, mode),
              surface[mode]
            ] as const
        )
      )
  )

  it.each(cases)('clears 3:1 for %s', (_case, icon, surface) => {
    expect(ratioOf(icon, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
  })

  it.each([
    ['light', foreground.inverse.DEFAULT, foreground.DEFAULT],
    ['dark', foreground.inverse.dark, foreground.dark]
  ])(
    'clears 3:1 for filled Notice icons in %s mode',
    (_mode, icon, surface) => {
      expect(ratioOf(icon, surface)).toBeGreaterThanOrEqual(AA_NON_TEXT)
    }
  )
})

describe('success, warning and danger Button fills', () => {
  const variants = ['success', 'warning', 'danger'] as const
  const cases = variants.flatMap(variant =>
    (['DEFAULT', 'dark'] as const).flatMap(mode => {
      const tokens = button[variant]
      const text = tokens.foreground[mode]
      return [
        [variant, mode, 'rest', text, tokens[mode]],
        [variant, mode, 'hover', text, tokens.hover[mode]],
        ...('focus' in tokens
          ? [[variant, mode, 'focus', text, tokens.focus[mode]]]
          : [])
      ] as [string, string, string, string, string][]
    })
  )

  it.each(cases)(
    'keeps %s text at AA on its %s %s fill',
    (_variant, _mode, _state, text, fill) => {
      expect(ratioOf(text, fill)).toBeGreaterThanOrEqual(AA_TEXT)
    }
  )

  it.each(variants)(
    'gives %s a hover that differs from rest in both modes',
    variant => {
      expect(button[variant].hover.DEFAULT).not.toBe(button[variant].DEFAULT)
      expect(button[variant].hover.dark).not.toBe(button[variant].dark)
    }
  )
})
