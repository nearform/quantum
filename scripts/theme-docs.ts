import theme from '../src/theme'
import { themeTokens, type ThemeTokenGroup } from '../src/themeTokens'

export const START = '<!-- theme-tokens:start -->'
export const END = '<!-- theme-tokens:end -->'

const code = (value: string) => `\`${value}\``

const twoModeTable = ({ tokens }: ThemeTokenGroup) => [
  '| Token | Light | Dark |',
  '| --- | --- | --- |',
  ...tokens.map(({ variable, light = '', dark = '', follows }) =>
    follows
      ? `| ${code(variable)} | ${code(`var(${follows})`)} | ${code(`var(${follows})`)} |`
      : `| ${code(variable)} | ${code(light)} | ${code(dark)} |`
  )
]

const defaults: Record<string, string> = {
  '--font-sans': theme.fontFamily.sans.join(', '),
  '--font-mono': theme.fontFamily.mono.join(', '),
  ...Object.fromEntries(
    Object.entries(theme.boxShadow).map(([name, value]) => [
      `--shadow-${name}`,
      value
    ])
  )
}

const oneModeTable = ({ tokens }: ThemeTokenGroup) => [
  '| Token | Default |',
  '| --- | --- |',
  ...tokens.map(
    ({ variable }) => `| ${code(variable)} | ${code(defaults[variable])} |`
  )
]

const section = (
  title: string,
  group: ThemeTokenGroup,
  table: (group: ThemeTokenGroup) => string[]
) => [`#### ${title}`, '', group.purpose, '', ...table(group), '']

export const themeTokensMarkdown = () =>
  [
    START,
    '',
    '<!-- Generated from src/themeTokens.ts by `npm run build:theme`. -->',
    '',
    '### Colour',
    '',
    ...Object.entries(themeTokens.color).flatMap(([family, group]) =>
      section(code(family), group, twoModeTable)
    ),
    '### Focus ring',
    '',
    themeTokens.focusRing.purpose,
    '',
    ...twoModeTable(themeTokens.focusRing),
    '',
    '### Ring shadows',
    '',
    themeTokens.ring.purpose,
    '',
    ...oneModeTable(themeTokens.ring),
    '',
    '### Type and elevation',
    '',
    ...section('Fonts', themeTokens.font, oneModeTable),
    ...section('Shadows', themeTokens.shadow, oneModeTable),
    END
  ].join('\n')

export const withThemeTokens = (markdown: string) => {
  const start = markdown.indexOf(START)
  const end = markdown.indexOf(END)
  if (start === -1 || end === -1) {
    throw new Error(`docs/theming.md is missing ${START} or ${END}`)
  }
  return (
    markdown.slice(0, start) +
    themeTokensMarkdown() +
    markdown.slice(end + END.length)
  )
}

export const EXAMPLE_START = '<!-- example-theme:start -->'
export const EXAMPLE_END = '<!-- example-theme:end -->'

export const exampleThemeMarkdown = (css: string) =>
  [
    EXAMPLE_START,
    '',
    '<!-- Copied from docs/themes/ocean.css by `npm run build:theme`. -->',
    '',
    '```css',
    css.trimEnd(),
    '```',
    '',
    EXAMPLE_END
  ].join('\n')

export const withExampleTheme = (markdown: string, css: string) => {
  const start = markdown.indexOf(EXAMPLE_START)
  const end = markdown.indexOf(EXAMPLE_END)
  if (start === -1 || end === -1) {
    throw new Error(
      `docs/theming.md is missing ${EXAMPLE_START} or ${EXAMPLE_END}`
    )
  }
  return (
    markdown.slice(0, start) +
    exampleThemeMarkdown(css) +
    markdown.slice(end + EXAMPLE_END.length)
  )
}
