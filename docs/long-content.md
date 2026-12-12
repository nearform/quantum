# Long content

File names, URLs, email addresses, IDs and long compound words (German has
plenty) are often wider than the space a component has, especially on a
375px screen. Every component that shows text follows one of two rules,
chosen by the role of the text.

## Prose wraps

Titles, descriptions and bodies wrap onto as many lines as they need. They
break at spaces first; a single string too long for one line, such as a URL,
breaks wherever it has to (`min-w-0` plus `overflow-wrap: break-word`). There
is no line clamp; add one with `className` (for example `line-clamp-2`) if a
layout needs it.

| Component   | Slots                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------ |
| Card        | `CardTitle`, `CardDescription`, `SelectableCard` title and description, `SwitchCard` label |
| Notice      | title, description and children                                                            |
| Toast       | `ToastTitle`, `ToastDescription`                                                           |
| PageHeader  | `PageHeaderTitle`                                                                          |
| Stats       | `Stat` label and value                                                                     |
| SortAndShow | `SortAndShowControl` label                                                                 |
| Subnav      | `SubnavHeading`                                                                            |

## Single-line items truncate

Navigation and controls stay on one line and end in an ellipsis when they run
out of room. When the text is cut off, hovering shows it in full through the
native `title` attribute. A `title` you pass yourself is left alone.

| Component   | Items                                                             |
| ----------- | ----------------------------------------------------------------- |
| Button      | label (not with `asChild`, where you own the content)             |
| Chip        | label                                                             |
| BackLink    | label                                                             |
| Breadcrumb  | `BreadcrumbLink` and `BreadcrumbPage`, including the current page |
| Navigation  | `NavigationLink`                                                  |
| Subnav      | `SubnavLink`                                                      |
| DocsList    | `DocsListLink`, `DocsListGroupTrigger`                            |
| Tabs        | `TabsTrigger` label (the count stays whole)                       |
| SortAndShow | `SortAndShowControl` selected value                               |

Adjacent text in a label, such as `Inbox {count}`, truncates as one piece.
Icons and other elements beside the text keep their size and stay centred;
only the text is cut off. When a label has no plain text, such as
`<span>…</span>` or `<FormattedMessage />`, the elements between any leading
and trailing icons or `Badge`s are the label and truncate as one piece. The
icons and `Badge` counts around it keep their size. Give icons `aria-hidden="true"` (or pass an
`<svg>` directly) so they are not taken for the label. An icon passed with no
label is left whole. Button and Chip leave element labels whole. A small `BackLink` has no visible label, so it never
gets a title.

When a `SortAndShowControl` label and its value don't fit on one line, the
value moves below the label.

A truncated item needs a width to truncate against, so its parent must not
grow with it. In a flex or grid parent, give the item's container `min-w-0`
or a fixed width.

Every component above has a **Long content** story that renders it inside a
343px frame and fails if anything spills past it.
