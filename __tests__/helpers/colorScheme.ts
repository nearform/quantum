import { schemeTokens } from '../../src/colorScheme'

const switching = new Map(schemeTokens.map(token => [token.name, token]))

const COLOUR_UTILITY =
  /^(?:bg|text|border(?:-[trblxyse])?|ring|fill|stroke|outline|divide|decoration|placeholder|caret|from|via|to)-(.+?)(?:\/\d+)?!?$/

/** `hover:bg-accent/50` -> `accent`, or `undefined` if it is not a colour. */
export const colourTokenOf = (className: string) => {
  const utility = className.slice(className.lastIndexOf(':') + 1)
  return COLOUR_UTILITY.exec(utility)?.[1]
}

/** True when the class paints a token that the dark theme redeclares. */
export const switchesInDark = (className: string) => {
  const token = colourTokenOf(className)
  return token !== undefined && switching.has(token)
}

/** The value a switching token takes in each mode. */
export const schemeValue = (token: string) => {
  const entry = switching.get(token)
  if (!entry) throw new Error(`${token} does not switch with the theme`)
  return { light: entry.light, dark: entry.dark }
}
