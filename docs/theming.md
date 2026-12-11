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

Your declaration is unlayered and ours is in a layer, so yours wins, and every
utility that reads the token follows it — `bg-accent`, `[&>*:focus]:bg-accent`
and the rest. That includes our dark theme: unlayered beats layered whatever
the selector, so a token set on plain `:root` applies in dark mode too, and it
doesn't reach a nested light pane either. For anything that should differ
between themes, scope it to the theme instead; see
[Overriding a token in one theme](#overriding-a-token-in-one-theme).

The focus and field-state rings read the colour tokens where they are drawn, so
redeclaring `--color-focus-ring-halo` recolours the focus ring's halo and
`--color-focus-ring-edge` its outer edge, on `:root`, in a theme's block or on
any element.

The ring itself is the `focus-ring` utility: a 4px `--color-focus-ring-halo`
halo, brand green in both themes, with a 2px `--color-focus-ring-edge` outer edge, navy in the light theme and white in
the dark one. Apply it
with the state you want, such as `focus-visible:focus-ring` on a control or
`focus-within:focus-ring` on a wrapper, to match our components in your own.
It draws `shadow-focus`. An invalid or valid field swaps it for
`shadow-focus-error` or `shadow-focus-success`, a 4px ring in
`--color-feedback-error-ring` or `--color-feedback-success-ring`.

Draw the ring with these utilities (or `@apply focus-ring` in your own CSS),
not with `box-shadow: var(--shadow-focus)`. The utilities carry the shadow's
value, so its colours are looked up on the focused element. The
`--shadow-focus` variable is declared on `:root`, and a `var()` inside a custom
property is resolved where it is declared, so it keeps the `:root` colours and
ignores a theme or nested override.

The variable name is the token name with its namespace in front:
`--color-accent`, `--color-foreground-muted`, `--shadow-focus`,
`--font-sans`, `--font-mono`, `--stroke-width-2`, `--animate-slideDown`. The same names are
available as JS objects — `import { colors } from '@nearform/quantum'`.

Only tokens our components actually use are emitted, so redeclaring one we do
not reference has no effect; there is no utility reading it either way.

On the
[Tailwind routes](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs)
the plugin hands your build a JS theme. Every colour token in
[the theme contract](#the-theme-contract) reaches your build as a variable with
its default, such as `var(--color-accent, #000e38)`, so it can be overridden at
runtime the same way. Fonts and shadows are inlined, as the contract notes. The
raw palettes (`grey-*`, `brandAlt-*` …) are inlined
as plain values and are not CSS variables on either route: change them in your
own `@theme` block or Tailwind config instead.

## Themes

A theme is a block of token values selected by a `data-theme` attribute, usually
on `<html>`. Quantum ships two:

```css
[data-theme='light'] { /* our light values */ }
[data-theme='dark']  { /* our dark values */ }
```

The semantic and component tokens take their value from whichever theme the
nearest `data-theme` ancestor names, so `bg-accent`, `text-foreground` and
`border-border` are already right in every theme, and Quantum's components carry
no `dark:` classes at all. A test fails if one is added to `src/components` or
`src/lib`. The raw palettes (`grey-*`, `blue-*`, `brand-*` …) do not
switch. A page with no `data-theme` anywhere gets the light values from `:root`.

Each block also sets `color-scheme` (`light` or `dark`), so the browser draws
native scrollbars, date pickers, select menus and other form controls to match.
Quantum leaves `:root` alone, so a page without a theme keeps its own
`color-scheme`.

Themes nest: `data-theme="light"` on a wrapper inside a dark page gives that
wrapper the light values, for a light pane next to a dark one.

### Paint the page yourself

A theme switches tokens, not the page. The theme blocks set colour variables
and `color-scheme` only, and Quantum doesn't style `<html>` or `<body>`, so the
page keeps the browser's default background and text colour, never the theme's
`background` and `foreground`. Components that colour their text but paint no
background of their own, such as Label, Breadcrumb and Stats, then sit on
whatever the browser drew: on a white page, the dark theme's light text is
barely readable.

Apply the theme's colours to `<body>` (or your app's root element):

```html
<html data-theme="dark">
  <body class="bg-background text-foreground">
```

Do the same on each nested pane. Without it, the pane gets the new tokens but
keeps the text colour it inherits from the page and has no background of its
own:

```html
<div data-theme="light" class="bg-background text-foreground">
```

Quantum leaves this to you rather than adding a `body` rule, so it doesn't fight
your app's own page colours.

That includes overlays. Popover, Select, SortAndShow, the SplitButton menu, the
DateInput calendar and Modal render at the end of `<body>`, outside the pane
they were opened from, so each one copies the nearest `data-theme` around its
trigger onto its portalled element when it opens. An overlay with no trigger,
such as a Modal opened through `open` or `defaultOpen`, takes the theme from
where its content is declared instead. A Select in
`<aside data-theme="dark">` on a light page opens a dark listbox, and a Popover
inside `data-theme="ocean-light"` opens in Ocean light. The copy is skipped when
the overlay would get the same theme from `<body>` anyway, so a page-wide theme
switch still reaches an open overlay. Set `data-theme` on the content yourself
(`<PopoverContent data-theme="dark">`) to override it.

### Overriding a token in one theme

Because nothing in a component asks for a theme by name, overriding a token in a
theme's block restyles every component that uses it. Scope each override to the
theme it belongs to:

```css
:root:not([data-theme]),
[data-theme='light'] {
  --color-accent: #123456;
  --color-focus-ring-edge: #123456;
}

[data-theme='dark'] {
  --color-accent: #abcdef;
}
```

Each selector matches its own theme only, so:

- the light value stays out of dark mode, and a token you only set for light
  keeps our dark value;
- a light pane inside a dark page, `<div data-theme="light">`, gets your light
  value, because the pane matches `[data-theme='light']` itself;
- `:root:not([data-theme])` covers a page that has no theme set at all. If
  `themeInitScript` or your server always puts `data-theme` on `<html>`, you can
  drop it.

Don't write the light override on plain `:root` or `:root, [data-theme='light']`.
`:root` is `<html>` whichever theme it is in, so the light value is applied there
in dark mode too, and it only stays out if a dark override for the same token
happens to come later in your CSS.

### The highlight colour

`--color-highlight` is the brand colour for selected and current states, and
`--color-highlight-foreground` the text drawn on it. The selected Card edge,
the current StepsIndicator dot and the selected Calendar days, including the
two ends of a range, follow it, so setting it alone recolours all of them:

```css
[data-theme='light'] {
  --color-highlight: #0e7c66;
  --color-highlight-foreground: #ffffff;
}
```

They follow it through `--color-card-selected`, `--color-steps-selected`,
`--color-calendar-selected` and `--color-calendar-range-edge`, which every
`data-theme` block declares as `var(--color-highlight)`. Set one of those as
well only when that component should differ.

The focus ring doesn't follow it. Its halo is `--color-focus-ring-halo`, so a
theme can give focus a different colour from selection, as a high-contrast
theme might.

### Adding your own theme

A theme of your own, such as a client brand or a high-contrast mode, is one
more block under a name of your choosing. See
[Creating a theme](#creating-a-theme) for a complete example and how to select
it, open in it and check it.

For a light and dark pair, give `ThemeToggle` the pair and it switches between
its halves:

```jsx
<ThemeToggle light="ocean-light" dark="ocean-dark" />
```

The theme doesn't define a `dark` variant. To use `dark:` classes in your own
code, see
[Tailwind setup](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs#dark-mode).

### Moving from 1.x

The
[upgrade guide](https://nearform.github.io/quantum/?path=/docs/guides-upgrading-to-2-0--docs)
covers everything that changes in 2.0. For theming, 2.0 removes what 1.x
deprecated:

- **The `.dark` and `.light` classes.** Themes are selected by `data-theme`
  alone. The classes no longer switch anything, and `setTheme`, `ThemeToggle`
  and `themeInitScript` no longer add, remove or watch them. Put
  `data-theme="dark"` where you had `class="dark"`, or call `setTheme('dark')`.
  `followDarkClass` is gone with them.
- **The `-dark` tokens.** `bg-accent-dark`, `--color-accent-dark` and the rest
  are gone. Write `bg-accent`, which takes the dark value in the dark theme,
  and move a `--color-accent-dark` override into a `[data-theme='dark']` block
  as `--color-accent`. The `colors` JS export keeps each token's `dark` value.
- **Unused tokens.** `accent-hover`, `accent-focus`, `feedback-danger`,
  `button-danger-focus`, `button-secondary-border-focus` and the `-selected`
  button tokens (`button-primary-selected`, `button-secondary-border-selected`,
  `button-tertiary-selected`, `button-success-selected`,
  `button-warning-selected`, `button-danger-selected`) are gone. No component
  used them.
- **Shadows.** `shadow-blue` is gone, and so is `shadow-brandGreen10`: use the
  `focus-ring` utility in its place.
- **The focus ring halo.** The halo reads `--color-focus-ring-halo`, not the
  palette colour `--color-brandGreen-100`. Redeclaring `--color-brandGreen-100`
  no longer moves the halo; set `--color-focus-ring-halo` instead.
- **The brand palettes.** `brandMidnight` is now `brand` and `brandGreen` is
  now `brandAlt`, so `bg-brandMidnight-100` becomes `bg-brand-100` and
  `colors.brandGreen` becomes `colors.brandAlt`. The `primary` and
  `secondary` aliases of those palettes are gone: replace `primary-N` with
  `brand-N` and `secondary-N` with `brandAlt-N`. Better still, use the
  semantic token for the role (`accent`, `accent-alt`, `focus-ring-halo` …),
  which follows the theme where a raw palette does not. `button-primary`,
  `button-secondary` and the `variant` props are unchanged.

## Creating a theme

A theme of your own, such as a client brand or a high-contrast mode, is a block
of CSS per variant, each under a name of your choosing. It uses nothing but the
tokens in [the theme contract](#the-theme-contract) and the `data-theme`
attribute, so it needs no Tailwind build and no change to Quantum.

Ocean, below, is a worked example: a teal brand with a light and a dark
variant that recolours the accent, the buttons, the focus ring and the
feedback colours. Storybook ships it next to our own themes. Pick **Ocean
light** or **Ocean dark** from the Theme menu in the toolbar to see every
component in it, and the accessibility check runs every story in all four
themes.

### Set every token

Each variant sets every token in [the theme contract](#the-theme-contract)
except the four that [follow the highlight colour](#the-highlight-colour),
and `color-scheme`, so native scrollbars, date pickers and other form controls
match. It doesn't build on our light or dark block: a token it leaves out is
inherited from the theme around it, so a page that nests Ocean inside our dark
theme would pick up our dark value for it. `themeTokens` lists the same tokens
for code, if you'd rather generate the block than write it.

Copy the block below and change the values. It is the file
`docs/themes/ocean.css` in the repository, and a test checks that it sets
every token in the contract that has no default, and nothing else.

<!-- example-theme:start -->

<!-- Copied from docs/themes/ocean.css by `npm run build:theme`. -->

```css
[data-theme='ocean-light'] {
  color-scheme: light;
  --color-foreground: #0f2a33;
  --color-foreground-muted: #3d5a63;
  --color-foreground-subtle: #58737c;
  --color-foreground-inverse: #ffffff;
  --color-background: #ffffff;
  --color-background-alt: #e3eef1;
  --color-background-subtle: #f2f8f9;
  --color-background-surface: #ffffff;
  --color-background-inverse: #0f2a33;
  --color-accent: #0b5563;
  --color-accent-foreground: #ffffff;
  --color-accent-alt: #0e6f80;
  --color-highlight: #14a3a0;
  --color-highlight-foreground: #04161b;
  --color-border: #58737c;
  --color-border-hover: #0f2a33;
  --color-border-focus: #0e6f80;
  --color-border-subtle: #c5d6db;
  --color-border-overlay: #d3e2e6;
  --color-feedback-success: #0f8a5f;
  --color-feedback-success-subtle: #effaf5;
  --color-feedback-success-strong: #05603f;
  --color-feedback-success-field: #effaf5;
  --color-feedback-success-ring: #0f8a5f;
  --color-feedback-warning: #f2b01e;
  --color-feedback-warning-subtle: #fff9e8;
  --color-feedback-warning-strong: #8a4b05;
  --color-feedback-error: #b4233c;
  --color-feedback-error-subtle: #fdf1f3;
  --color-feedback-error-strong: #b4233c;
  --color-feedback-error-field: #fdf1f3;
  --color-feedback-error-ring: #e0566c;
  --color-feedback-error-border: #b4233c;
  --color-feedback-info: #2b7fc4;
  --color-feedback-info-subtle: #f1f8fd;
  --color-feedback-info-strong: #1c5f99;
  --color-button-primary: #0b5563;
  --color-button-primary-hover: #0e6f80;
  --color-button-primary-focus: #0b5563;
  --color-button-primary-disabled: #f2f8f9;
  --color-button-secondary: #ffffff;
  --color-button-secondary-hover: #f2f8f9;
  --color-button-secondary-focus: #e3eef1;
  --color-button-secondary-disabled: #f2f8f9;
  --color-button-secondary-border: #58737c;
  --color-button-secondary-border-hover: #0f2a33;
  --color-button-secondary-border-disabled: #c5d6db;
  --color-button-separator: #c5d6db;
  --color-button-link: currentColor;
  --color-button-tertiary-hover: #f2f8f9;
  --color-button-tertiary-focus: #fff;
  --color-button-success-foreground: #fff;
  --color-button-success-disabled: #f2f8f9;
  --color-button-warning-foreground: #0f2a33;
  --color-button-warning-disabled: #f2f8f9;
  --color-button-danger-foreground: #fff;
  --color-button-danger-disabled: #f2f8f9;
  --color-disabled-fill: #f2f8f9;
  --color-disabled-border: #c5d6db;
  --color-disabled-foreground: #58737c;
  --color-card-border: #58737c;
  --color-card-border-hover: #0f2a33;
  --color-card-filled: #eef7f8;
  --color-calendar-range: #a9c3ca;
  --color-calendar-range-foreground: #0f2a33;
  --color-calendar-outside: #58737c;
  --color-chat-received: #d3e2e6;
  --color-checkbox-selected-row: #58737c;
  --color-control-indicator: #fff;
  --color-meter-stripe: rgba(255, 255, 255, 0.4);
  --color-page-header: #e3eef1;
  --color-progress-ring: transparent;
  --color-scrollbar-thumb: #d3e2e6;
  --color-separator: #c5d6db;
  --color-slider-thumb-disabled: #2d4750;
  --color-sort-and-show-hover: #d3e2e6;
  --color-stepper-current: #0b5563;
  --color-stepper-current-foreground: #ffffff;
  --color-table-border: #c5d6db;
  --color-tabs-count: #ffffff;
  --color-tabs-count-foreground: #0f2a33;
  --color-tabs-count-border: #c5d6db;
  --color-track: #58737c;
  --color-focus-ring-halo: #5ce1d6;
  --color-focus-ring-edge: #0b5563;
}

[data-theme='ocean-dark'] {
  color-scheme: dark;
  --color-foreground: #ffffff;
  --color-foreground-muted: #c3d8dd;
  --color-foreground-subtle: #7f9ea6;
  --color-foreground-inverse: #0f2a33;
  --color-background: #04161b;
  --color-background-alt: #1b3d46;
  --color-background-subtle: #0e2a32;
  --color-background-surface: #082027;
  --color-background-inverse: #ffffff;
  --color-accent: #7fe7dc;
  --color-accent-foreground: #04161b;
  --color-accent-alt: #1b3d46;
  --color-highlight: #7fe7dc;
  --color-highlight-foreground: #04161b;
  --color-border: #7f9ea6;
  --color-border-hover: #b3cbd1;
  --color-border-focus: #b3cbd1;
  --color-border-subtle: #2d5560;
  --color-border-overlay: #1b3d46;
  --color-feedback-success: #7ee2b8;
  --color-feedback-success-subtle: #04161b;
  --color-feedback-success-strong: #7ee2b8;
  --color-feedback-success-field: #1b3d46;
  --color-feedback-success-ring: #34c38f;
  --color-feedback-warning: #f6c453;
  --color-feedback-warning-subtle: #04161b;
  --color-feedback-warning-strong: #f6c453;
  --color-feedback-error: #f7b1bc;
  --color-feedback-error-subtle: #04161b;
  --color-feedback-error-strong: #f7b1bc;
  --color-feedback-error-field: #1b3d46;
  --color-feedback-error-ring: #f27d90;
  --color-feedback-error-border: #f27d90;
  --color-feedback-info: #9fcdf3;
  --color-feedback-info-subtle: #04161b;
  --color-feedback-info-strong: #9fcdf3;
  --color-button-primary: #7fe7dc;
  --color-button-primary-hover: #b5f2eb;
  --color-button-primary-focus: #7fe7dc;
  --color-button-primary-disabled: #0e2a32;
  --color-button-secondary: #082027;
  --color-button-secondary-hover: #0e2a32;
  --color-button-secondary-focus: #1b3d46;
  --color-button-secondary-disabled: #0e2a32;
  --color-button-secondary-border: #7f9ea6;
  --color-button-secondary-border-hover: #b3cbd1;
  --color-button-secondary-border-disabled: #1b3d46;
  --color-button-separator: #7f9ea6;
  --color-button-link: #ffffff;
  --color-button-tertiary-hover: #0e2a32;
  --color-button-tertiary-focus: #04161b;
  --color-button-success-foreground: #fff;
  --color-button-success-disabled: #0e2a32;
  --color-button-warning-foreground: #0f2a33;
  --color-button-warning-disabled: #0e2a32;
  --color-button-danger-foreground: #fff;
  --color-button-danger-disabled: #0e2a32;
  --color-disabled-fill: #0e2a32;
  --color-disabled-border: #1b3d46;
  --color-disabled-foreground: #7f9ea6;
  --color-card-border: #2d5560;
  --color-card-border-hover: #b3cbd1;
  --color-card-filled: #0b3440;
  --color-calendar-range: #1b3d46;
  --color-calendar-range-foreground: #ffffff;
  --color-calendar-outside: #a9c3ca;
  --color-chat-received: #1b3d46;
  --color-checkbox-selected-row: #a9c3ca;
  --color-control-indicator: #fff;
  --color-meter-stripe: rgba(255, 255, 255, 0.4);
  --color-page-header: #082027;
  --color-progress-ring: #9ca3af;
  --color-scrollbar-thumb: #d3e2e6;
  --color-separator: #2d5560;
  --color-slider-thumb-disabled: #c3d8dd;
  --color-sort-and-show-hover: #1b3d46;
  --color-stepper-current: #04161b;
  --color-stepper-current-foreground: #ffffff;
  --color-table-border: #2d5560;
  --color-tabs-count: #ffffff;
  --color-tabs-count-foreground: #0f2a33;
  --color-tabs-count-border: transparent;
  --color-track: #7f9ea6;
  --color-focus-ring-halo: #5ce1d6;
  --color-focus-ring-edge: #ffffff;
}
```

<!-- example-theme:end -->

Write it unlayered, after `@import '@nearform/quantum/global.css'`, so it wins
over our layered theme. To restyle one token in our own light or dark theme
instead, see [Overriding a token in one theme](#overriding-a-token-in-one-theme).

### Select it

Select a variant with `data-theme`, on `<html>` for the whole page or on any
element for part of it:

```html
<html data-theme="ocean-dark">
```

`setTheme(name)` switches `<html>` to a theme and stores the choice. An app
with more than two themes can build its own picker on it:

```jsx
import { setTheme } from '@nearform/quantum'

<select onChange={event => setTheme(event.target.value)}>
  <option value="ocean-light">Ocean light</option>
  <option value="ocean-dark">Ocean dark</option>
  <option value="light">Quantum light</option>
  <option value="dark">Quantum dark</option>
</select>
```

`ThemeToggle` switches between our own light and dark themes unless you give
it a pair of your own as `light` and `dark`:

```jsx
<ThemeToggle
  themes={['ocean-light', 'ocean-dark']}
  light="ocean-light"
  dark="ocean-dark"
/>
```

Clicking it then switches between `ocean-light` and `ocean-dark`, and with
nothing stored it follows the operating system into the pair, as
`createThemeInitScript` does with the same defaults. It leaves a theme it finds
on `<html>` alone when nothing is stored, so a theme applied by the init script
or rendered on the server survives it mounting. Names in `themes`, `light` and
`dark` are applied when stored, including when chosen in another tab; any
other stored value follows the operating system.

### Open in it by default

`themeInitScript` opens our light or dark theme. To open in yours, build the
script with `createThemeInitScript`, naming your variants as the defaults:

```js
import { createThemeInitScript } from '@nearform/quantum/theme-init'

const script = createThemeInitScript([], {
  light: 'ocean-light',
  dark: 'ocean-dark'
})
```

Before the first paint, it opens a stored theme if it knows the name, which is
`light`, `dark`, your defaults and any names in the first argument. Otherwise
it opens `ocean-dark` when the operating system prefers dark, and
`ocean-light` when it doesn't. Inline it as
[Opening in the right theme](#opening-in-the-right-theme) shows for
`themeInitScript`, and give `ThemeToggle` the same `light` and `dark` so it
follows the operating system into the same pair.

### Check its contrast

A theme is only as accessible as its values, and the contract can't check
them for you. Quantum's own themes meet WCAG 2.2 AA; to keep yours there, check
these pairs in both variants:

- text at 4.5:1: `foreground`, `foreground-muted` and `foreground-subtle` on
  `background`, `background-surface` and `background-subtle`;
  `accent-foreground` on `accent`; `highlight-foreground` on `highlight`; and
  the text on each Button fill;
- control edges at 3:1 against the surface they sit on: `border`, `track` and
  `feedback-error-border`, and `highlight`, which marks the selected Card and
  the current step;
- the focus ring: `--color-focus-ring-halo` or `--color-focus-ring-edge` at 3:1
  against the page, so one of the two stays visible on any fill.

Disabled text is exempt, but keep `disabled-foreground` readable.

Then run an automated check with the page in each variant. axe, through
[axe DevTools](https://www.deque.com/axe/devtools/) in the browser or
`axe-core` in your tests, reports text contrast. Quantum's Storybook does the
same for every story: it sets `data-theme` to each theme in turn and fails on
any WCAG 2.2 AA violation, in `.storybook/a11yModes.ts`. axe can't measure
edges, rings or text on images, so check those by eye or with a contrast
checker.

## The theme contract

A theme is a set of values for the tokens below, and nothing else. Quantum's
components take their colours only from these tokens, so setting all of them
in a theme's block restyles every component. A test fails if a
component paints a colour from outside the list: a raw palette class such as
`bg-grey-200`, `bg-white` or `text-black`, or an arbitrary value such as
`bg-[#123456]`. System colours under `forced-colors:` are the one exception.

These are not part of the contract and do not change between themes: the raw
palettes (`grey-*`, `brandAlt-*` …), the `shadow-sm` to `shadow-2xl` scale,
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

#### `highlight`

The brand colour for selected and current states, and the text drawn on it. The selected Card edge, the current StepsIndicator dot and the selected Calendar days follow it, so setting it alone recolours them all.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-highlight` | `#03e5a4` | `#03e5a4` |
| `--color-highlight-foreground` | `#111928` | `#111928` |

#### `border`

Control edges, dividers and overlay outlines.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-border` | `#6B7280` | `#6B7280` |
| `--color-border-hover` | `#1F2A37` | `#97a1b8` |
| `--color-border-focus` | `#0c3d60` | `#9CA3AF` |
| `--color-border-subtle` | `#D1D5DB` | `#4B5563` |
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
| `--color-button-separator` | `#D1D5DB` | `#6B7280` |
| `--color-button-link` | `currentColor` | `#FFF` |
| `--color-button-tertiary-hover` | `#F9FAFB` | `#1F2A37` |
| `--color-button-tertiary-focus` | `#FFF` | `#000E38` |
| `--color-button-success-foreground` | `#fff` | `#fff` |
| `--color-button-success-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-warning-foreground` | `#111928` | `#111928` |
| `--color-button-warning-disabled` | `#F9FAFB` | `#1F2A37` |
| `--color-button-danger-foreground` | `#fff` | `#fff` |
| `--color-button-danger-disabled` | `#F9FAFB` | `#1F2A37` |

#### `disabled`

Every disabled component: the fill, edge and text of a disabled control, and the text of a disabled tab, page, step, option or day.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-disabled-fill` | `#F9FAFB` | `#1F2A37` |
| `--color-disabled-border` | `#D1D5DB` | `#374151` |
| `--color-disabled-foreground` | `#6B7280` | `#6B7280` |

#### `card`

Card edges, the selected Card edge and the filled Card.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-card-border` | `#6B7280` | `#4B5563` |
| `--color-card-border-hover` | `#1F2A37` | `#9CA3AF` |
| `--color-card-filled` | `#F5FAFF` | `#000e38` |
| `--color-card-selected` | `var(--color-highlight)` | `var(--color-highlight)` |

#### `calendar`

Selected days, date ranges and days outside the month.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-calendar-selected` | `var(--color-highlight)` | `var(--color-highlight)` |
| `--color-calendar-range` | `#9CA3AF` | `#374151` |
| `--color-calendar-range-edge` | `var(--color-highlight)` | `var(--color-highlight)` |
| `--color-calendar-range-foreground` | `#111928` | `#FFF` |
| `--color-calendar-outside` | `#6B7280` | `#9CA3AF` |

#### `chat`

The fill of a received ChatBubble.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-chat-received` | `#E5E7EB` | `#374151` |

#### `checkbox`

The Checkbox edge inside a selected table row.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-checkbox-selected-row` | `#6B7280` | `#9CA3AF` |

#### `control`

The tick and dash on a Checkbox and the dot on a selected Radio.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-control-indicator` | `#fff` | `#fff` |

#### `meter`

The stripes on a striped Meter segment.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-meter-stripe` | `rgba(255, 255, 255, 0.4)` | `rgba(255, 255, 255, 0.4)` |

#### `page-header`

The PageHeader fill.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-page-header` | `#F3F4F6` | `#111928` |

#### `progress`

The ring around the ProgressBar track.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-progress-ring` | `transparent` | `#9CA3AF` |

#### `scrollbar`

The scrollbar thumb in Popover and Select.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-scrollbar-thumb` | `#9CA3AF` | `#E5E7EB` |

#### `separator`

The Separator line.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-separator` | `#D1D5DB` | `#4B5563` |

#### `slider`

The disabled Slider thumb.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-slider-thumb-disabled` | `#374151` | `#D1D5DB` |

#### `sort-and-show`

The SortAndShow trigger fill when hovered or open, a step darker than the PageHeader it sits in.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-sort-and-show-hover` | `#E5E7EB` | `#374151` |

#### `steps`

The current dot in StepsIndicator.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-steps-selected` | `var(--color-highlight)` | `var(--color-highlight)` |

#### `stepper`

The current step in Stepper.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-stepper-current` | `#111928` | `#000` |
| `--color-stepper-current-foreground` | `#FFF` | `#FFF` |

#### `table`

The edge of a bordered Table and the lines between divided rows.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-table-border` | `#D1D5DB` | `#4B5563` |

#### `tabs`

The count badge on a tab.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-tabs-count` | `#FFF` | `#FFF` |
| `--color-tabs-count-foreground` | `#111928` | `#111928` |
| `--color-tabs-count-border` | `#D1D5DB` | `transparent` |

#### `track`

The ProgressBar and Slider track.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-track` | `#6B7280` | `#6B7280` |

### Focus ring

The focus ring: a halo, and an outer edge that keeps it visible on any fill. Both are read where the ring is drawn, so each can be set per theme or on any element.

| Token | Light | Dark |
| --- | --- | --- |
| `--color-focus-ring-halo` | `#03e5a4` | `#03e5a4` |
| `--color-focus-ring-edge` | `#000e38` | `#fff` |

### Ring shadows

The focus ring, and the ring on an invalid or valid field that has focus. Their colours come from the focus ring tokens and from `--color-feedback-error-ring` and `--color-feedback-success-ring`.

| Token | Default |
| --- | --- |
| `--shadow-focus` | `0px 0px 0px 4px var(--color-focus-ring-halo, #03e5a4), 0px 0px 0px 6px var(--color-focus-ring-edge, #000e38)` |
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

`ThemeToggle` and `setTheme` store the chosen theme and set `data-theme` on
`<html>`, but `ThemeToggle` runs after your app renders, so on its own a dark
page opens light and then switches. `themeInitScript` closes that gap: before
the first paint, it sets `data-theme` to the stored `light` or `dark`, or to
`light` or `dark` from the operating system's preference when nothing usable
is stored. For themes of your own, build the script with
`createThemeInitScript(['ocean', 'forest'])`, which also applies those names
when they are stored, and pass `{ light, dark }` as its second argument to
open in your own themes when nothing is stored (see
[Open in it by default](#open-in-it-by-default)). Inline it at the start of the page's `<head>`, ahead of your
stylesheet.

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
attributes before React hydrates it.
