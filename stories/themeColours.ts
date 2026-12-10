import colors from '@/colors'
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

type Node = { [key: string]: string | Node }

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

const singleModeSwatches = (node: Node, path: string[]): ColourSwatch[] =>
  Object.entries(node).flatMap(([key, value]) => {
    if (typeof value !== 'string') {
      return singleModeSwatches(value, [...path, key])
    }
    if (
      key === 'dark' ||
      (key === 'DEFAULT' && typeof node.dark === 'string')
    ) {
      return []
    }
    return [
      {
        title: (key === 'DEFAULT' ? path : [...path, key]).join('-'),
        subtitle: 'One value in both modes, not a theme token',
        colors: { 'Both modes': value }
      }
    ]
  })

const titleCase = (group: string) =>
  group.charAt(0).toUpperCase() + group.slice(1).replace(/-/g, ' ')

const section = (
  group: string,
  { purpose, tokens }: { purpose: string; tokens: ThemeToken[] }
): ThemeColourSection => {
  const node = (colors as Record<string, unknown>)[group]
  return {
    group,
    title: titleCase(group),
    purpose,
    swatches: [
      ...tokens.map(tokenSwatch),
      ...(node && typeof node === 'object'
        ? singleModeSwatches(node as Node, [group])
        : [])
    ]
  }
}

export const themeColourSections: ThemeColourSection[] = [
  ...Object.entries(themeTokens.color).map(([group, tokens]) =>
    section(group, tokens)
  ),
  section('focus-ring', themeTokens.focusRing)
]
