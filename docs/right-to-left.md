# Right-to-left

Quantum supports right-to-left (RTL) languages such as Arabic, Hebrew, Persian
and Urdu. The components lay out with logical CSS (`margin-inline-start`,
`inset-inline-end`, `text-align: start` and so on), so their spacing, borders,
corners and positions follow the text direction rather than a fixed side.

## Turning it on

Set the direction in two places: on the document, for the CSS, and in
`DirectionProvider`, for the components' behaviour.

```tsx
import { DirectionProvider } from '@nearform/quantum'

export function App({ children }) {
  return <DirectionProvider dir="rtl">{children}</DirectionProvider>
}
```

```html
<html lang="ar" dir="rtl"></html>
```

- **`dir="rtl"` on `<html>`** flips the layout. Set it on `<html>` rather
  than a wrapper: menus, popovers, tooltips, toasts and modals render in a
  portal at the end of `<body>`, outside any wrapper, and only follow a
  direction set on an ancestor they share. A wrapper is fine for a part of the
  page with no overlays.
- **`DirectionProvider`** tells the interactive components which way is which:
  arrow keys in Tabs, Radio groups, Slider, menus and Calendar, which end of a
  Slider is the minimum, and which way Calendar's previous and next buttons
  point. Without it they behave as left-to-right. Toasts are the exception:
  they are swiped off towards the edge they sit on, so their swipe follows
  the direction set on `<html>`, not the provider.

`useDirection()` returns the provider's direction if you need it in your own
components.

### If you use Radix primitives directly

`DirectionProvider` is Radix's own (`@radix-ui/react-direction`), and it only
reaches components that read the same copy of that package. Quantum asks for a
`^` range so npm can share one copy with the primitives, but if your app also
depends on Radix primitives, an older or newer pin can leave two copies, and
the primitives on the other copy behave as left-to-right. Check with:

```sh
npm ls @radix-ui/react-direction
```

If it lists more than one version, run `npm dedupe`, update your Radix
packages so they agree, or add an `overrides` entry for
`@radix-ui/react-direction` in your `package.json`.

## What changes

- Spacing, borders, rounded corners, text alignment and absolutely positioned
  parts follow the direction, so a Button's icon gap, an Input's clear button
  and a Notice's close button sit on the correct side.
- Switch thumbs, the ProgressBar fill and sweep, and the Meter marker start
  from the right.
- Icons that point along the reading direction are mirrored: BackLink's arrow,
  the Breadcrumb separator and back arrow, Pagination's and Stepper's
  previous and next chevrons, and Calendar's month arrows.

## Props named after a side

Props that place something on one side are named **start** and **end**, so
they read correctly in either direction. `startSideChild` is drawn before the
label, which is the right-hand side in RTL.

| Component                                      | Prop                                                     |
| ---------------------------------------------- | -------------------------------------------------------- |
| Button, HeroButton                             | `startSideChild` / `endSideChild`                        |
| Button, HeroButton                             | `startSideClassName` / `endSideClassName`                |
| Input                                          | `startSideChild` / `endSideChild` / `startSideClassName` |
| CheckboxGroup, RadioGroup (and so their items) | `labelPosition: 'start' \| 'end'`                        |
| ControlLabel                                   | `position: 'start' \| 'end'`                             |
| Label                                          | `align: 'start' \| 'end'`                                |
| TableHead, TableCell                           | `align: 'start' \| 'center' \| 'end'`                    |

The old physical names (`leftSideChild`, `rightSideChild`, `leftSideClassName`,
`rightSideClassName`, and the values `'left'` and `'right'`) still work and mean
start and end. They are deprecated, warn once in development, and will be
removed in 3.0. If you pass both an old and a new name, the new one wins.

## Your own content

Quantum only lays out its own components. Text you pass in should carry its
own direction where it differs from the page, for example
`<span dir="ltr">` around a code, a URL or a phone number in Arabic text.
Icons you pass in, such as a `startSideChild` arrow, are not mirrored for you;
add `rtl:-scale-x-100` if one points along the reading direction.

## Checking a component

Storybook has a **Direction** toolbar item. Choose **Right to left** to see any
story in RTL. The `Tests/Right-to-left` stories run the accessibility checks
in RTL and check the layout of the components above.

## Contributing

Use the logical utilities for anything with a side: `ms-*` / `me-*`,
`ps-*` / `pe-*`, `inset-s-*` / `inset-e-*`, `rounded-s-*` / `rounded-e-*`,
`border-s` / `border-e` and `text-start` / `text-end`. A test in
`__tests__/logical-direction.test.ts` fails on physical ones (`ml-*`,
`left-*`, `rounded-l-*`, `text-left` and so on) in `src/components` and
`src/lib`, and on `left` or `right` in a `style` prop. Movement that has to be
physical, such as a `translate-x`, needs an `rtl:` variant next to it.
