import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest
} from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Button } from '../src/components/Button'
import { HeroButton } from '../src/components/HeroButton'
import { Input } from '../src/components/Input'
import { Label } from '../src/components/Label'
import { ControlLabel } from '../src/components/ControlLabel'
import { RadioGroup, Radio } from '../src/components/Radio'
import {
  CheckboxGroup,
  CheckboxGroupItem
} from '../src/components/CheckboxGroup'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../src/components/Table'
import { resetDeprecationWarnings } from '../src/lib/deprecated'

let warn: jest.SpiedFunction<typeof console.warn>

beforeEach(() => {
  resetDeprecationWarnings()
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  warn.mockRestore()
})

const html = (element: React.ReactElement) => renderToStaticMarkup(element)

const START = <i data-side="start" />
const END = <i data-side="end" />

describe.each([
  ['Button', Button],
  ['HeroButton', HeroButton]
] as const)('%s side children', (name, Component) => {
  it('draws startSideChild before the label and endSideChild after it', () => {
    const markup = html(
      <Component startSideChild={START} endSideChild={END}>
        Save
      </Component>
    )
    const start = markup.indexOf('data-side="start"')
    const label = markup.indexOf('Save')
    const end = markup.indexOf('data-side="end"')
    expect(start).toBeGreaterThan(-1)
    expect(start).toBeLessThan(label)
    expect(label).toBeLessThan(end)
    expect(warn).not.toHaveBeenCalled()
  })

  it('renders the deprecated names exactly as the new ones', () => {
    expect(
      html(
        <Component
          leftSideChild={START}
          rightSideChild={END}
          leftSideClassName="s"
          rightSideClassName="e"
        >
          Save
        </Component>
      )
    ).toBe(
      html(
        <Component
          startSideChild={START}
          endSideChild={END}
          startSideClassName="s"
          endSideClassName="e"
        >
          Save
        </Component>
      )
    )
  })

  it('lets the new name win when both are passed', () => {
    const markup = html(
      <Component startSideChild={START} leftSideChild={<b data-old />}>
        Save
      </Component>
    )
    expect(markup).toContain('data-side="start"')
    expect(markup).not.toContain('data-old')
  })

  it('warns once per deprecated prop', () => {
    html(<Component leftSideChild={START}>Save</Component>)
    html(<Component leftSideChild={START}>Save</Component>)
    html(<Component rightSideChild={END}>Save</Component>)
    expect(warn).toHaveBeenCalledTimes(2)
    expect(warn.mock.calls[0][0]).toBe(
      `${name}: \`leftSideChild\` is deprecated and will be removed in 3.0. ` +
        'Use `startSideChild` instead.'
    )
  })
})

describe('Input side children', () => {
  it('renders the deprecated names exactly as the new ones', () => {
    expect(
      html(
        <Input
          aria-label="Name"
          leftSideChild={START}
          rightSideChild={END}
          leftSideClassName="s"
        />
      )
    ).toBe(
      html(
        <Input
          aria-label="Name"
          startSideChild={START}
          endSideChild={END}
          startSideClassName="s"
        />
      )
    )
  })

  it.each([
    ['startSideChild', { startSideChild: null }],
    ['leftSideChild', { leftSideChild: null }]
  ])('removes the search magnifier with %s={null}', (_, props) => {
    const markup = html(<Input type="search" aria-label="Search" {...props} />)
    expect(markup).not.toContain('<svg')
  })

  it('lets the new name win, including a null that removes the icon', () => {
    const markup = html(
      <Input
        type="search"
        aria-label="Search"
        startSideChild={null}
        leftSideChild={<b data-old />}
      />
    )
    expect(markup).not.toContain('data-old')
    expect(markup).not.toContain('<svg')
  })
})

