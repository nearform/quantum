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
`shadow-brandGreen10` is deprecated and goes in 2.0.

The variable name is the token name with its namespace in front:
`--color-brandGreen-100`, `--color-foreground-muted`, `--shadow-brandGreen`,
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
