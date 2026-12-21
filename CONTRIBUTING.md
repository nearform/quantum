# Contributing

Thanks for helping with Quantum. This guide covers how to get set up, how we
branch and write commits, and what a pull request needs before it can be
merged.

## Getting set up

Use the Node version in `.nvmrc` (`nvm use`), then install and start Storybook:

```
npm ci
npm run storybook
```

Storybook runs at http://localhost:6006 and is where components are built and
reviewed.

## Branches and pull requests

- Branch from `main` and open your pull request against `main`. Don't push to
  `main` directly.
- Every pull request must link the issue it resolves, for example
  `Closes #123` in the description. A check fails without one. If there is no
  issue yet, open one first.
- Keep a pull request to one change. Unrelated fixes go in their own.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/),
and a commit hook checks them with commitlint:

```
fix(button): keep the focus ring inside the group
feat(stepper): add a vertical orientation
docs: add the theming guide
```

The subject is lowercase and has no full stop. Mark a breaking change with `!`
after the type, as in `fix(button)!: default type to "button"`, and describe the
migration in the commit body and the pull request.

A pull request whose title or commits carry `!` or a `BREAKING CHANGE:` footer
gets the `breaking-change` label automatically, and the release notes list it
under "Breaking changes". If a change breaks consumers without being marked,
for example a prop that becomes required in a `fix:`, add the label by hand.
The workflow only adds the label, so a hand-added one stays. The label is also
what stops the change shipping in a minor or patch release (see
[Releasing](#releasing)), so a breaking change without `!`, a footer or the
label is released as non-breaking.

## Tests

Before you push, run what CI runs:

```
npm run lint
npm run typecheck
npm test
npm run test-storybook:ci
```

### Jest

`npm test` runs the Jest suite, which uses two styles:

- **Static markup** (`__tests__/helpers/markup.ts`) renders a component to an
  HTML string and checks its classes and ARIA attributes. Use it for class and
  token tests, where it's fast and precise. It can't run under the `jsdom`
  environment.
- **Interaction tests** use [Testing Library](https://testing-library.com/)
  (`@testing-library/react` and `@testing-library/user-event`) under
  `@jest-environment jsdom`. Use them for anything that depends on state:
  opening and closing, controlled and uncontrolled props, keyboard and pointer
  input, re-rendering, and form submission. Query by role and accessible name,
  and drive the component with `userEvent` rather than firing events by hand.
  `__tests__/switch.test.tsx` and `__tests__/popover.test.tsx` are good
  starting points.

New stateful behaviour, and fixes for state or interaction bugs, should come
with an interaction test.

### Storybook

Storybook tests run every story, its `play` function and an
[axe](https://github.com/dequelabs/axe-core) scan through
[`@storybook/addon-vitest`](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
in headless Chromium, Firefox and WebKit, so engine-specific layout bugs show up
before Safari or Firefox users find them. Install the browsers once with
`npx playwright install chromium firefox webkit`, then run:

```
npm run test-storybook
```

That watches for changes. CI runs `npm run test-storybook:ci`, which runs the
suite once. Neither needs Storybook running. Add `-- --browser chromium` (or
`firefox`, `webkit`) to run a single engine. The **Run component tests** button
in Storybook's sidebar runs the same suite.

The axe scan checks the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and
`wcag22aa` rule sets, once in light mode and once in dark. A story that is a
deliberate exception opts out through its own parameters:

```js
parameters: { a11y: { disable: true } }             // skip the story
parameters: { a11y: { config: { rules: [...] } } }  // tune individual rules
```

### Visual regression

Every story is screenshotted in light and dark mode on your branch and on the
branch you are merging into, and the two are compared. No images are
committed: the baseline is rebuilt from the base branch on every run. Both
sides render in the same container, so unchanged stories are pixel-identical,
and a story fails when more than 4 pixels differ. CI runs this in the **Visual
Regression** workflow on every pull request, against the pull request's base
commit.

The screenshots use Vitest's
[`toMatchScreenshot`](https://vitest.dev/api/browser/assertions#tomatchscreenshot)
in a separate `visual` Vitest project (Chromium only) that exists only when
`VISUAL_TEST=true`, so `npm run test-storybook` never takes them. Each
screenshot covers the story and any open popover, menu, modal or tooltip, even
below the fold. `Date` is frozen at 12 June 2024 during visual runs, so stories
that use `new Date()` (such as Calendar) render the same every day. The axe,
reset and pointer checks are skipped in visual runs, since the normal suite
already covers them.

Fonts and anti-aliasing render differently on macOS, Windows and Linux, so the
tests always run inside the Ubuntu-based Playwright Docker image, both locally
and in CI. You need Docker running; nothing else needs installing. To compare
your working tree with `origin/main`:

```sh
npm run test-storybook:visual
```

To compare against another branch, pass `--base`. The comparison uses the
merge-base with that branch, so changes that landed there after you branched
don't show up as differences:

```sh
npm run test-storybook:visual -- --base origin/some-branch
```

The script exports the base commit with `git archive`, runs the `visual`
project on the base with `--update=all` in one container to record its
screenshots, then runs it on your working tree (including uncommitted changes)
in a fresh container to compare. Each run is stopped after 20 minutes, so a
stuck story fails the check rather than hanging it. The image tag comes from the `playwright` version in
`package-lock.json`, and the image runs on your machine's own architecture
(Chromium crashes under x64 emulation on Apple Silicon). Dependencies stay
inside the container, so your own `node_modules` is left alone. The first run
also downloads the image.

#### Which stories are checked

Only stories your changes can affect are screenshotted. The changed files
(committed, uncommitted and untracked, compared with the base) are traced to
story files with the TypeScript checker. Names imported from the `@/index`
barrel are resolved to the files that declare them, so changing Badge checks
the Badge stories and the stories that use Badge (such as DataTable), not
every story.

Every story is checked when a change touches something with global reach: the
theme, colours or animations, any `.css` file, `.storybook/`, `package.json` or
`package-lock.json`, `vitest.config.ts`, `postcss.config.js`, `tsconfig.json`,
`public/` or `scripts/`, or any file that can't be traced to specific stories
(such as the barrels or a deleted file). Changes that can't affect rendering
(`.github/`, tests, Markdown and MDX, lint and Jest config) are ignored, and
when nothing else changed the run stops before installing anything. The
selection and its reason are printed at the start of the run.

To check every story regardless, pass `--all`:

```sh
npm run test-storybook:visual -- --all
```

In CI, add the `visual-full-run` label to the pull request; the check reruns
against every story.

The base screenshots go to `visual-regression/baseline/`. When a story
differs, its `-reference`, `-actual` and `-diff` images go to
`visual-regression/diff/` (both git-ignored). In CI, the diffs are uploaded as
the `visual-regression-diffs` artifact on the workflow run.

#### Approving visual changes

The Visual Regression workflow has two jobs:

- **Visual regression tests** compares the affected stories. Visual
  differences don't fail it: the changed stories are listed in the job summary
  and their images are uploaded as the `visual-regression-diffs` artifact. It
  still fails on real errors, such as a story that throws, an overlay that
  never opens, or a story that never stops changing.
- **Visual changes approved** runs only when there are differences. It uses
  the `visual-review` environment, so it waits until one of that environment's
  reviewers opens the workflow run, checks the diffs and clicks **Approve and
  deploy**. That approval is how a pull request says its visual changes are
  intended. With no differences the job is skipped, which counts as passing.

Each new push reruns the comparison, so changes have to be approved again for
the latest commit. Once a pull request is merged, its look becomes the baseline
for the next one; there are no images to update. Stories that are new on your
branch have nothing to compare against and pass; stories removed on your
branch are skipped.

Locally, `npm run test-storybook:visual` fails when stories differ, with the
images in `visual-regression/diff/`.

One-time repository setup (admin):

1. **Settings → Environments → New environment** named `visual-review`. Under
   **Deployment protection rules**, tick **Required reviewers**, add the people
   or teams who sign off visual changes, and tick **Prevent self-review** so
   authors can't approve their own changes.
2. **Settings → Branches** (or the ruleset for `main`): require the status
   checks **Visual regression tests** and **Visual changes approved**. Both are
   needed: the first catches errors, the second blocks until differences are
   approved.

Setting `VISUAL_TEST=true` outside the Docker image stops with an error. If the
base commit has no visual tests yet, the run is skipped with a notice.

#### Story options

To leave a story out of the visual checks (for example, one that renders
something that changes on every run), set
`parameters: { visual: { disable: true } }` on the story.

To snapshot a popover, menu, select, modal or tooltip open, set
`parameters: { visual: { open: 'click' } }` (or `'hover'` for tooltips). The
visual run clicks the first element in the story with `aria-expanded="false"`
(or hovers the first `data-state="closed"` element), waits for the overlay, and
widens the screenshot to include it. A story whose `play` function already
opens its overlay is left as it is.

### Dark mode in Storybook

Stories render twice by default, light and dark side by side. A fixed `id`
in a story is suffixed with `--dark` in the dark copy, along with the `for`
and `aria-*` references that point at it, so each copy's labels and
descriptions stay wired to their own controls. The **Preview** menu in the
toolbar switches to a single copy, which is better for wide components whose
layout depends on the window width.

The **Theme** menu in the toolbar picks a theme: our light and dark, or the
Ocean light and dark example from the theming guide (`docs/themes/ocean.css`).
It switches Storybook itself between light and dark to match, and remembers
the choice in the browser. It starts from the operating system's preference.
Side by side shows the chosen theme's light and dark variants; in single view
the story uses the chosen theme.

The Storybook tests run axe on every story in each of those four themes. To add
a theme to the run and the menu, add it to `THEMES` in `.storybook/scheme.ts`
and import its CSS in `.storybook/global.css`.

Popups that portal to `document.body` (Modal, Popover, Select, DateInput,
SortAndShow, SplitButton) take the theme of the pane they were opened from,
because the components copy it across themselves (see "Themes nest" in
`docs/theming.md`); Storybook does nothing extra for them.
The Storybook tests ignore side by side and scan a single copy of each story.

## Writing stories

Give story wrappers a width that can shrink: `w-[480px] max-w-full` rather
than `w-[480px]`. A fixed width makes a story overflow on a phone and hides
whether the component itself copes with a narrow screen. Check new stories
with Storybook's viewport set to 375px wide.

Each component has a `Docs.mdx` page next to its stories.

## Design tokens

The token values live in `src/theme.ts` (built from `src/colors` and
`src/animations`) and the base styles in `src/tailwind-base.ts`. There is no
`tailwind.config.*` and no `@config` directive: `src/quantum.css` is a native
Tailwind v4 `@theme` block, generated from those files and committed, and it is
what both `src/global.css` and `.storybook/global.css` compile against.

After changing a token, regenerate it:

```
npm run build:theme
```

`npm test` fails if you forget.

## Screenshots

A pull request that changes how anything looks includes before and after
screenshots, in light and dark mode. Take them from Storybook at the same
size, and include a 375px-wide capture when the change affects layout. Say
which story each one comes from.

## Releasing

The `release` workflow is run by hand with a `semver` choice. It opens a release
pull request, and merging that pull request publishes to npm.

Both steps first run a guard (`scripts/check-release.ts`) that lists the pull
requests merged into `main` since the latest stable release that carry the
`breaking-change` label. If there are any, the release has to be a new major:

- `major` and `premajor` pass.
- `prerelease` passes only when `package.json` is already a pre-release of the
  next major, for example `3.0.0-rc.0` to `3.0.0-rc.1`.
- `patch`, `minor`, `prepatch` and `preminor` fail and name the pull requests.
- Merging a release pull request whose version is not a new major fails before
  anything is published.

If a pull request is labelled by mistake, remove its label and run the workflow
again. To try the guard locally against GitHub (Node 24):

```
GITHUB_TOKEN=$(gh auth token) SEMVER=minor node scripts/check-release.ts
```

or without network access, with `--fixture` pointing at a JSON file such as
`{ "latestStable": "v2.0.1", "breakingPrs": [{ "number": 1, "title": "feat!: x", "url": "https://example.com" }] }`.

## Reporting security issues

Don't open a public issue for a vulnerability. Follow [SECURITY.md](SECURITY.md)
instead.