describe('side values', () => {
  it.each([
    ['left', 'start'],
    ['right', 'end']
  ] as const)('Label align="%s" renders as "%s"', (physical, logical) => {
    expect(html(<Label align={physical}>Name</Label>)).toBe(
      html(<Label align={logical}>Name</Label>)
    )
  })

  it.each([
    ['left', 'start'],
    ['right', 'end']
  ] as const)(
    'ControlLabel position="%s" renders as "%s"',
    (physical, logical) => {
      const control = <input id="c" type="checkbox" />
      expect(
        html(
          <ControlLabel label="Agree" position={physical}>
            {control}
          </ControlLabel>
        )
      ).toBe(
        html(
          <ControlLabel label="Agree" position={logical}>
            {control}
          </ControlLabel>
        )
      )
    }
  )

  it('ControlLabel puts the label before the control at the start', () => {
    const markup = html(
      <ControlLabel label="Agree" position="start">
        <input id="c" type="checkbox" />
      </ControlLabel>
    )
    expect(markup.indexOf('Agree')).toBeLessThan(markup.indexOf('<input'))
  })

  it.each([
    ['left', 'start'],
    ['right', 'end']
  ] as const)(
    'RadioGroup labelPosition="%s" renders as "%s"',
    (physical, logical) => {
      const group = (labelPosition: typeof physical | typeof logical) => (
        <RadioGroup legend="Delivery" labelPosition={labelPosition}>
          <Radio id="r" value="a" label="Standard" />
        </RadioGroup>
      )
      expect(html(group(physical))).toBe(html(group(logical)))
    }
  )

  it.each([
    ['left', 'start'],
    ['right', 'end']
  ] as const)(
    'CheckboxGroup labelPosition="%s" renders as "%s"',
    (physical, logical) => {
      const group = (labelPosition: typeof physical | typeof logical) => (
        <CheckboxGroup legend="Contact" labelPosition={labelPosition}>
          <CheckboxGroupItem id="c" value="email" label="Email" />
        </CheckboxGroup>
      )
      expect(html(group(physical))).toBe(html(group(logical)))
    }
  )

  it('does not warn for start and end, including internal Label use', () => {
    html(
      <RadioGroup legend="Delivery" labelPosition="start">
        <Radio id="r" value="a" label="Standard" />
      </RadioGroup>
    )
    html(
      <ControlLabel label="Agree" position="start">
        <input id="c" type="checkbox" />
      </ControlLabel>
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once for a deprecated value', () => {
    html(<Label align="right">Name</Label>)
    html(<Label align="right">Name</Label>)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toBe(
      'Label: `align="right"` is deprecated and will be removed in 3.0. ' +
        'Use `align="end"` instead.'
    )
  })
})

describe('Table align', () => {
  const table = (align: React.ComponentProps<typeof TableCell>['align']) =>
    html(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead align={align} onSort={() => {}}>
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell align={align}>12</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )

  it('aligns end cells and puts the sort icon first for end', () => {
    const markup = table('end')
    expect(markup.match(/text-end/g)).toHaveLength(2)
    expect(markup).toContain('flex-row-reverse')
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    ['left', 'start'],
    ['right', 'end']
  ] as const)('renders align="%s" as "%s"', (physical, logical) => {
    expect(table(physical)).toBe(table(logical))
  })

  it('warns once per component for a deprecated value', () => {
    table('right')
    table('right')
    expect(warn.mock.calls.map(([message]) => message)).toEqual([
      'TableHead: `align="right"` is deprecated and will be removed in 3.0. ' +
        'Use `align="end"` instead.',
      'TableCell: `align="right"` is deprecated and will be removed in 3.0. ' +
        'Use `align="end"` instead.'
    ])
  })

  it('does not warn for center', () => {
    table('center')
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('in production', () => {
  const env = process.env.NODE_ENV

  afterEach(() => {
    process.env.NODE_ENV = env
  })

  it('does not warn', () => {
    process.env.NODE_ENV = 'production'
    html(<Button leftSideChild={START}>Save</Button>)
    html(<Label align="left">Name</Label>)
    expect(warn).not.toHaveBeenCalled()
  })
})
