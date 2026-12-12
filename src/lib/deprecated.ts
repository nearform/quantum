export type LogicalSide = 'start' | 'end'
export type PhysicalSide = 'left' | 'right'

const warned = new Set<string>()

export const resetDeprecationWarnings = () => {
  warned.clear()
}

export const warnDeprecated = (
  component: string,
  deprecated: string,
  replacement: string
) => {
  if (process.env.NODE_ENV === 'production') return
  const key = `${component}:${deprecated}`
  if (warned.has(key)) return
  warned.add(key)

  console.warn(
    `${component}: ${deprecated} is deprecated and will be removed in 3.0. ` +
      `Use ${replacement} instead.`
  )
}

export const resolveRenamedProp = <T>(
  component: string,
  names: { current: string; deprecated: string },
  current: T | undefined,
  deprecated: T | undefined
): T | undefined => {
  if (deprecated === undefined) return current
  warnDeprecated(component, `\`${names.deprecated}\``, `\`${names.current}\``)
  return current === undefined ? deprecated : current
}

export const toLogicalSide = (
  component: string,
  prop: string,
  value: LogicalSide | PhysicalSide | undefined
): LogicalSide | undefined => {
  if (value !== 'left' && value !== 'right') return value
  const logical = value === 'left' ? 'start' : 'end'
  warnDeprecated(
    component,
    `\`${prop}="${value}"\``,
    `\`${prop}="${logical}"\``
  )
  return logical
}
