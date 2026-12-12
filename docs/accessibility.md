# Accessibility

Components target [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA. Every
story is scanned with [axe](https://github.com/dequelabs/axe-core) in CI,
against the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` rule
sets, once in light mode and once in dark, so a component that loses its
accessible name, its focus indicator or its contrast fails the build.

## What the library cannot do for you

Some things depend on the surrounding page, so the components take them as
props rather than guessing:

- **Form controls need a label.** `Input`, `Password`, `DateInput` and
  `Textarea` take `label` (rendered and wired up with `htmlFor`) and
  `hint` (exposed through `aria-describedby`), and `error`, which replaces the
  hint and sets `aria-invalid`. `Checkbox`, `Radio`,
  `Switch`, `SelectTrigger` and `NativeSelect` have no text of their own -- pair them with
  `ControlLabel`, an external `<label htmlFor>`, or give them an `aria-label`.
  A placeholder is not a label. Inside a `CheckboxGroup` or a `RadioGroup`,
  the option's `label` prop does this, and its `hint` is wired up with
  it.
- **Form controls are drawn for a surface.** In light mode the resting fill
  of `Input`, `Password`, `DateInput`, `Textarea`, `SelectTrigger` and
  `NativeSelect` is `background-alt`, which is also the page's own colour, so
  on the bare page a field is only its border. Put forms on a `Card`, or on
  anything else painted `background-surface`, and the fill reads as a field
  again.
- **A control inside a `FormGroup` has to pass its props on.** The group
  derives the label's `htmlFor`, the message ids behind `aria-describedby` and
  the `aria-invalid` flag from one id and hands them to whichever direct child
  is the control. A wrapper of your own that drops them leaves the label
  pointing at an element that does not exist, and nothing looks wrong. Spread
  the props you are given, keep the parts as direct children, and reach for
  `useFormGroup()` for a control the group cannot get to.
- **Groups and landmarks need a name.** Give `ButtonGroup` an `aria-label` when
  a page holds more than one, and `Pagination` a `label` when it has more than
  one pagination nav. `CheckboxGroup` and `RadioGroup` take a `legend`: without
  it the options are a run of controls that a reader arriving at the third one
  cannot place, and a form of several groups is one undifferentiated list. A
  group whose name is already on the page -- a heading directly above it --
  takes an `aria-labelledby` pointing at that instead of repeating it.
- **Avatars need a name, or none at all.** `Avatar` announces `alt`, falling
  back to `name`. Given neither it renders as decoration (`aria-hidden`), which
  is what you want when the person's name is already in the text beside it --
  the initials themselves are never announced.
- **Badges say their status in words.** `Badge` colours its border to
  reinforce the text, never to replace it -- two identically-worded badges in
  different colours are indistinguishable to a good share of readers. A badge
  whose text is not self-explanatory, such as a bare count, takes an
  `aria-label`, which also gives it the `role="img"` that makes that label
  reach a screen reader. It never carries that role without a name, whether
  the role came from the badge or from you. Its `disabled` variant is an
  appearance for a badge beside a disabled control, not a state of its own.
- **Icon-only controls need names in your language.** `Pagination`
  (`previousLabel`, `nextLabel`, `pageLabel`), `StepsIndicator` (`label`,
  `stepLabel`), `Input` (`clearLabel`), `Password` (`showLabel`,
  `hideLabel`), `DateInput` (`calendarLabel`, `formatHint`,
  `invalidMessage`, `rangeMessage`), `SplitButton` (`menuLabel`),
  `SwitchCard` (`removeLabel`) and `ToastClose` (`label`) all default to English and accept overrides. `IconButton` has no default to override: its `label` is required,
  because there is no name that could be guessed from an icon, and it should
  say what the button does rather than what the icon is a picture of --
  "Delete article", not "bin". Where the name is also made visible, by a
  `Tooltip` or otherwise, the two have to agree: WCAG 2.5.3 asks that the
  accessible name contain the visible text, so that someone speaking what they
  can see reaches the control they are looking at.
- **Triggers should merge into the control they wrap.** `ModalTrigger`,
  `PopoverTrigger` and `SelectTrigger` render a `<button>` of their own, so
  wrapping one around a `Button` nests a control inside a control. Pass
  `asChild` to merge them instead:

  ```jsx
  <PopoverTrigger asChild>
    <Button>Open</Button>
  </PopoverTrigger>
  ```

  `Tooltip` does this for you when its child is an element.
