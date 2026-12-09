# Theming

## Overriding a token

`global.css` carries our theme as CSS custom properties, and the utilities
read them through `var()` rather than having the values baked in, so a token can
be restyled without a Tailwind build:

```css
@import '@nearform/quantum/global.css';

:root {
  --color-accent: #123456;
}
```

Your declaration is unlayered and ours is in the `theme` layer, so yours wins,
and every utility that reads the token follows it — `bg-accent`,
`[&>*:focus]:bg-accent` and the rest. A semantic token set on `:root` like this
applies in both modes when `.dark` sits on `<html>`; see
[Light and dark mode](#light-and-dark-mode) to give dark mode its own value. The focus and
field-state rings read the colour tokens too, so redeclaring
`--color-brandGreen-100` also recolours the focus ring. Its outer edge,
`--quantum-focus-ring`, is resolved on `:root`, so override
`--color-brandMidnight-100` there rather than on a nested element.

The ring itself is the `focus-ring` utility: a 4px `brandGreen-100` halo with a
2px outer edge that is navy in light mode and white under `.dark`. Apply it
with the state you want, such as `focus-visible:focus-ring` on a control or
`focus-within:focus-ring` on a wrapper, to match our components in your own.
It draws `shadow-focus`. An invalid or valid field swaps it for
`shadow-focus-error` or `shadow-focus-success`, a 4px ring in
`--color-feedback-error-ring` or `--color-feedback-success-ring`.

The hue-named `shadow-brandGreen`, `shadow-red` and `shadow-green` are
deprecated aliases of those three and go in 2.0, along with
`shadow-brandGreen10`.

The variable name is the token name with its namespace in front:
`--color-brandGreen-100`, `--color-foreground-muted`, `--shadow-focus`,
`--font-sans`, `--font-mono`, `--stroke-width-2`, `--animate-slideDown`. The same names are
available as JS objects — `import { colors } from '@nearform/quantum'`.

Only tokens our components actually use are emitted, so redeclaring one we do
not reference has no effect; there is no utility reading it either way.

On the
[Tailwind routes](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs)
the plugin hands your build a JS theme and your build inlines most values. The
semantic tokens (`foreground`, `background`, `accent`, `border`, `feedback`
and `button`) are the exception: the plugin hands them over as
`var(--color-accent, #000e38)`, so they can be overridden at runtime the same
way. Change the raw palettes (`grey-*`, `brandGreen-*` …) in your own `@theme`
block or Tailwind config instead.

## Light and dark mode

Dark mode is entirely the `.dark` token block. The semantic and component
tokens switch value under `.dark`, so `bg-accent`, `text-foreground` and
`border-border` are already right in both modes, and Quantum's components carry
no `dark:` classes at all. A test fails if one is added to `src/components` or
`src/lib`. The raw palettes (`grey-*`, `blue-*`, `brandMidnight-*` …) do not
switch.

Because nothing in a component asks for dark mode by name, overriding a token
inside `.dark { … }` restyles every component that uses it. The theme doesn't
define a `dark` variant either; to use `dark:` classes in your own code, see
[Tailwind setup](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs#dark-mode).

The same blocks set `color-scheme`: `dark` on `.dark` and `light` on `.light`.
The browser then draws native scrollbars, date pickers, select menus and other
form controls to match. Quantum leaves `:root` alone, so a page without either
class keeps its own `color-scheme`.

To give a token its own dark value, redeclare it under `.dark`:

```css
:root {
  --color-accent: #123456;
}

.dark {
  --color-accent: #abcdef;
}
```

A `.light` class restores the light values inside a `.dark` page, for a light
pane next to a dark one. It resets the tokens to our defaults, so if you
override a token on `:root`, override it on `:root, .light`. If your own code
uses `dark:` classes with the variant from Tailwind setup, they still match
inside `.light`, because that variant only looks for a `.dark` ancestor.

### The `-dark` tokens

Each semantic token still has a `-dark` twin (`bg-accent-dark`,
`--color-accent-dark`), which always holds the dark value. They are deprecated
and are removed in 2.0: write `bg-accent` instead of `dark:bg-accent-dark`. Until
then, `.dark` reads `--color-accent-dark` before falling back to our value, so a
`--color-accent-dark` override you already have keeps working.

## The theme contract

A theme is a set of values for the tokens below, and nothing else. Quantum's
components take their colours only from these tokens, so setting all of them,
on `:root` and under `.dark`, restyles every component. A test fails if a
component paints a colour from outside the list: a raw palette class such as
`bg-grey-200`, `bg-white` or `text-black`, or an arbitrary value such as
`bg-[#123456]`. System colours under `forced-colors:` are the one exception.

These are not part of the contract and do not change between themes: the raw
palettes (`grey-*`, `brandGreen-*` …), the `shadow-sm` to `shadow-2xl` scale,
the stroke widths, and the radius scale, which is Tailwind's own.

With `global.css`, the colour and font tokens below can be overridden at
runtime. On the Tailwind plugin routes the colour tokens can too, but your
build inlines the fonts, so set those in your own `@theme` block.

Shadows are inlined on every route: Tailwind writes a shadow's value into its
utility, so redeclaring `--shadow-focus` or `--shadow-raised` at runtime has no
effect. The colours inside them still read their tokens, so the ring shadows
follow the focus ring tokens and `--color-feedback-error-ring` and
`--color-feedback-success-ring` at runtime. To change a shadow's shape, set it
in your own `@theme` block on the Tailwind routes.

The same list is exported for code, grouped the same way as `colors`:
`themeTokens.color.accent` describes the tokens under `colors.accent`.

```js
import { themeTokens } from '@nearform/quantum'

themeTokens.color.accent.tokens.map(token => token.variable)
// ['--color-accent', '--color-accent-foreground', '--color-accent-alt']
```

<!-- theme-tokens:start -->

<!-- Generated from src/themeTokens.ts by `npm run build:theme`. -->

### Colour

#### `foreground`

Text and icons on the page and its surfaces.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-foreground` | `#111928` | `#FFF` |
| `--color-foreground-muted` | `#4B5563` | `#D1D5DB` |
| `--color-foreground-subtle` | `#6B7280` | `#6B7280` |
| `--color-foreground-inverse` | `#FFF` | `#111928` |

#### `background`

Page, surface, subtle and inverse fills.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-background` | `#FFF` | `#000` |
| `--color-background-alt` | `#F3F4F6` | `#374151` |
| `--color-background-subtle` | `#F9FAFB` | `#1F2A37` |
| `--color-background-surface` | `#FFF` | `#111928` |
| `--color-background-inverse` | `#111928` | `#FFF` |

#### `accent`

The brand emphasis fill and the text drawn on it.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-accent` | `#000e38` | `#f4f8fa` |
| `--color-accent-foreground` | `#f4f8fa` | `#000e38` |
| `--color-accent-alt` | `#0c3d60` | `#4B5563` |

#### `border`

Control edges, dividers and overlay outlines.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-border` | `#6B7280` | `#6B7280` |
| `--color-border-hover` | `#1F2A37` | `#97a1b8` |
| `--color-border-focus` | `#0c3d60` | `#9CA3AF` |
| `--color-border-subtle` | `#f4f8fa` | `#374151` |
| `--color-border-overlay` | `#E5E7EB` | `#374151` |

#### `feedback`

Success, warning, error and info: text, tints, field fills, rings and edges.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-feedback-success` | `#0E9F6E` | `#84E1BC` |
| `--color-feedback-success-subtle` | `#F3FAF7` | `#000` |
| `--color-feedback-success-strong` | `#046C4E` | `#84E1BC` |
| `--color-feedback-success-field` | `#F3FAF7` | `#374151` |
| `--color-feedback-success-ring` | `#0E9F6E` | `#31C48D` |
| `--color-feedback-warning` | `#FACA15` | `#FACA15` |
| `--color-feedback-warning-subtle` | `#FDFDEA` | `#000` |
| `--color-feedback-warning-strong` | `#9F580A` | `#FACA15` |
| `--color-feedback-error` | `#C81E1E` | `#F8B4B4` |
| `--color-feedback-error-subtle` | `#FDF2F2` | `#000` |
| `--color-feedback-error-strong` | `#C81E1E` | `#F8B4B4` |
| `--color-feedback-error-field` | `#FDF2F2` | `#374151` |
| `--color-feedback-error-ring` | `#F05252` | `#F98080` |
| `--color-feedback-error-border` | `#C81E1E` | `#F98080` |
| `--color-feedback-info` | `#3F83F8` | `#A4CAFE` |
| `--color-feedback-info-subtle` | `#F5FAFF` | `#000` |
| `--color-feedback-info-strong` | `#2165E3` | `#A4CAFE` |

#### `button`

Fill, text and edge of each Button variant at rest and in each state.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-button-primary` | `#000e38` | `#f4f8fa` |
| `--color-button-primary-hover` | `#0c3d60` | `#97a1b8` |
| `--color-button-primary-focus` | `#000e38` | `#f4f8fa` |
| `--color-button-primary-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-secondary` | `#FFF` | `#111928` |
| `--color-button-secondary-hover` | `#F9FAFB` | `#1F2A37` |
| `--color-button-secondary-focus` | `#F3F4F6` | `#374151` |
| `--color-button-secondary-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-secondary-border` | `#6B7280` | `#6B7280` |
| `--color-button-secondary-border-hover` | `#1F2A37` | `#97a1b8` |
| `--color-button-secondary-border-disabled` | `#D1D5DB` | `#374151` |
| `--color-button-separator` | `#f4f8fa` | `#6B7280` |
| `--color-button-link` | `currentColor` | `#FFF` |
| `--color-button-tertiary-hover` | `#F9FAFB` | `#1F2A37` |
| `--color-button-tertiary-focus` | `#FFF` | `#000E38` |
| `--color-button-success-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-warning-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-danger-disabled` | `#F9FAFB` | `#1F2A37` |

#### `disabled`

Every disabled component: the fill, edge and text of a disabled control, and the text of a disabled tab, page, step, option or day.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-disabled-fill` | `#F9FAFB` | `#1F2A37` |
| `--color-disabled-border` | `#D1D5DB` | `#374151` |
| `--color-disabled-foreground` | `#6B7280` | `#6B7280` |

#### `card`

Card edges and the filled Card.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-card-border` | `#6B7280` | `#374151` |
| `--color-card-border-hover` | `#1F2A37` | `#9CA3AF` |
| `--color-card-filled` | `#F5FAFF` | `#000e38` |

#### `calendar`

Selected days, date ranges and days outside the month.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-calendar-selected` | `#000e38` | `#03e5a4` |
| `--color-calendar-range` | `#9CA3AF` | `#374151` |
| `--color-calendar-range-edge` | `#000e38` | `#03e5a4` |
| `--color-calendar-range-foreground` | `#111928` | `#FFF` |
| `--color-calendar-outside` | `#6B7280` | `#9CA3AF` |

#### `checkbox`

The Checkbox edge inside a selected table row.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-checkbox-selected-row` | `#6B7280` | `#9CA3AF` |

#### `progress`

The ring around the ProgressBar track.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-progress-ring` | `transparent` | `#9CA3AF` |

#### `separator`

The Separator line.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-separator` | `#D1D5DB` | `#374151` |

#### `slider`

The disabled Slider thumb.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-slider-thumb-disabled` | `#374151` | `#D1D5DB` |

#### `steps`

The current dot in StepsIndicator.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-steps-selected` | `#03e5a4` | `#f4f8fa` |

#### `stepper`

The current step in Stepper.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-stepper-current` | `#111928` | `#000` |
| `--color-stepper-current-foreground` | `#FFF` | `#FFF` |

#### `tabs`

The count badge on a tab.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-tabs-count` | `#FFF` | `#FFF` |
| `--color-tabs-count-foreground` | `#111928` | `#111928` |
| `--color-tabs-count-border` | `#f4f8fa` | `transparent` |

### Focus ring

The focus ring: a halo, and an outer edge that keeps it visible on any fill.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-brandGreen-100` | `#03e5a4` | `#03e5a4` |
| `--quantum-focus-ring` | `#000e38` | `#fff` |

### Ring shadows

The focus ring, and the ring on an invalid or valid field that has focus. Their colours come from the focus ring tokens and from `--color-feedback-error-ring` and `--color-feedback-success-ring`.

| Token | Default |
| --- | --- |
| `--shadow-focus` | `0px 0px 0px 4px var(--color-brandGreen-100, #03e5a4), 0px 0px 0px 6px var(--quantum-focus-ring, var(--color-brandMidnight-100, #000e38))` |
| `--shadow-focus-error` | `0px 0px 0px 4px var(--color-feedback-error-ring, #F05252)` |
| `--shadow-focus-success` | `0px 0px 0px 4px var(--color-feedback-success-ring, #0E9F6E)` |

### Type and elevation

#### Fonts

Typefaces for interface text and code.

| Token | Default |
| --- | --- |
| `--font-sans` | `'Inter', 'Inter Variable', 'Quantum Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"` |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` |

#### Shadows

Elevation of raised surfaces and of overlays.

| Token | Default |
| --- | --- |
| `--shadow-raised` | `0px 2px 10px 0px rgba(0, 0, 0, 0.05)` |
| `--shadow-overlay` | `0px 4px 6px -1px rgba(0, 0, 0, 0.08), 0px 10px 15px -3px rgba(0, 0, 0, 0.08)` |

<!-- theme-tokens:end -->

## Loading the typeface

Quantum is set in [Inter](https://rsms.me/inter/). If your app already loads
Inter, Quantum uses your copy: the `font-sans` stack starts with `'Inter'`, the
family Google Fonts and a local install register, then `'Inter Variable'`, the
one `@fontsource-variable/inter` registers.

Code is set in your system's monospace font, the `font-mono` stack, so it needs
nothing loaded.

If neither exists, `global.css` falls back to a copy it ships as
`'Quantum Inter'`: the variable font, every weight from 100 to 900, served from
the package next to the stylesheet, with no third-party request. Browsers only
download it when the stack reaches it, and then only the scripts a page uses
(the Latin file is 48 kB). Your bundler resolves the font files the same way as
any other `url()` in CSS.

If you build your own stylesheet with the Tailwind plugin rather than importing
`global.css`, import the fallback on its own:

```css
@import '@nearform/quantum/fonts.css';
```

If you load Inter from Google Fonts, ask for the weight range rather than the
bare family. The bare family returns 400 only, and because `'Inter'` comes
first the browser fakes the heavier weights from it instead of using the
bundled copy:

```html
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap"
  rel="stylesheet"
/>
```

## Opening in the right theme

`ThemeToggle` stores the chosen theme and sets the `.dark` class, but it runs
after your app renders, so on its own a dark page opens light and then
switches. `themeInitScript` closes that gap: it applies the stored choice, or
the operating system's, before the first paint. Inline it at the start of the
page's `<head>`, ahead of your stylesheet.

It is published on its own as `@nearform/quantum/theme-init`, which imports
nothing, so a build config can load it without React or any component. With
Vite, inject it into `index.html`:

```js
// vite.config.js
import { defineConfig } from 'vite'
import { themeInitScript } from '@nearform/quantum/theme-init'

export default defineConfig({
  plugins: [
    {
      name: 'quantum-theme-init',
      transformIndexHtml: () => [
        { tag: 'script', children: themeInitScript, injectTo: 'head-prepend' }
      ]
    }
  ]
})
```

Where you render the `<head>` yourself, as in a Next.js root layout, import it
from the package root and inline it there:

```jsx
import { themeInitScript } from '@nearform/quantum'

;<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
  </head>
  ...
</html>
```

`suppressHydrationWarning` is there because the script changes the `<html>`
class before React hydrates it.
