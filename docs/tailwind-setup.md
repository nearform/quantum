# Tailwind setup

The [README](https://github.com/nearform/quantum#readme) has the recommended
CSS-first setup. This page explains what each line of it does, covers the
JS-config routes, and lists the caveats that come with Tailwind v4.

## Requirements

**Tailwind 4.1.18 or newer is required.**

Our components use `outline-hidden` and `rounded-xs`, which only exist in v4.
On Tailwind v3 they resolve to nothing, so focus outlines are not reset and
small radii render square.

The `4.1.18` floor is not cosmetic: Tailwind versions from `4.0.0` to `4.1.17`
drop every theme key containing an uppercase letter
([tailwindlabs/tailwindcss#18114](https://github.com/tailwindlabs/tailwindcss/issues/18114)).
On those versions our `brandAlt` tokens and the `slideDown`/`slideUp`
animations vanish with no error, so focus rings and the Accordion animation
silently stop working while lowercase tokens keep resolving.

Those camelCase names are deliberate. `bg-brandAlt-100` and
`animate-slideDown` are the spellings in your markup; renaming them to v4's
idiomatic `brand-alt` would rewrite every one of those class names in every
consuming app. Raising the floor to `4.1.18` is the price of keeping them, and
it is the cheaper of the two.

**Tailwind v4 also raises the browser baseline** to Safari 16.4, Chrome 111
and Firefox 128. If you need to support anything older, stay on the previous
release of this library.

**`hover:` styles no longer apply on touch devices.** v4 gates the `hover`
variant behind `@media (hover: hover)`, which removes the sticky-hover-after-tap
behaviour v3 had. Our hover styling is heaviest in `Button` and `Pagination`.

## What the plugin does

The plugin supplies our colour, shadow, font, stroke-width and animation tokens,
and adds the reset our components apply to their own elements, through the
internal `quantum-reset` class, in the `base` layer. Nothing it adds reaches
your own elements: each component sets its own reset, font and pointer cursor,
so it looks the same with or without Tailwind's preflight.

That includes the cursor. Before 2.0 the plugin set `cursor: pointer` on every
enabled `button` and `[role="button"]` on the page, as v3's preflight did. It
now leaves your buttons alone. To keep the pointer on them, add the rule to your
own stylesheet:

```css
@layer base {
  button:not(:disabled),
  [role='button']:not(:disabled) {
    cursor: pointer;
  }
}
```

## Scanning this package

You must also point Tailwind at this package so it scans our components for the
classes they use. **The plugin does not do this for you** — earlier versions
registered the path automatically, but Tailwind v4 replaced the `content` array
with source detection, and source detection skips `node_modules` by default. If
you omit this step the build succeeds and every Quantum utility is silently
missing from the output.

## Dark mode

Dark mode is `data-theme="dark"` on a parent element, usually `<html>`, and
needs no setup. Our semantic colour tokens switch value under it on every route:
the plugin registers the theme blocks in the `base` layer and hands those
tokens to your build as `var(--color-…)` rather than as fixed values, so
`bg-background` is already right in both modes. Quantum's components carry no
`dark:` classes, so they don't depend on Tailwind's `dark` variant. See
[Themes](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs#themes).

The theme switches tokens, not the page: Quantum doesn't style `<html>` or
`<body>`, so apply `bg-background text-foreground` yourself, on `<body>` (or
your app's root) and on any nested `data-theme` pane:

```html
<html data-theme="dark">
  <body class="bg-background text-foreground">
    …
    <div data-theme="light" class="bg-background text-foreground">…</div>
```

See [Paint the page yourself](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs#paint-the-page-yourself).

If your own code uses `dark:` classes, point the variant at the same attribute.
Tailwind v4's `dark:` variant defaults to a `prefers-color-scheme` media query,
which follows the operating system rather than the theme you set:

```css
@custom-variant dark (&:is([data-theme='dark'], [data-theme='dark'] *));
```

In a JS config, the equivalent is
`darkMode: ['variant', '&:is([data-theme="dark"], [data-theme="dark"] *)']`.

A `dark:` class matches anywhere inside a dark theme, including inside a nested
`data-theme="light"` pane, because the variant only looks for a dark ancestor.

## Paths are relative to the CSS file

All the examples below assume `index.css` sits one level down from your project
root, e.g. `src/index.css`, next to a `tailwind.config.*` at the root. Both the
`@source` path and the `@config` path are resolved **relative to the CSS file**,
so adjust the `../` if your layout differs — an `@source` that points outside
the project matches nothing and reports no error.

## Tailwind v4 (CSS-first, recommended)

```css
/* src/index.css */
@import 'tailwindcss';
@plugin '@nearform/quantum/tailwind-plugin';
@source '../node_modules/@nearform/quantum';
```

## Tailwind v4 with a JS config

**The config file is inert on its own.** Unlike v3, v4 loads a JS config only
when a CSS entrypoint asks for it, so the `@config` line below is required —
without it the build succeeds and none of our tokens are emitted:

```css
/* src/index.css */
@import 'tailwindcss';
@config '../tailwind.config.mjs';
```

```js
// tailwind.config.mjs
import quantumPlugin from '@nearform/quantum/tailwind-plugin'
export default {
  //...tailwind config
  content: ['./node_modules/@nearform/quantum/dist'],
  plugins: [quantumPlugin]
}
```

### Point `content` at the directory

Point `content` at the directory, as above. The form to avoid is the one where a
`**` has to traverse _into_ `dist`:

```js
// Do not do this
content: ['./node_modules/@nearform/quantum/**/*.js']
```

Tailwind applies your `.gitignore` rules while expanding a `**` pattern, so a
`dist` entry — the default in a Vite scaffold — makes it skip the very directory
our classes live in, and every Quantum utility silently disappears from the
output. Measured against this package at Tailwind `4.1.18` and `4.3.2`, that
glob produces 4.5 kB with no `brandAlt` where the directory form produces
55 kB with it, and reports no error either way. It applies whether or not the
project is a git repository — the ignore file alone is enough.

Naming `dist` yourself avoids it, either as the bare directory above or as
`'./node_modules/@nearform/quantum/dist/**/*.js'`. The same split applies to
`@source` in the CSS-first route.

### From a CommonJS config

From a CommonJS config the plugin arrives as the `default` property, because the
CJS build uses `exports.default`. Omitting `.default` fails at build time with
`is not a function`:

```css
/* src/index.css */
@import 'tailwindcss';
@config '../tailwind.config.cjs';
```

```js
// tailwind.config.cjs
const quantumPlugin = require('@nearform/quantum/tailwind-plugin').default
module.exports = {
  //...tailwind config
  content: ['./node_modules/@nearform/quantum/dist'],
  plugins: [quantumPlugin]
}
```

## Colour classes that build to nothing

Two kinds of colour class compile without an error and emit no CSS, so the
element quietly keeps whatever colour it inherits:

- **A Tailwind hue we do not have.** On every route above our palette
  _replaces_ Tailwind's rather than adding to it. Our neutral ramp is spelt
  `grey`, so `bg-gray-100` is nothing, and there is no `amber`, `slate`,
  `zinc`, `emerald`, `cyan`, `sky`, `violet`, `rose` and so on. Use our
  semantic tokens (`foreground-muted`, `background-subtle`, `border`, ...),
  which switch to their dark value in the dark theme, or a hue we do have: `grey`, `blue`,
  `red`, `orange`, `yellow`, `green`, `teal`, `indigo`, `purple`, `pink`.
- **One of our ramps without a shade.** `brandAlt`, `brand`, `grey`
  and the other hues have no default, so `bg-brandAlt` and
  `border-brandAlt` are nothing: write `bg-brandAlt-100`. So are
  `shadow-brandGreen`, `shadow-red` and `shadow-green`, removed in 2.0: the
  rings are `focus-ring`, `shadow-focus-error` and `shadow-focus-success`.

`__tests__/palette-classes.test.ts` keeps both out of this library. It reads
the names from Tailwind's palette and `import { colors } from
'@nearform/quantum'`, so the same check can be copied into your own tests.

## Typeface

If you build your own stylesheet with the plugin rather than importing
`global.css`, import the bundled Inter fallback on its own. See
[Theming](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs)
for how the font stack picks a copy of Inter.

```css
@import '@nearform/quantum/fonts.css';
```
