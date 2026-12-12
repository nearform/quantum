# Upgrading to 2.0

2.0 changes how themes are selected, renames some tokens and props, and moves
the icons to their own entry point. Most of the work is search and replace. This
guide lists every breaking change since 1.15.0, grouped by what you touch, then
the changes you may notice without having to change anything, then what is
deprecated for 3.0.

The peer dependencies are unchanged: React 18.2 or 19, and Tailwind 4.1.18 or
later if you use the Tailwind route.

## At a glance

| 1.x                                               | 2.0                                                             |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `class="dark"` / `class="light"`                  | `data-theme="dark"` / `data-theme="light"`                      |
| `bg-accent-dark`, `--color-accent-dark` and so on | `bg-accent`; override `--color-accent` in `[data-theme='dark']` |
| `import { BsSearch } from '@nearform/quantum'`    | `import { BsSearch } from '@nearform/quantum/icons'`            |
| `brandMidnight-N`, `primary-N`                    | `brand-N`                                                       |
| `brandGreen-N`, `secondary-N`                     | `brandAlt-N`                                                    |
| `shadow-brandGreen`, `shadow-brandGreen10`        | the `focus-ring` utility                                        |
| `shadow-red` / `shadow-green`                     | `shadow-focus-error` / `shadow-focus-success`                   |
| `--quantum-focus-ring`                            | `--color-focus-ring-edge`                                       |
| `labelText`                                       | `label`                                                         |
| `helpText`, `hintText`, `description` on fields   | `hint`                                                          |
| `variant="error"` on fields                       | `invalid`, or `error` with a message                            |
| `varticalAlign` on ControlLabel                   | `verticalAlign`                                                 |
| `followDarkClass`                                 | `setTheme(name)`                                                |

## CSS setup

### `global.css` no longer resets your page

In 1.x, `global.css` included Tailwind's preflight, so importing it restyled
every element on your page, not only ours. In 2.0 each component resets its own
elements and nothing else.

If your page relied on that reset, import it yourself:

```ts
import '@nearform/quantum/global.css'
import '@nearform/quantum/preflight.css'
```

Pages that use Tailwind already get preflight from `@import 'tailwindcss'` and
need no change.

### The plugin no longer sets a pointer cursor on your buttons

The Tailwind plugin used to set `cursor: pointer` on every enabled `button` and
`[role="button"]` on the page. Our components set their own cursor now, so the
rule is gone. To keep it on your own buttons, add it to your stylesheet:

```css
@layer base {
  button:not(:disabled),
  [role='button']:not(:disabled) {
    cursor: pointer;
  }
}
```

## Themes

### `data-theme` replaces the `.dark` and `.light` classes

Themes are selected by the `data-theme` attribute alone. The classes no longer
switch anything, and `setTheme`, `ThemeToggle` and `themeInitScript` no longer
add, remove or watch them.

- Put `data-theme="dark"` where you had `class="dark"`, usually on `<html>`.
- If you switched themes by toggling the class, call `setTheme('dark')` or
  `setTheme('light')` from `@nearform/quantum/theme-init` instead.
- `followDarkClass` is removed. There is nothing to replace it with: switch with
  `setTheme(name)`.

### The `-dark` tokens are removed

Every token now switches with the theme, so the separate dark twins are gone.

- Replace `bg-accent-dark`, `dark:bg-accent-dark` and the like with `bg-accent`,
  which takes the dark value in the dark theme.
- Move an override of `--color-accent-dark` into a `[data-theme='dark']` block
  as `--color-accent`:

  ```css
  [data-theme='dark'] {
    --color-accent: #4f9cf9;
  }
  ```

- The `colors` JS export keeps each token's `dark` value.

## Tokens and classes

### Removed tokens

No component used these, and they have no direct replacement:

- `accent-hover`, `accent-focus`
- `feedback-danger`
- `button-primary-selected`, `button-tertiary-selected`,
  `button-success-selected`, `button-warning-selected`, `button-danger-selected`
- `button-secondary-border-focus`, `button-secondary-border-selected`
- `button-danger-focus`

Their utilities (`bg-accent-hover`, `text-feedback-danger` …), `--color-*`
variables and `colors` JS paths are gone with them. The
[theming guide](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs)
lists the tokens to use for each role.

### Shadows

