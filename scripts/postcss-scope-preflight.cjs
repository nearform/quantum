const SOURCE_LAYER = 'quantum-preflight'
const TARGET_LAYER = 'base'
const MARKER = '[data-quantum]'
const SCOPE = `:where(${MARKER}, ${MARKER} *)`
const ROOT = `:where(${MARKER}:not(${MARKER} *))`

const LEGACY_PSEUDO_ELEMENT = /^:(before|after|first-line|first-letter)$/

const splitTopLevel = selectorList => {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < selectorList.length; i++) {
    const char = selectorList[i]
    if (char === '(' || char === '[') depth++
    else if (char === ')' || char === ']') depth--
    else if (char === ',' && depth === 0) {
      parts.push(selectorList.slice(start, i).trim())
      start = i + 1
    }
  }
  parts.push(selectorList.slice(start).trim())
  return parts.filter(Boolean)
}

const trailingPseudoElement = selector => {
  let depth = 0
  for (let i = 0; i < selector.length - 1; i++) {
    const char = selector[i]
    if (char === '(' || char === '[') depth++
    else if (char === ')' || char === ']') depth--
    else if (depth === 0 && char === ':') {
      const rest = selector.slice(i)
      if (rest.startsWith('::') || LEGACY_PSEUDO_ELEMENT.test(rest)) {
        return [selector.slice(0, i), rest]
      }
    }
  }
  return [selector, '']
}

const scopeSelector = selector => {
  if (selector === 'html' || selector === ':host') return ROOT
  const [element, pseudoElement] = trailingPseudoElement(selector)
  if (element === '' || element === '*') return `${SCOPE}${pseudoElement}`
  return `${SCOPE}:where(${element})${pseudoElement}`
}

const scopeSelectorList = selectorList =>
  [...new Set(splitTopLevel(selectorList).map(scopeSelector))].join(', ')

const scopePreflight = () => ({
  postcssPlugin: 'quantum-scope-preflight',
  OnceExit(root) {
    root.walkAtRules('layer', layer => {
      if (layer.params !== SOURCE_LAYER || !layer.nodes) return
      const rootRules = []
      layer.walkRules(rule => {
        rule.selector = scopeSelectorList(rule.selector)
        if (rule.selector === ROOT && rule.parent === layer)
          rootRules.push(rule)
      })
      for (const rule of rootRules) layer.append(rule)
      layer.params = TARGET_LAYER
    })
  }
})
scopePreflight.postcss = true

module.exports = scopePreflight
module.exports.scopeSelectorList = scopeSelectorList
module.exports.SOURCE_LAYER = SOURCE_LAYER
