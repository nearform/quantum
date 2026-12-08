import { describe, expect, it } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'
import postcss, { type AtRule, type Rule } from 'postcss'
import pkg from '../package.json'
import scopePreflight, {
  scopeSelectorList
} from '../scripts/postcss-scope-preflight.cjs'
import { describeIfBuilt } from './helpers/built'
import { MARKER, analyseFile, componentFiles } from './helpers/componentRoots'

const repoRoot = path.join(__dirname, '..')
const dist = path.join(repoRoot, 'dist')
const SCOPE = ':where([data-quantum], [data-quantum] *)'

const layerOf = (rule: Rule) => {
  let node: postcss.Node | undefined = rule.parent ?? undefined
  while (node) {
    if (node.type === 'atrule' && (node as AtRule).name === 'layer') {
      return (node as AtRule).params
    }
    node = node.parent ?? undefined
  }
  return undefined
}

const baseSelectors = (css: string) => {
  const selectors: string[] = []
  postcss.parse(css).walkRules(rule => {
    if (layerOf(rule) === 'base') selectors.push(...rule.selectors)
  })
  return selectors
}

describe('scoping preflight to Quantum components', () => {
  it.each([
    ['*', SCOPE],
    ['::backdrop', `${SCOPE}::backdrop`],
    [':after', `${SCOPE}:after`],
    ['::file-selector-button', `${SCOPE}::file-selector-button`],
    ['h1', `${SCOPE}:where(h1)`],
    ['abbr:where([title])', `${SCOPE}:where(abbr:where([title]))`],
    [
      ':where(select:is([multiple], [size])) optgroup',
      `${SCOPE}:where(:where(select:is([multiple], [size])) optgroup)`
    ],
    ['input::placeholder', `${SCOPE}:where(input)::placeholder`],
    ['html', ':where([data-quantum]:not([data-quantum] *))'],
    ['html, :host', ':where([data-quantum]:not([data-quantum] *))']
  ])('rewrites %s', (selector, expected) => {
    expect(scopeSelectorList(selector)).toBe(expected)
  })

  it('moves the rules into base, with the root rule last', async () => {
    const { css } = await postcss([scopePreflight()]).process(
      '@layer quantum-preflight { html { font-family: x } button { font: inherit } }',
      { from: undefined }
    )
    const rules: string[] = []
    postcss.parse(css).walkRules(rule => {
      rules.push(`${layerOf(rule)} ${rule.selector}`)
    })
    expect(rules).toEqual([
      `base ${SCOPE}:where(button)`,
      'base :where([data-quantum]:not([data-quantum] *))'
    ])
  })

  it('leaves other layers alone', async () => {
    const input = '@layer base { h1 { margin: 0 } }'
    const { css } = await postcss([scopePreflight()]).process(input, {
      from: undefined
    })
    expect(css).toBe(input)
  })
})

describeIfBuilt(path.join(dist, 'global.css'))('published stylesheets', () => {
  const read = (file: string) => fs.readFileSync(path.join(dist, file), 'utf8')

  const QUANTUM_BASE = new Set([
    ':root',
    '.dark',
    'button:not(:disabled)',
    '[role=button]:not(:disabled)'
  ])

  it('global.css scopes every reset rule to [data-quantum]', () => {
    const unscoped = baseSelectors(read('global.css')).filter(
      selector =>
        !selector.includes(`[${MARKER}]`) && !QUANTUM_BASE.has(selector)
    )
    expect(unscoped).toEqual([])
  })

  it('global.css still carries the scoped reset', () => {
    const selectors = baseSelectors(read('global.css'))
    expect(selectors).toContain(SCOPE)
    expect(selectors).toContain(`${SCOPE}:where(ul)`)
  })

  it('global.css leaves host headings, lists and media alone', () => {
    const css = read('global.css')
    expect(css).not.toMatch(/(^|[{}])h1,h2,h3,h4,h5,h6\{/)
    expect(css).not.toMatch(/(^|[{}])ol,ul,menu\{/)
    expect(css).not.toMatch(/(^|[{}])img,svg,video/)
  })

  it('preflight.css ships the unscoped reset with the Quantum font', () => {
    const css = read('preflight.css')
    const selectors = baseSelectors(css)
    expect(selectors).toEqual(expect.arrayContaining(['*', 'html', 'ul']))
    expect(selectors.some(selector => selector.includes(MARKER))).toBe(false)
    expect(css).toContain('"Quantum Inter"')
  })

  it('exports preflight.css', () => {
    expect(pkg.exports['./preflight.css']).toBe('./dist/preflight.css')
  })
})

describe('component roots', () => {
  const analysed = componentFiles(path.join(repoRoot, 'src/components')).map(
    analyseFile
  )
  const roots = analysed.flatMap(result => result.roots)

  const WRAPPERS = /(Provider|Portal|Primitive\.Root|^<>)$/

  it('finds the components', () => {
    expect(roots.length).toBeGreaterThan(100)
  })

  it(`marks every rendered root with ${MARKER}`, () => {
    const unmarked = roots
      .filter(root => !root.marked && !WRAPPERS.test(root.tag))
      .map(root => `${root.component} <${root.tag}>`)
    expect(unmarked).toEqual([])
  })

  it(`marks an element inside every wrapper root`, () => {
    const missing = roots
      .filter(root => !root.marked && WRAPPERS.test(root.tag))
      .filter(root => root.component !== 'ChoiceItem')
      .filter(root => {
        const source = fs.readFileSync(root.file, 'utf8')
        const start = source.search(new RegExp(`const ${root.component}\\b`))
        const next = source
          .slice(start + 1)
          .search(/\n(const|export|function) /)
        const body = source.slice(
          start,
          next === -1 ? undefined : start + 1 + next
        )
        return !body.includes(`${MARKER}=""`)
      })
      .map(root => `${root.component} <${root.tag}>`)
    expect(missing).toEqual([])
  })
})
