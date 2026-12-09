import defaultTheme from 'tailwindcss/defaultTheme'
import animations from './animations/index.ts'
import colors from './colors/index.ts'

/**
 * The Quantum design tokens, in Tailwind's JS theme shape.
 *
 * This is the source of truth for the token *values*. Two consumers read it:
 *
 * - `scripts/theme-css.ts` renders it into the native v4 `@theme` block committed at
 *   `src/quantum.css`, which is what `src/global.css` and `.storybook/global.css`
 *   compile against. `__tests__/theme-css.test.ts` fails if the committed CSS
 *   drifts from this object; `npm run build:theme` regenerates it.
 * - `src/tailwind-plugin.ts` hands it to consumers whose Tailwind build loads a
 *   JS plugin, where there is no CSS entrypoint of ours to carry an `@theme`.
 *
 * It cannot be CSS-only: `src/colors` is re-exported from the package root, so
 * the token objects are public API regardless of what the stylesheet does.
 *
 * `colors`, `boxShadow`, `fontFamily` and `strokeWidth` sit outside `extend`, so
 * they *replace* Tailwind's defaults rather than merging with them. `@theme`
 * merges by default, which is why `scripts/theme-css.ts` emits a `--<namespace>-*:
 * initial` reset for each of these four before listing the tokens.
 */
export default {
  colors,
  boxShadow: {
    sm: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
    DEFAULT: '0px 1px 2px -1px rgba(0, 0, 0, 0.05)',
    md: '0px 2px 4px -2px rgba(0, 0, 0, 0.05)',
    lg: '0px 4px 6px 0px rgba(0, 0, 0, 0.05)',
    xl: '0px 20px 25px -5px rgba(0, 0, 0, 0.05)',
    '2xl': '0px 25px 50px -12px rgba(0, 0, 0, 0.05)',
    /** @deprecated Unused by any component. Removed in 2.0. */
    blue: '0px 0px 0px 4px var(--color-blue-400, #76A9FA)',
    /** @deprecated Use `shadow-focus-error`. Removed in 2.0. */
    red: '0px 0px 0px 4px var(--color-feedback-error-ring, #F05252)',
    /** @deprecated Use `shadow-focus-success`. Removed in 2.0. */
    green: '0px 0px 0px 4px var(--color-feedback-success-ring, #0E9F6E)',
    /** @deprecated Use the `focus-ring` utility or `shadow-focus`. Removed in 2.0. */
    brandGreen:
      '0px 0px 0px 4px var(--color-brandGreen-100, #03e5a4), 0px 0px 0px 6px var(--quantum-focus-ring, var(--color-brandMidnight-100, #000e38))',
    /** @deprecated Use the `focus-ring` utility. Removed in 2.0. */
    brandGreen10: '0px 0px 0px 4px var(--color-brandGreen-10, #e5fcf5)',
    focus:
      '0px 0px 0px 4px var(--color-brandGreen-100, #03e5a4), 0px 0px 0px 6px var(--quantum-focus-ring, var(--color-brandMidnight-100, #000e38))',
    'focus-error': '0px 0px 0px 4px var(--color-feedback-error-ring, #F05252)',
    'focus-success':
      '0px 0px 0px 4px var(--color-feedback-success-ring, #0E9F6E)',
    raised: '0px 2px 10px 0px rgba(0, 0, 0, 0.05)',
    overlay:
      '0px 4px 6px -1px rgba(0, 0, 0, 0.08), 0px 10px 15px -3px rgba(0, 0, 0, 0.08)',
    none: '0px 0px'
  },
  fontFamily: {
    /**
     * A consumer's own Inter comes first: Google Fonts and a local install
     * register `'Inter'`, `@fontsource-variable/inter` registers
     * `'Inter Variable'`. `'Quantum Inter'` is the copy bundled in
     * `src/fonts.css`, which browsers only download when neither exists. See
     * "Loading the typeface" in docs/theming.md.
     */
    sans: [
      "'Inter'",
      "'Inter Variable'",
      "'Quantum Inter'",
      ...defaultTheme.fontFamily.sans
    ],
    mono: defaultTheme.fontFamily.mono
  },
  strokeWidth: {
    0: '0px',
    1: '1px',
    2: '2px',
    3: '4px',
    4: '6px'
  },
  extend: {
    zIndex: {
      overlay: '50',
      toast: '100'
    },
    keyframes: animations.keyframes,
    animation: animations.animation
  }
}
