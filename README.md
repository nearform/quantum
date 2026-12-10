# Quantum Component Library

![CI](https://github.com/nearform/quantum/actions/workflows/ci.yml/badge.svg?event=push) [![Figma](https://img.shields.io/badge/figma-designs-f24e1e?logo=figma)](https://www.figma.com/design/XFbhstkgQFz8ZefAU3w2p4/1.-Quantum-Design-System?m=auto&node-id=1-5&t=nMe5iB6lqqJ52oc4-1) [![Storybook](https://img.shields.io/badge/storybook-docs-ff4785?logo=storybook&logoColor=white)](https://nearform.github.io/quantum/)

> A React component library based on the Quantum Design System

## Installation

```
npm install --save @nearform/quantum
```

## Setup

Quantum is styled with Tailwind CSS. **Tailwind 4.1.18 or newer is required.**
Add the plugin and the package path to your main stylesheet:

```css
/* src/index.css */
@import 'tailwindcss';
@plugin '@nearform/quantum/tailwind-plugin';
@source '../node_modules/@nearform/quantum';
```

The `@source` path is relative to the CSS file, so adjust the `../` if your
stylesheet is not one level below the project root.

[Tailwind setup](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs)
explains each line, covers JS and CommonJS configs, and lists the caveats that
make a build quietly drop our classes.

Not using Tailwind? Import the prebuilt stylesheet once, in your root component:

```js
import '@nearform/quantum/global.css'
```

It styles only Quantum's components, and leaves the rest of your page alone.
Your own headings, lists, margins and form controls keep their browser defaults
or your styles. Each component sets its own font, box sizing and reset, so it
looks the same with your browser's defaults or with a reset that sits in a CSS
layer, such as Tailwind's preflight. `Link` is the one exception by design: it
takes its font from the text around it.

### Using with an existing reset

Quantum's styles sit in CSS cascade layers. Any rule outside a layer beats every
layered rule, whatever its specificity, so an unlayered reset such as
normalize.css can override our components. For example,
`button, input { line-height: 1.15 }` changes the line height of `Button` and
`Input`, and `a { color: purple }` recolours `NavigationLink`.

Loading the reset earlier doesn't help: an unlayered rule wins wherever it
appears. Put the reset in a layer of its own, declared before Quantum's layers,
so every Quantum rule wins over it. Declare the order before you import Quantum:

```css
@layer reset, theme, base, components, utilities;

@layer reset {
  /* your reset rules */
}
```

or, when you import it:

```css
@layer reset, theme, base, components, utilities;
@import 'normalize.css' layer(reset);
@import '@nearform/quantum/global.css';
```

Avoid putting the reset in the `base` layer. Quantum's component utilities sit
in later layers and still win, but each component's own reset (`.quantum-reset`)
is in `base` too. Inside one layer the usual specificity and source-order rules
apply, so a reset rule with a class or attribute selector that loads after
Quantum, such as normalize's `[type='button']` rules, overrides it.

If you also want Tailwind's page-wide reset (preflight), import it as well. The
stylesheets shipped before 2.0 included it:

```js
import '@nearform/quantum/preflight.css'
```

## Usage

```jsx
import { Button, ButtonGroup } from '@nearform/quantum'

;<ButtonGroup>
  <Button>One</Button>
  <Button>Two</Button>
  <Button>Three</Button>
</ButtonGroup>
```

Components that use state, context or event handlers are marked `'use client'`, so you can import and render them straight from a React Server Component (for example a Next.js App Router page) without wrapping them in a client file. Props that take functions, such as `onClick`, still need to be passed from a client component.

## Documentation

- [Components](https://nearform.github.io/quantum/): every component, with live examples, in Storybook
- [Upgrading to 2.0](https://nearform.github.io/quantum/?path=/docs/guides-upgrading-to-2-0--docs): every breaking change since 1.15.0 and what to change
- [Tailwind setup](https://nearform.github.io/quantum/?path=/docs/guides-tailwind-setup--docs): version floor, JS configs and silent build failures
- [Theming](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs): overriding tokens, loading Inter, and opening in the right theme
- [Creating a theme](https://nearform.github.io/quantum/?path=/docs/guides-theming--docs#creating-a-theme): a complete example theme with light and dark variants, how to select it, open in it and check its contrast
- [Accessibility](https://nearform.github.io/quantum/?path=/docs/guides-accessibility--docs): what the components handle and what is left to you
- [Long content](https://nearform.github.io/quantum/?path=/docs/guides-long-content--docs): which text wraps, which truncates, and how to give it room
- [Right-to-left](https://nearform.github.io/quantum/?path=/docs/guides-right-to-left--docs): setting the direction, what follows it, and the props still named after a side

## Contributing

See [CONTRIBUTING.md](https://github.com/nearform/quantum/blob/main/CONTRIBUTING.md).
To report a vulnerability, follow [SECURITY.md](https://github.com/nearform/quantum/blob/main/SECURITY.md)
rather than opening an issue.

## License

[MIT](https://github.com/nearform/quantum/blob/main/LICENSE) © Nearform Ltd

[![banner](https://raw.githubusercontent.com/nearform/.github/refs/heads/master/assets/os-banner-green.svg)](https://www.nearform.com/contact/?utm_source=open-source&utm_medium=banner&utm_campaign=os-project-pages)
