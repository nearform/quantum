import colors from './colors/index.ts'

const SEMANTIC = [
  'foreground',
  'background',
  'accent',
  'highlight',
  'border',
  'feedback',
  'button',
  'disabled',
  'focus-ring',
  'card',
  'calendar',
  'chat',
  'checkbox',
  'control',
  'meter',
  'page-header',
  'progress',
  'scrollbar',
  'separator',
  'slider',
  'sort-and-show',
  'steps',
  'stepper',
  'table',
  'tabs',
  'track'
] as const

type Node = { [key: string]: string | Node }

export type SchemeToken = { name: string; light: string; dark: string }

const collect = (node: Node, path: string[]): SchemeToken[] => {
  const own =
    typeof node.DEFAULT === 'string' && typeof node.dark === 'string'
      ? [{ name: path.join('-'), light: node.DEFAULT, dark: node.dark }]
      : []

  return [
    ...own,
    ...Object.entries(node).flatMap(([key, value]) =>
      key === 'DEFAULT' || key === 'dark' || typeof value === 'string'
        ? []
        : collect(value, [...path, key])
    )
  ]
}

export const schemeTokens: SchemeToken[] = SEMANTIC.flatMap(family =>
  collect(colors[family] as Node, [family])
)

export const darkScheme = Object.fromEntries(
  schemeTokens.map(({ name, dark }) => [`--color-${name}`, dark])
)

export const lightScheme = Object.fromEntries(
  schemeTokens.map(({ name, light }) => [`--color-${name}`, light])
)

export const highlightFollowers = schemeTokens.filter(({ light, dark }) =>
  [light, dark].every(value => value.startsWith('var(--color-highlight,'))
)

export const followerScheme = Object.fromEntries(
  highlightFollowers.map(({ name }) => [
    `--color-${name}`,
    'var(--color-highlight)'
  ])
)

const withVariables = (node: Node, path: string[]): Node =>
  Object.fromEntries(
    Object.entries(node).map(([key, value]) => {
      if (typeof value !== 'string') {
        return [key, withVariables(value, [...path, key])]
      }
      if (key !== 'DEFAULT' || typeof node.dark !== 'string') {
        return [key, value]
      }
      return [key, `var(--color-${path.join('-')}, ${value})`]
    })
  )

const withoutDark = (node: Node): Node =>
  Object.fromEntries(
    Object.entries(node)
      .filter(([key, value]) => key !== 'dark' || typeof value !== 'string')
      .map(([key, value]) => [
        key,
        typeof value === 'string' ? value : withoutDark(value)
      ])
  )

const bySemanticFamily = (build: (node: Node, family: string) => Node) => ({
  ...colors,
  ...Object.fromEntries(
    SEMANTIC.map(family => [family, build(colors[family] as Node, family)])
  )
})

export const themeColors = bySemanticFamily(withoutDark)

export const switchingColors = bySemanticFamily((node, family) =>
  withoutDark(withVariables(node, [family]))
)
