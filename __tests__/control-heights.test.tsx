import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as React from 'react'

import { Button } from '../src/components/Button'
import { Calendar } from '../src/components/Calendar'
import { Chip } from '../src/components/Chip'
import { IconButton } from '../src/components/IconButton'
import { Input } from '../src/components/Input'
import { triggerVariants } from '../src/components/Select/triggerVariants'
import { SplitButton } from '../src/components/SplitButton'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow
} from '../src/components/Table'
import { BsPlus } from '../src/assets'
import { classesOf } from './helpers/markup'

const COMPONENTS = path.join(__dirname, '../src/components')

const CONTROLS = [
  'Button',
  'Calendar',
  'Chip',
  'IconButton',
  'Input',
  'Select',
  'SplitButton',
  'Table'
]

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) && !/\.stories\.tsx?$/.test(entry.name)
      ? [full]
      : []
  })

describe('control height scale', () => {
  it('keeps arbitrary pixel heights and vertical padding out of controls', () => {
    const arbitrary = CONTROLS.flatMap(name =>
      sourceFiles(path.join(COMPONENTS, name)).flatMap(file =>
        [
          ...fs
            .readFileSync(file, 'utf8')
            .matchAll(/(?<=[\s'"`:!])(?:min-)?(?:h|py|size)-\[\d+px\]/g)
        ].map(match => `${path.relative(COMPONENTS, file)}: ${match[0]}`)
      )
    )
    expect(arbitrary).toEqual([])
  })

  it.each([
    ['xs', 'h-9'],
    ['sm', 'h-9'],
    ['md', 'h-10'],
    ['lg', 'h-12']
  ] as const)('sizes Button %s at %s for every variant', (size, height) => {
    for (const variant of ['primary', 'secondary', 'tertiary'] as const) {
      const classes = classesOf(
        <Button variant={variant} size={size}>
          Save
        </Button>,
        'button'
      )
      expect(classes).toContain(height)
      expect(classes.filter(c => c.startsWith('py-'))).toEqual([])
    }
  })

  it.each([
    ['xs', 'h-9'],
    ['sm', 'h-9'],
    ['md', 'h-10'],
    ['lg', 'h-12']
  ] as const)('sizes IconButton %s at %s', (size, height) => {
    expect(
      classesOf(
        <IconButton label="Add" icon={<BsPlus />} size={size} />,
        'button'
      )
    ).toContain(height)
  })

  it.each([
    ['sm', 'h-9'],
    ['default', 'h-10'],
    ['lg', 'h-12']
  ] as const)('sizes Input %s at %s', (size, height) => {
    expect(
      classesOf(<Input type="text" variant="primary" size={size} />, 'div')
    ).toContain(height)
  })

  it.each([
    ['sm', 'h-9'],
    ['default', 'h-10'],
    ['lg', 'h-12'],
    [undefined, 'h-10']
  ] as const)('sizes the Select trigger %s at %s', (size, height) => {
    const classes = triggerVariants({ size }).split(' ')
    expect(classes).toContain(height)
    expect(classes.filter(c => c.startsWith('py-'))).toEqual([])
  })

  it.each([undefined, 'sm', 'default', 'lg'] as const)(
    'gives Input and the Select trigger the same height for size %p',
    size => {
      const height = (classes: string[]) =>
        classes.filter(c => /^h-\d+$/.test(c))
      expect(height(triggerVariants({ size }).split(' '))).toEqual(
        height(
          classesOf(<Input type="text" variant="primary" size={size} />, 'div')
        )
      )
    }
  )

  it.each([
    ['sm', 'h-9'],
    ['md', 'h-10']
  ] as const)(
    'sizes SplitButton %s at %s on the outer box, for both variants',
    (size, height) => {
      for (const variant of ['primary', 'secondary'] as const) {
        const outer = classesOf(
          <SplitButton label="Save" variant={variant} size={size}>
            {null}
          </SplitButton>,
          'div'
        )
        expect(outer).toContain(height)
        const action = classesOf(
          <SplitButton label="Save" variant={variant} size={size}>
            {null}
          </SplitButton>,
          'button'
        )
        expect(action.filter(c => c.startsWith('py-'))).toEqual([])
      }
    }
  )

  it.each([
    ['default', 'h-6'],
    ['lg', 'h-8']
  ] as const)('sizes Chip %s at %s', (size, height) => {
    const classes = classesOf(<Chip size={size}>Filter</Chip>, 'button')
    expect(classes).toContain(height)
    expect(classes.filter(c => c.startsWith('py-'))).toEqual([])
    expect(classes).not.toContain('border')
  })

  it('makes Calendar days square at size-9', () => {
    const day = classesOf(
      <Calendar mode="single" month={new Date(2024, 5, 1)} />,
      'td button'
    )
    expect(day).toContain('size-9')
    expect(day).not.toContain('w-full')
  })

  it('sizes Table rows at h-12', () => {
    expect(
      classesOf(
        <Table>
          <TableBody>
            <TableRow />
          </TableBody>
        </Table>,
        'tr'
      )
    ).toContain('h-12')
  })

  it('lets the h-12 row set the Table header height', () => {
    const head = classesOf(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
      'th'
    )
    expect(head).toContain('py-3')
    expect(head).not.toContain('py-5')
  })
})