| Removed                                    | Use instead                                 |
| ------------------------------------------ | ------------------------------------------- |
| `shadow-brandGreen`, `--shadow-brandGreen` | the `focus-ring` utility, or `shadow-focus` |
| `shadow-brandGreen10`                      | the `focus-ring` utility                    |
| `shadow-red`, `--shadow-red`               | `shadow-focus-error`                        |
| `shadow-green`, `--shadow-green`           | `shadow-focus-success`                      |
| `shadow-blue`, `--shadow-blue`             | `shadow-[0_0_0_4px_#76A9FA]`                |

`theme.boxShadow.brandGreen`, `.red`, `.green` and `.blue` are removed from the
plugin's JS theme too.

### The focus ring

- `--quantum-focus-ring` is removed. Override `--color-focus-ring-edge` instead,
  in a theme block such as `[data-theme='dark']` or on any element. Unlike the
  old variable, it also takes effect on nested elements.
- The ring's halo reads `--color-focus-ring-halo`. Redeclaring
  `--color-brandGreen-100` no longer recolours it.

### The brand palettes are renamed

| 1.x                                  | 2.0          |
| ------------------------------------ | ------------ |
| `brandMidnight-N`                    | `brand-N`    |
| `primary-N` (alias of brandMidnight) | `brand-N`    |
| `brandGreen-N`                       | `brandAlt-N` |
| `secondary-N` (alias of brandGreen)  | `brandAlt-N` |

This covers the utilities (`bg-brandMidnight-100` → `bg-brand-100`) and the
`colors` JS export (`colors.brandGreen` → `colors.brandAlt`). The values are
unchanged.

Where you can, use the semantic token for the role instead (`accent`,
`accent-alt`, `focus-ring-halo` …). A semantic token follows the theme; a raw
palette doesn't. `button-primary`, `button-secondary` and the `variant` props
are not affected.

### Palette colours are not CSS variables

`global.css` in 1.15.0 happened to define some raw palette variables, such as
`--color-grey-500`, `--color-white` and `--color-brandGreen-100`, because our
components used them. Our components now read the semantic tokens instead, so
2.0 defines no palette variables on either route. If your own CSS reads one,
it silently loses the colour.

- Use the semantic token for the role, such as `var(--color-border)` or
  `var(--color-foreground-muted)`, so it also follows the theme.
- Or use the value itself. `import { colors } from '@nearform/quantum'` has
  every palette colour, for example `colors.grey[500]`.

On the Tailwind route the palette utilities (`bg-grey-500`, `bg-brandAlt-100`)
are unchanged apart from the renames above.

## Icons

Icons are no longer exported from the main entry. Import `Bs*` icons,
`OpenSourceIcon` and `IconType` from the `icons` entry:

```ts
import { BsSearch, OpenSourceIcon } from '@nearform/quantum/icons'
```

## Component props

### Field labels, hints and errors

Each field concept has one prop name.

| Component                                                               | Removed           | Use instead                                             |
| ----------------------------------------------------------------------- | ----------------- | ------------------------------------------------------- |
| Input, Textarea, DateInput, Password                                    | `labelText`       | `label`                                                 |
| Input, Textarea, DateInput, Password                                    | `helpText`        | `hint`                                                  |
| Slider, Label                                                           | `hintText`        | `hint`                                                  |
| FormGroup, RadioGroup, CheckboxGroup, RadioGroupItem, CheckboxGroupItem | `description`     | `hint`                                                  |
| Input, Textarea, DateInput, Password, NativeSelect, SelectTrigger       | `variant="error"` | `invalid`, or `error` with a message on the text fields |

`error` takes the message to show and marks the field invalid. `invalid` marks
it invalid without a message, for example when a `FormGroup` shows the error.

### Other props

| Component    | Change                       | What to do                                                                  |
| ------------ | ---------------------------- | --------------------------------------------------------------------------- |
| ControlLabel | `varticalAlign` is removed   | Use `verticalAlign`                                                         |
| Password     | `type` is no longer accepted | Remove it. Password sets the input's type itself, so show/hide always works |

## Behaviour changes that need action

### Button and HeroButton default to `type="button"`

They used to be submit buttons by default, like a plain `<button>`. Now they
don't submit an enclosing form unless you say so. Add `type="submit"` to any
Button or HeroButton that should submit its form.

### Calendars start weeks on Monday

