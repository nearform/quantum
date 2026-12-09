import colors from './colors/index.ts'

const SEMANTIC = [
  'foreground',
  'background',
  'accent',
  'border',
  'feedback',
  'button',
  'disabled',
  'focus-ring',
  'card',
  'calendar',
  'checkbox',
  'control',
  'meter',
  'progress',
  'scrollbar',
  'separator',
  'slider',
  'steps',
  'stepper',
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
  schemeTokens.map(({ name, dark }) => [
    `--color-${name}`,
    `var(--color-${name}-dark, ${dark})`
  ])
)

export const lightScheme = Object.fromEntries(
  schemeTokens.map(({ name, light }) => [`--color-${name}`, light])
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

export const switchingColors = {
  ...colors,
  ...Object.fromEntries(
    SEMANTIC.map(family => [
      family,
      withVariables(colors[family] as Node, [family])
    ])
  )
}
