import { describe, expect, it } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'

const src = path.join(__dirname, '../src')

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) &&
      !/\.(test|stories)\.tsx?$/.test(entry.name)
      ? [full]
      : []
  })

const clientOnlyApis = [
  'createContext',
  'useContext',
  'useState',
  'useReducer',
  'useEffect',
  'useLayoutEffect',
  'useInsertionEffect',
  'useRef',
  'useImperativeHandle',
  'useSyncExternalStore',
  'useTransition',
  'useDeferredValue',
  'useOptimistic',
  'useActionState'
]

const handlerHelpers = [
  'inertChild',
  'withTruncatedTitle',
  'menuButtonHandlers',
  'mobileMenuKeyDown',
  'guardAriaDisabled',
  'guardAriaDisabledChild'
]

const clientOnlyApi = new RegExp(`\\b(${clientOnlyApis.join('|')})\\b`)
const handlerHelperCall = new RegExp(`\\b(${handlerHelpers.join('|')})\\(`)
const jsxHandlerExpression = /\bon[A-Z]\w*=\{[^}]*(\(|=>)/
const objectHandlerExpression =
  /\bon[A-Z]\w*:\s*(\w+\(|(\([^)]*\)|\w+)\s*=>\s*\{)/

const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const needsUseClient = (code: string) => {
  const stripped = stripComments(code)
  return [
    clientOnlyApi,
    handlerHelperCall,
    jsxHandlerExpression,
    objectHandlerExpression
  ].some(pattern => pattern.test(stripped))
}

const hasUseClient = (code: string) =>
  /^['"]use client['"];?\s*$/m.test(code.split('\n')[0])

describe('"use client" directive', () => {
  const files = sourceFiles(src).map(file => ({
    file: path.relative(src, file),
    code: fs.readFileSync(file, 'utf8')
  }))

  it('finds modules that need it', () => {
    expect(
      files.filter(({ code }) => needsUseClient(code)).length
    ).toBeGreaterThan(0)
  })

  it.each(
    files
      .filter(({ code }) => needsUseClient(code))
      .map(({ file, code }) => [file, code])
  )('%s starts with "use client"', (_, code) => {
    expect(hasUseClient(code)).toBe(true)
  })

  it.each([
    ['useState', 'const [a, setA] = React.useState(0)', true],
    ['createContext', 'const Ctx = createContext(null)', true],
    ['inline arrow handler', '<button onClick={() => go(1)} />', true],
    ['inline named-arg handler', '<img onError={e => fail(e)} />', true],
    [
      'inline block handler',
      '<a onClick={e => {\n  e.preventDefault()\n}} />',
      true
    ],
    [
      'handler built by a call',
      '<button onPointerEnter={withTruncatedTitle(onPointerEnter)} />',
      true
    ],
    [
      'handler built by a call in cloneElement props',
      'cloneElement(child, { onPointerEnter: wrap(onPointerEnter) })',
      true
    ],
    [
      'arrow handler in cloneElement props',
      'cloneElement(child, { onClick: e => {\n  go(e)\n} })',
      true
    ],
    ['inertChild', 'inert ? inertChild(children) : children', true],
    ['prop passthrough', '<button onClick={onClick} />', false],
    [
      'conditional passthrough',
      '<button onClick={inert ? undefined : onClick} />',
      false
    ],
    ['handler prop type', 'onRemove: () => void', false],
    ['optional handler prop type', 'onSort?: React.MouseEventHandler', false],
    ['useId', 'const id = React.useId()', false],
    [
      'hook named in a comment',
      '/** `useRef` does not work here */\nconst x = 1',
      false
    ],
    [
      'hook named in a line comment',
      '// useEffect would dedupe\nconst x = 1',
      false
    ]
  ])('detects %s: %s', (_, code, expected) => {
    expect(needsUseClient(code)).toBe(expected)
  })
})
