import { themeTokens, type ThemeToken } from '@/themeTokens'

export type ColourSwatch = {
  title: string
  subtitle: string
  colors: Record<string, string>
}

export type ThemeColourSection = {
  group: string
  title: string
  purpose: string
  swatches: ColourSwatch[]
}

const tokenSwatch = ({
  variable,
  light = '',
  dark = '',
  follows
}: ThemeToken): ColourSwatch =>
  follows
    ? {
        title: variable,
        subtitle: `Follows ${follows}`,
        colors: { Light: `var(${follows})`, Dark: `var(${follows})` }
      }
    : { title: variable, subtitle: '', colors: { Light: light, Dark: dark } }

const titleCase = (group: string) =>
  group.charAt(0).toUpperCase() + group.slice(1).replace(/-/g, ' ')

const section = (
  group: string,
  { purpose, tokens }: { purpose: string; tokens: ThemeToken[] }
): ThemeColourSection => ({
  group,
  title: titleCase(group),
  purpose,
  swatches: tokens.map(tokenSwatch)
})

export const themeColourSections: ThemeColourSection[] = [
  ...Object.entries(themeTokens.color).map(([group, tokens]) =>
    section(group, tokens)
  ),
  section('focus-ring', themeTokens.focusRing)
]