`Calendar` and `DateInput`'s calendar default to the `enGB` locale, to match
DateInput's `dd/MM/yyyy` format. Weeks start on Monday and day labels read
"Saturday, 15 June 2024". For the previous Sunday-first calendar, pass a locale
from `date-fns`, which Quantum depends on. With pnpm or Yarn Plug'n'Play, add
`date-fns` (v4) to your own dependencies first:

```tsx
import { enUS } from 'date-fns/locale/en-US'

<DateInput locale={enUS} />
<Calendar locale={enUS} />
```

`Calendar` also accepts `weekStartsOn={0}`.

### Select heights follow the field scale

`SelectTrigger` and `NativeSelect` share Input's `sm` / `default` / `lg` scale:
36, 40 and 48px.

- The default is now 40px, not 36px. Add `size="sm"` to an unsized select to
  keep 36px.
- `size="lg"` is now 48px, not 40px. Use `size="default"` (or drop `size`) to
  keep 40px.

## Changes you may notice

None of these need a code change, but they can show up in screenshots, snapshot
tests or selectors.

- **Breadcrumb collapses on small screens.** Below the `sm` breakpoint,
  `BreadcrumbList` shows only a back link to the parent page. Pass
  `collapse={false}` to keep the full trail.
- **`aria-disabled` buttons act disabled.** A Button, IconButton or HeroButton
  with `aria-disabled="true"` is styled as disabled and doesn't run `onClick` or
  activate on Enter or Space. It stays focusable and its tooltip still opens.
- **Button content is in `<span>`s.** The wrappers inside Button and its
  relatives changed from `<div>` to `<span>`, so selectors such as
  `button > div` no longer match.
- **Long labels truncate.** Single-line text in Button, Chip, Tabs, Breadcrumb,
  Navigation, DocsList, BackLink, Card, SortAndShow, Stats and Subnav is wrapped
  in a `<span data-truncate>`. When the text doesn't fit it ends in an ellipsis,
  and the full text is set as the element's `title`.
- **Field message ids changed.** A field's hint and error ids are
  `<id>-field-hint` and `<id>-field-error`, not `<id>-helptext`. Update tests
  that look them up by id.
- **Heights.** Input and Select are 36 / 40px (were 37 / 42px), a table header
  is 48px (was 50px), and the Pagination row is 40px with its arrows in line
  with the page numbers.
- **Overlays.** Select, Popover, the SplitButton menu, the DateInput calendar
  and Modal share one surface style and one elevation and z-index scale, and
  Popover and the DateInput calendar scroll inside the viewport instead of
  running off it. They also take the theme of the nearest `data-theme`, even
  though they render in a portal.
- **Colours.**
  - The selected day and range ends in a light Calendar are green
    (`--color-highlight`), not navy, and the current StepsIndicator dot in dark
    is green.
  - The light scrollbar thumb in Popover and Select is darker (grey-400).
  - Notice and Toast use shared severity icons, and the info severity is blue.
  - Select's highlighted option and group label are restyled.

## Deprecated, removed in 3.0

These new names arrive in 2.0. The old ones still work in 2.x, log a warning in
development, and are removed in 3.0. If you pass both, the new one wins.

| Component                 | Deprecated                                                                   | Use instead                                                                |
| ------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Button, HeroButton        | `leftSideChild`, `rightSideChild`, `leftSideClassName`, `rightSideClassName` | `startSideChild`, `endSideChild`, `startSideClassName`, `endSideClassName` |
| Input                     | `leftSideChild`, `rightSideChild`, `leftSideClassName`                       | `startSideChild`, `endSideChild`, `startSideClassName`                     |
| CheckboxGroup, RadioGroup | `labelPosition="left"` / `"right"`                                           | `"start"` / `"end"`                                                        |
| ControlLabel              | `position="left"` / `"right"`                                                | `"start"` / `"end"`                                                        |
| Label                     | `align="left"` / `"right"`                                                   | `"start"` / `"end"`                                                        |
| TableHead, TableCell      | `align="left"` / `"right"`                                                   | `"start"` / `"end"`                                                        |
| Pagination                | `setCurrentPage`                                                             | `onPageChange`                                                             |

The [right-to-left guide](https://nearform.github.io/quantum/?path=/docs/guides-right-to-left--docs)
explains why the side names changed.
