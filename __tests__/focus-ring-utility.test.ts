import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import { cn, THEME_SHADOWS } from '../src/lib/utils'
import theme from '../src/theme'

const SRC = path.join(__dirname, '../src')

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) ? [full] : []
  })

const files = [
  ...sourceFiles(path.join(SRC, 'components')),
  ...sourceFiles(path.join(SRC, 'lib'))
]

const HAND_WRITTEN_RING =
  /(?<=^|[\s'"`:])shadow-(?:focus|brandGreen\w*|\[[^\]\s]*brandGreen[^\]\s]*\])(?=[\s'"`]|$)/gm

const handWrittenRings = (file: string) =>
  [...fs.readFileSync(file, 'utf8').matchAll(HAND_WRITTEN_RING)].map(
    match => match[0]
  )

describe('focus rings in components', () => {
  it('finds the sources to check', () => {
    expect(files.length).toBeGreaterThan(50)
    expect(
      fs.readFileSync(path.join(SRC, 'lib/fieldStates.ts'), 'utf8')
    ).toContain('focus-within:focus-ring')
  })

  it('recognises a hand-written ring', () => {
    const tokens = [
      "'focus-visible:shadow-brandGreen'",
      "'dark:focus-visible:shadow-brandGreen10'",
      "'dark:focus-visible:shadow-[0_0_0_4px_var(--color-brandGreen-10)]'",
      "'focus-visible:focus-ring'",
      "'focus-visible:shadow-focus'",
      "'focus-visible:shadow-focus-error'",
      "'focus-visible:shadow-red'"
    ].join('\n')

    expect([...tokens.matchAll(HAND_WRITTEN_RING)].map(m => m[0])).toEqual([
      'shadow-brandGreen',
      'shadow-brandGreen10',
      'shadow-[0_0_0_4px_var(--color-brandGreen-10)]',
      'shadow-focus'
    ])
  })

  it.each(files.map(file => [path.relative(SRC, file), file]))(
    '%s uses the focus-ring utility instead of spelling the ring out',
    (_name, file) => {
      expect(handWrittenRings(file)).toEqual([])
    }
  )
})

describe('cn() with the focus ring and named shadows', () => {
  it('knows every shadow token in the theme', () => {
    expect(THEME_SHADOWS).toEqual(
      Object.keys(theme.boxShadow).map(name => (name === 'DEFAULT' ? '' : name))
    )
  })

  it.each([
    ['focus-visible:focus-ring', 'focus-visible:shadow-none'],
    ['focus-visible:focus-ring', 'focus-visible:shadow-focus-error'],
    ['focus-visible:focus-ring', 'focus-visible:shadow-red'],
    ['focus-visible:focus-ring', 'focus-visible:shadow-[0_0_0_2px_red]'],
    ['shadow-raised', 'shadow-none'],
    ['focus-within:shadow-focus-error', 'focus-within:focus-ring']
  ])('lets %s be replaced by a later %s', (ours, theirs) => {
    expect(cn(ours, theirs)).toBe(theirs)
  })

  it('keeps rings under different variants', () => {
    expect(cn('shadow-raised', 'has-[:focus-visible]:focus-ring')).toBe(
      'shadow-raised has-[:focus-visible]:focus-ring'
    )
  })
})
