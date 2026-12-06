import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as React from 'react'

import { Button } from '../src/components/Button'
import { Card } from '../src/components/Card'
import { Notice } from '../src/components/Notice'
import { Pagination } from '../src/components/Pagination'
import { Table, TableBody, TableCell, TableRow } from '../src/components/Table'
import { classesOf } from './helpers/markup'

const COMPONENTS = path.join(__dirname, '../src/components')

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) && !/\.stories\.tsx?$/.test(entry.name)
      ? [full]
      : []
  })

describe('corner radius scale', () => {
  it('keeps components off rounded-xl and larger', () => {
    const oversized = sourceFiles(COMPONENTS).flatMap(file =>
      [
        ...fs
          .readFileSync(file, 'utf8')
          .matchAll(/(?<=^|[\s'"`:!])rounded(?:-[a-z]{1,2})?-\d*xl\b/gm)
      ].map(match => `${path.relative(COMPONENTS, file)}: ${match[0]}`)
    )
    expect(oversized).toEqual([])
  })

  it('uses a named size instead of bare rounded', () => {
    const bare = sourceFiles(COMPONENTS).flatMap(file =>
      [
        ...fs
          .readFileSync(file, 'utf8')
          .matchAll(/(?<=[\s'"`:!])rounded(?:-[trblse]{1,2})?(?=[\s'"`!])/gm)
      ]
        .filter(
          match => !/shape:\s*'$/.test(match.input!.slice(0, match.index))
        )
        .map(match => `${path.relative(COMPONENTS, file)}: ${match[0]}`)
    )
    expect(bare).toEqual([])
  })

  it('gives controls rounded-md', () => {
    expect(classesOf(<Button>Save</Button>, 'button')).toContain('rounded-md')
    expect(
      classesOf(
        <Pagination
          currentPage={1}
          setCurrentPage={() => {}}
          numberOfItemsPerPage={10}
          totalNumberOfFilteredItems={30}
        />,
        'button[aria-label="Go to page 1"]'
      )
    ).toContain('rounded-md')
  })

  it('gives surfaces rounded-lg', () => {
    expect(classesOf(<Card>Body</Card>)).toContain('rounded-lg')
    expect(classesOf(<Notice>Heads up</Notice>)).toContain('rounded-lg')
    expect(
      classesOf(
        <Table bordered>
          <TableBody>
            <TableRow>
              <TableCell>Cell</TableCell>
            </TableRow>
          </TableBody>
        </Table>,
        'div'
      )
    ).toContain('rounded-lg')
  })

  it('gives buttons nested inside a surface rounded-sm', () => {
    expect(
      classesOf(<Notice onDismiss={() => {}}>Heads up</Notice>, 'button')
    ).toContain('rounded-sm')
  })
})
