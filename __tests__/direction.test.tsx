import { describe, expect, it } from '@jest/globals'
import fs from 'fs'
import path from 'path'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import * as entryPoint from '../src/index'
import { Calendar } from '../src/components/Calendar'
import { Tabs } from '../src/components/Tabs'
import { DirectionProvider } from '../src/direction'

const MONTH = new Date(2024, 5, 1)

const calendarRoot = (html: string) => html.match(/^<div[^>]*>/)![0]

describe('DirectionProvider', () => {
  it('is exported from the package entry point with useDirection', () => {
    expect(entryPoint.DirectionProvider).toBe(DirectionProvider)
    expect(typeof entryPoint.useDirection).toBe('function')
  })
})

describe('Calendar direction', () => {
  it('adds no dir attribute outside a right-to-left provider', () => {
    const html = renderToStaticMarkup(<Calendar defaultMonth={MONTH} />)
    expect(calendarRoot(html)).not.toContain('dir=')
  })

  it('takes rtl from DirectionProvider', () => {
    const html = renderToStaticMarkup(
      <DirectionProvider dir="rtl">
        <Calendar defaultMonth={MONTH} />
      </DirectionProvider>
    )
    expect(calendarRoot(html)).toContain('dir="rtl"')
  })

  it('lets its own dir prop win over the provider', () => {
    const html = renderToStaticMarkup(
      <DirectionProvider dir="rtl">
        <Calendar defaultMonth={MONTH} dir="ltr" />
      </DirectionProvider>
    )
    expect(calendarRoot(html)).toContain('dir="ltr"')
  })
})

const DIRECTION_PACKAGE = '@radix-ui/react-direction'

type LockPackage = {
  version?: string
  dependencies?: Record<string, string>
}

const root = path.join(__dirname, '..')
const pin = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  .dependencies[DIRECTION_PACKAGE] as string
const lockPackages = JSON.parse(
  fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8')
).packages as Record<string, LockPackage>

const satisfiesCaret = (version: string, [major, minor, patch]: number[]) => {
  const parts = version
    .match(/^(\d+)\.(\d+)\.(\d+)$/)
    ?.slice(1)
    .map(Number)
  if (!parts || parts[0] !== major) return false
  if (parts[1] !== minor) return parts[1] > minor
  return parts[2] >= patch
}

const directionProblems = () => {
  const copies = Object.entries(lockPackages).filter(([key]) =>
    key.endsWith(`node_modules/${DIRECTION_PACKAGE}`)
  )
  const wanted = Object.entries(lockPackages)
    .filter(([key, pkg]) => key && pkg.dependencies?.[DIRECTION_PACKAGE])
    .map(
      ([key, pkg]) =>
        `${key.replace(/^.*node_modules\//, '')} wants ${pkg.dependencies![DIRECTION_PACKAGE]}`
    )
  const fix = `Keep a ^ range for ${DIRECTION_PACKAGE} in package.json that includes the version the Radix primitives use, run npm install, and check package-lock.json has one copy. Primitives: ${wanted.join('; ')}`

  const problems: string[] = []
  const range = pin.match(/^\^(\d+)\.(\d+)\.(\d+)$/)
  if (!range) {
    problems.push(
      `package.json asks for ${DIRECTION_PACKAGE} "${pin}"; use a ^ range so consumers' installs can dedupe it with the primitives' copy. ${fix}`
    )
  }
  if (copies.length !== 1) {
    problems.push(
      `package-lock.json has ${copies.length} copies of ${DIRECTION_PACKAGE} (${copies
        .map(([key, pkg]) => `${key}@${pkg.version}`)
        .join(
          ', '
        )}); DirectionProvider and the primitives would read different contexts. ${fix}`
    )
  }
  if (!lockPackages[`node_modules/${DIRECTION_PACKAGE}`]) {
    problems.push(
      `package-lock.json has no top-level node_modules/${DIRECTION_PACKAGE}, so the package's DirectionProvider is not the copy the primitives share. ${fix}`
    )
  }
  for (const [key, pkg] of copies) {
    if (
      range &&
      !satisfiesCaret(pkg.version ?? '', range.slice(1).map(Number))
    ) {
      problems.push(
        `package-lock.json has ${key}@${pkg.version} but package.json asks for ${pin}. ${fix}`
      )
    }
  }
  return problems
}

describe(`${DIRECTION_PACKAGE} copies`, () => {
  it('has one copy in package-lock.json, inside a ^ range in package.json', () => {
    expect(directionProblems()).toEqual([])
  })

  it('shares the DirectionProvider context with the Radix primitives', () => {
    const html = renderToStaticMarkup(
      <DirectionProvider dir="rtl">
        <Tabs defaultValue="one" />
      </DirectionProvider>
    )
    expect(html).toMatch(/^<div[^>]*dir="rtl"/)
  })
})
