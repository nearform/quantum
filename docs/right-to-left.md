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

Some props still have physical names: `leftSideChild` and `rightSideChild`
(Button, HeroButton, Input), `labelPosition: 'left' | 'right'`
(choice groups), `position: 'left' | 'right'` (ControlLabel) and
`align: 'left' | 'right'` (Label). They already behave as **start** and
**end**: `leftSideChild` is drawn at the start of the button, which is the
right-hand side in RTL. Start and end names will be added alongside them.

## Your own content

Quantum only lays out its own components. Text you pass in should carry its
own direction where it differs from the page, for example
`<span dir="ltr">` around a code, a URL or a phone number in Arabic text.
Icons you pass in, such as a `leftSideChild` arrow, are not mirrored for you;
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
