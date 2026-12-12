import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'

const VALUE = '[\\w.\\[\\]%/()-]+'

const physicalClass = new RegExp(
  '(?<![\\w\\-\\[/.])((?:[\\w\\-\\[\\]&:>*()=.]+:)?!?-?(?:' +
    [
      `(?:m|p|scroll-m|scroll-p)[lr]-${VALUE}`,
      `(?:left|right)-${VALUE}`,
      `inset-[lr]-${VALUE}`,
      'text-(?:left|right)',
      `rounded-(?:[lr]|[tb][lr])(?:-${VALUE})?`,
      `border-[lr](?:-${VALUE})?`,
      'float-(?:left|right)',
      'clear-(?:left|right)',
      'origin-(?:top-|bottom-)?(?:left|right)',
      'bg-(?:gradient|linear)-to-[lr]'
    ].join('|') +
    '))(?![\\w\\-])',
  'g'
)

const physicalStyleKeys = (code: string) =>
  [...code.matchAll(/style=\{\{([\s\S]*?)\}\}/g)].flatMap(([, body]) =>
    [
      ...body.matchAll(
        /(?:^|[{,\s])((?:left|right|(?:margin|padding|border)(?:Left|Right)\w*))\s*:/g
      )
    ].map(match => match[1])
  )

const ALLOWED: Record<string, string[]> = {
  'components/Modal/index.tsx': ['left-[50%]']
}

const SRC = path.join(__dirname, '../src')
const sourceFiles = ['components', 'lib'].flatMap(dir =>
  (fs.readdirSync(path.join(SRC, dir), { recursive: true }) as string[])
    .filter(file => /\.tsx?$/.test(file))
    .map(file => {
      const relative = path.join(dir, file)
      return [
        relative,
        fs.readFileSync(path.join(SRC, relative), 'utf8')
      ] as const
    })
)

const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

describe('direction in src/components and src/lib', () => {
  it('recognises physical direction classes and inline styles', () => {
    const sample =
      "'mr-3 -ml-1.5 hover:pl-2 left-0 before:right-[2px] rounded-l-md rounded-tr-sm border-l text-right [&>*:first-child]:rounded-l-md'"
    expect(sample.match(physicalClass)).toHaveLength(10)
    expect(
      "'me-3 -ms-1.5 ps-2 inset-s-0 rounded-s-md rounded-se-sm border-s text-end space-x-2 items-start rounded-lg mt-2 data-[side=left]:-translate-x-1'".match(
        physicalClass
      )
    ).toBeNull()
    expect(
      physicalStyleKeys('style={{ left: `${x}%`, marginRight: 4 }}')
    ).toEqual(['left', 'marginRight'])
    expect(
      physicalStyleKeys(
        "{ left: 'ps-2' } style={{ insetInlineStart: 0, width: '1%' }}"
      )
    ).toEqual([])
  })

  it.each(sourceFiles)(
    '%s uses logical direction classes and styles',
    (file, source) => {
      const code = withoutComments(source)
      const allowed = ALLOWED[file] ?? []
      const found = [
        ...[...code.matchAll(physicalClass)].map(match => match[1]),
        ...physicalStyleKeys(code)
      ].filter(name => !allowed.includes(name))
      expect(found).toEqual([])
    }
  )
})
