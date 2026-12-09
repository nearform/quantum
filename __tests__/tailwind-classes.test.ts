import { beforeAll, describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import { parseSync } from '@swc/core'
import { __unstable__loadDesignSystem } from 'tailwindcss'

type DesignSystem = Awaited<ReturnType<typeof __unstable__loadDesignSystem>>

const SRC = path.join(__dirname, '../src')
const COMPONENTS = path.join(SRC, 'components')
const LIB = path.join(SRC, 'lib')

const loadStylesheet = async (id: string, base: string) => {
  const file =
    id === 'tailwindcss'
      ? require.resolve('tailwindcss/index.css')
      : id.startsWith('tailwindcss/')
        ? require.resolve(id)
        : path.resolve(base, id)
  return {
    path: file,
    base: path.dirname(file),
    content: fs.readFileSync(file, 'utf8')
  }
}

const loadQuantumDesignSystem = () =>
  __unstable__loadDesignSystem(
    fs.readFileSync(path.join(SRC, 'global.css'), 'utf8'),
    { base: SRC, loadStylesheet }
  )

const stringLiterals = (source: string, tsx: boolean): string[] => {
  const found: string[] = []
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (!node || typeof node !== 'object') return
    const { type } = node as { type?: string }
    if (type === 'ImportDeclaration' || type === 'ExportAllDeclaration') return
    if (type === 'StringLiteral') found.push((node as { value: string }).value)
    if (type === 'TemplateElement') {
      const { cooked, raw } = node as { cooked?: string; raw: string }
      found.push(cooked ?? raw)
    }
    for (const [key, child] of Object.entries(node)) {
      if (key !== 'span') walk(child)
    }
  }
  walk(parseSync(source, { syntax: 'typescript', tsx }))
  return found
}

const splitVariants = (token: string) => {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of token) {
    if (char === '[' || char === '(') depth++
    if (char === ']' || char === ')') depth--
    if (char === ':' && depth === 0) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }
  return { variants: parts, base: current }
}

const looksLikeClass = (ds: DesignSystem, token: string) => {
  const { variants, base } = splitVariants(token)
  if (base === '') return false
  if (variants.length > 0) return true
  return /[-[]/.test(base) && ds.parseCandidate(token).length > 0
}

const deadClasses = (ds: DesignSystem, tokens: string[]) => {
  const css = ds.candidatesToCss(tokens)
  return tokens.filter((token, i) => !css[i] && looksLikeClass(ds, token))
}

const sourceFiles = (dir: string) =>
  (fs.readdirSync(dir, { recursive: true }) as string[])
    .filter(file => /\.tsx?$/.test(file))
    .sort()

const componentFiles = sourceFiles(COMPONENTS)

const tokensIn = (file: string, dir = COMPONENTS) => {
  const source = fs.readFileSync(path.join(dir, file), 'utf8')
  const tokens = stringLiterals(source, file.endsWith('x')).flatMap(literal =>
    literal.split(/\s+/)
  )
  return [...new Set(tokens.filter(Boolean))]
}

describe('Tailwind classes in src/components', () => {
  let ds: DesignSystem

  beforeAll(async () => {
    ds = await loadQuantumDesignSystem()
  })

  it('flags classes Tailwind recognises but generates no CSS for', () => {
    expect(
      deadClasses(ds, [
        'w-fill',
        'h-fill',
        'font-serif',
        'selected:text-foreground-selected',
        'data-[side=bottom]:slide-in-from-top-2',
        'w-full',
        'self-stretch',
        'data-[disabled]:bg-grey-300',
        'dark:focus-visible:shadow-brandGreen10',
        'text-foreground-muted',
        'aria-[invalid=true]:',
        'aria-label',
        '@radix-ui/react-slot',
        'yyyy-MM-dd',
        'left',
        'size'
      ])
    ).toEqual([
      'w-fill',
      'h-fill',
      'font-serif',
      'selected:text-foreground-selected',
      'data-[side=bottom]:slide-in-from-top-2'
    ])
  })

  it('finds the component sources', () => {
    expect(componentFiles.length).toBeGreaterThan(50)
    expect(tokensIn('Button/index.tsx')).toContain('focus-visible:focus-ring')
  })

  it.each(componentFiles)('%s uses only classes that generate CSS', file => {
    expect(deadClasses(ds, tokensIn(file))).toEqual([])
  })
})

const darkClasses = (tokens: string[]) =>
  tokens.filter(token => splitVariants(token).variants.includes('dark'))

describe('dark: classes in src/components and src/lib', () => {
  it('keeps the dark variant on the .dark class for consumers', async () => {
    const ds = await loadQuantumDesignSystem()
    const [css] = ds.candidatesToCss(['dark:bg-accent'])

    expect(css).toContain(':is(.dark, .dark *)')
    expect(css).not.toContain('prefers-color-scheme')
  })

  const files = [
    ...componentFiles.map(file => ({ dir: COMPONENTS, file })),
    ...sourceFiles(LIB).map(file => ({ dir: LIB, file }))
  ].map(({ dir, file }) => ({
    file: path.relative(SRC, path.join(dir, file)),
    found: darkClasses(tokensIn(file, dir))
  }))

  it('recognises a dark: class behind other variants', () => {
    expect(
      darkClasses([
        'dark:bg-accent',
        'hover:dark:text-foreground',
        'data-[dark=true]:bg-accent',
        'bg-accent',
        'dark'
      ])
    ).toEqual(['dark:bg-accent', 'hover:dark:text-foreground'])
  })

  it('scans the lib sources', () => {
    expect(files.some(({ file }) => file.startsWith('lib/'))).toBe(true)
  })

  it.each(files)('$file has no dark: classes', ({ found }) => {
    expect(found).toEqual([])
  })
})
