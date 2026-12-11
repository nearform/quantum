/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { BackLink } from '../src/components/BackLink'
import { Badge } from '../src/components/Badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage
} from '../src/components/Breadcrumb'
import { Button } from '../src/components/Button'
import { Card, CardDescription, CardTitle } from '../src/components/Card'
import { Chip } from '../src/components/Chip'
import {
  DocsList,
  DocsListGroup,
  DocsListGroupTrigger,
  DocsListItem,
  DocsListItems,
  DocsListLink
} from '../src/components/DocsList'
import { Navigation, NavigationLink } from '../src/components/Navigation'
import { PageHeader, PageHeaderTitle } from '../src/components/PageHeader'
import { Stat, Stats } from '../src/components/Stats'
import {
  Subnav,
  SubnavItem,
  SubnavLink,
  SubnavList
} from '../src/components/Subnav'
import { Tabs, TabsList, TabsTrigger } from '../src/components/Tabs'
import {
  syncTruncatedTitle,
  truncateSlotChildren
} from '../src/lib/textOverflow'

const LONG = 'https://example.com/a/really/long/unbroken/path/to/a/resource'

const setWidths = (
  element: Element,
  scrollWidth: number,
  clientWidth = 100
) => {
  Object.defineProperty(element, 'scrollWidth', {
    configurable: true,
    value: scrollWidth
  })
  Object.defineProperty(element, 'clientWidth', {
    configurable: true,
    value: clientWidth
  })
}

const truncatable = (text: string) => {
  const element = document.createElement('a')
  const label = document.createElement('span')
  label.setAttribute('data-truncate', '')
  label.textContent = text
  element.appendChild(label)
  return { element, label }
}

describe('syncTruncatedTitle', () => {
  it('sets the full text as the title when the label is cut off', () => {
    const { element, label } = truncatable(LONG)
    setWidths(label, 400)

    syncTruncatedTitle(element)

    expect(element.getAttribute('title')).toBe(LONG)
  })

  it('sets no title when the label fits', () => {
    const { element, label } = truncatable('Short')
    setWidths(label, 50)

    syncTruncatedTitle(element)

    expect(element.hasAttribute('title')).toBe(false)
  })

  it('removes its own title once the label fits again', () => {
    const { element, label } = truncatable(LONG)
    setWidths(label, 400)
    syncTruncatedTitle(element)
    setWidths(label, 400, 600)

    syncTruncatedTitle(element)

    expect(element.hasAttribute('title')).toBe(false)
  })

  it('leaves a title the consumer set', () => {
    const { element, label } = truncatable(LONG)
    element.setAttribute('title', 'Custom')
    setWidths(label, 400)

    syncTruncatedTitle(element)

    expect(element.getAttribute('title')).toBe('Custom')
  })

  it('checks the element itself when it is the truncating box', () => {
    const element = document.createElement('a')
    element.setAttribute('data-truncate', '')
    element.textContent = LONG
    setWidths(element, 400)

    syncTruncatedTitle(element)

    expect(element.getAttribute('title')).toBe(LONG)
  })
})

describe('truncateSlotChildren', () => {
  it('wraps text children and leaves elements alone', () => {
    const { container } = render(
      <p>{truncateSlotChildren(['Label', <svg key="icon" />], false)}</p>
    )

    expect(container.innerHTML).toBe(
      '<p><span data-truncate="" class="min-w-0 truncate">Label</span><svg></svg></p>'
    )
  })

  it('wraps the text inside an asChild element', () => {
    const { container } = render(
      <>{truncateSlotChildren(<a href="/docs">Docs</a>, true)}</>
    )

    expect(container.innerHTML).toBe(
      '<a href="/docs"><span data-truncate="" class="min-w-0 truncate">Docs</span></a>'
    )
  })

  it('wraps a label with no text children as one piece', () => {
    const { container } = render(
      <p>{truncateSlotChildren(<span>Label</span>, false)}</p>
    )

    expect(container.innerHTML).toBe(
      '<p><span data-truncate="" class="min-w-0 truncate"><span>Label</span></span></p>'
    )
  })

  it('ignores empty strings when wrapping an element label', () => {
    const value = ''
    const { container } = render(
      <p>
        {truncateSlotChildren([value, <span key="label">Label</span>], false)}
      </p>
    )

    expect(container.innerHTML).toBe(
      '<p><span data-truncate="" class="min-w-0 truncate"><span>Label</span></span></p>'
    )
  })

  it('wraps only the element label and leaves a later badge alone', () => {
    const { container } = render(
      <p>
        {truncateSlotChildren(
          [<span key="label">Label</span>, <Badge key="count">3</Badge>],
          false
        )}
      </p>
    )

    expect(container.innerHTML).toContain(
      '<p><span data-truncate="" class="min-w-0 truncate"><span>Label</span></span>'
    )
  })

  it('skips a leading decorative icon when picking the element label', () => {
    const { container } = render(
      <p>
        {truncateSlotChildren(
          [
            <i key="icon" aria-hidden="true" />,
            <span key="label">Label</span>,
            <Badge key="count">3</Badge>
          ],
          false
        )}
      </p>
    )

    expect(container.innerHTML).toContain(
      '<p><i aria-hidden="true"></i><span data-truncate="" class="min-w-0 truncate"><span>Label</span></span>'
    )
  })

  it('skips a leading Badge when picking the element label', () => {
    render(
      <p data-testid="item">
        {truncateSlotChildren(
          [<Badge key="count">3</Badge>, <span key="label">Label</span>],
          false
        )}
      </p>
    )

    const labels = screen
      .getByTestId('item')
      .querySelectorAll('[data-truncate]')

    expect(Array.from(labels, label => label.textContent)).toEqual(['Label'])
  })

  it('wraps several element labels as one piece', () => {
    const { container } = render(
      <p>
        {truncateSlotChildren(
          [
            <span key="a">First</span>,
            <span key="b">Second</span>,
            <Badge key="count">3</Badge>
          ],
          false
        )}
      </p>
    )

    const labels = container.querySelectorAll('[data-truncate]')

    expect(Array.from(labels, label => label.textContent)).toEqual([
      'FirstSecond'
    ])
  })

  it('looks inside a fragment for the element label and badge', () => {
    const { container } = render(
      <p>
        {truncateSlotChildren(
          <>
            <span>Label</span>
            <Badge>3</Badge>
          </>,
          false
        )}
      </p>
    )

    expect(container.innerHTML).toContain(
      '<p><span data-truncate="" class="min-w-0 truncate"><span>Label</span></span>'
    )
  })

  it('wraps icon-only children as one piece', () => {
    const { container } = render(<p>{truncateSlotChildren(<svg />, false)}</p>)

    expect(container.innerHTML).toBe(
      '<p><span data-truncate="" class="min-w-0 truncate"><svg></svg></span></p>'
    )
  })

  it('wraps an element label inside an asChild element', () => {
    const { container } = render(
      <>
        {truncateSlotChildren(
          <a href="/docs">
            <span>Docs</span>
          </a>,
          true
        )}
      </>
    )

    expect(container.innerHTML).toBe(
      '<a href="/docs"><span data-truncate="" class="min-w-0 truncate"><span>Docs</span></span></a>'
    )
  })

  it('leaves render-function children of an asChild element alone', () => {
    const renderLabel = () => 'Docs'
    const child = (
      <a href="/docs">{renderLabel as unknown as React.ReactNode}</a>
    )

    const result = truncateSlotChildren(child, true)

    expect(result).toBe(child)
  })
})

describe('single-line items truncate', () => {
  it.each<[string, React.ReactElement, string]>([
    ['Button', <Button key="b">{LONG}</Button>, 'button'],
    ['Chip', <Chip key="c">{LONG}</Chip>, 'button'],
    [
      'BackLink',
      <BackLink key="bl" href="/">
        {LONG}
      </BackLink>,
      'link'
    ],
    [
      'BreadcrumbLink',
      <BreadcrumbLink key="br" href="/">
        {LONG}
      </BreadcrumbLink>,
      'link'
    ],
    [
      'NavigationLink',
      <Navigation key="n">
        <NavigationLink href="/">{LONG}</NavigationLink>
      </Navigation>,
      'link'
    ],
    [
      'SubnavLink',
      <Subnav key="s" aria-label="Sub">
        <SubnavList>
          <SubnavItem>
            <SubnavLink href="/">{LONG}</SubnavLink>
          </SubnavItem>
        </SubnavList>
      </Subnav>,
      'link'
    ],
    [
      'DocsListLink',
      <DocsList key="d">
        <DocsListItems>
          <DocsListItem>
            <DocsListLink href="/">{LONG}</DocsListLink>
          </DocsListItem>
        </DocsListItems>
      </DocsList>,
      'link'
    ],
    [
      'DocsListGroupTrigger',
      <DocsList key="dg">
        <DocsListItems>
          <DocsListGroup>
            <DocsListGroupTrigger>{LONG}</DocsListGroupTrigger>
          </DocsListGroup>
        </DocsListItems>
      </DocsList>,
      'button'
    ],
    [
      'TabsTrigger',
      <Tabs key="t" defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">{LONG}</TabsTrigger>
        </TabsList>
      </Tabs>,
      'tab'
    ]
  ])('%s shows the full label as a title when cut off', (_, ui, role) => {
    render(ui)
    const control = screen.getByRole(role)
    const box = control.matches('[data-truncate]')
      ? control
      : control.querySelector('[data-truncate]')!
    setWidths(box, 400)

    fireEvent.pointerEnter(control)

    expect(control.getAttribute('title')).toBe(LONG)
  })

  it('shows the current breadcrumb in full as a title when cut off', () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>{LONG}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
    const page = screen.getByText(LONG)
    setWidths(page, 400)

    fireEvent.pointerEnter(page)

    expect(page.getAttribute('title')).toBe(LONG)
  })

  it('leaves the Tabs count out of the title', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a" count={12}>
            {LONG}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const tab = screen.getByRole('tab')
    setWidths(tab.querySelector('[data-truncate]')!, 400)

    fireEvent.pointerEnter(tab)

    expect(tab.getAttribute('title')).toBe(LONG)
  })

  it('leaves Button side text out of the title', () => {
    render(<Button endSideChild="Ctrl+S">{LONG}</Button>)
    const button = screen.getByRole('button')
    setWidths(button.querySelector('[data-truncate]')!, 400)

    fireEvent.pointerEnter(button)

    expect(button.getAttribute('title')).toBe(LONG)
  })

  it('joins a label built from several strings into one title', () => {
    const count = 3
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Delete {count} files</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const tab = screen.getByRole('tab')
    setWidths(tab.querySelector('[data-truncate]')!, 400)

    fireEvent.pointerEnter(tab)

    expect(tab.getAttribute('title')).toBe('Delete 3 files')
  })

  it('still calls a consumer onPointerEnter', () => {
    const onPointerEnter = jest.fn()
    render(<Button onPointerEnter={onPointerEnter}>{LONG}</Button>)

    fireEvent.pointerEnter(screen.getByRole('button'))

    expect(onPointerEnter).toHaveBeenCalledTimes(1)
  })

  it('does not clip an element placed after a Button label', () => {
    render(
      <Button>
        {LONG} <kbd>⌘S</kbd>
      </Button>
    )

    const shortcut = screen.getByText('⌘S')

    expect(shortcut.closest('[data-truncate]')).toBeNull()
  })

  it('does not clip an element placed inside a Chip', () => {
    render(
      <Chip>
        {LONG} <kbd>3</kbd>
      </Chip>
    )

    const count = screen.getByText('3')

    expect(count.closest('[data-truncate]')).toBeNull()
  })

  it('truncates a Button label built from several strings', () => {
    const count = 3
    render(<Button>Delete {count} files</Button>)

    const label = screen.getByRole('button').querySelector('[data-truncate]')

    expect(label?.textContent).toBe('Delete 3 files')
  })

  it('truncates a label mixing text and a number as one piece', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Inbox {5}</TabsTrigger>
        </TabsList>
      </Tabs>
    )

    const labels = screen.getByRole('tab').querySelectorAll('[data-truncate]')

    expect(Array.from(labels, label => label.textContent)).toEqual(['Inbox 5'])
  })

  it('truncates the text of a DocsList group trigger as one piece', () => {
    const name = 'Guides'
    render(
      <DocsList>
        <DocsListItems>
          <DocsListGroup>
            <DocsListGroupTrigger>{name} settings</DocsListGroupTrigger>
          </DocsListGroup>
        </DocsListItems>
      </DocsList>
    )

    const labels = screen
      .getByRole('button')
      .querySelectorAll('[data-truncate]')

    expect(Array.from(labels, label => label.textContent)).toEqual([
      'Guides settings'
    ])
  })

  it('sets no title on a small BackLink', () => {
    render(
      <BackLink href="/" size="sm">
        {LONG}
      </BackLink>
    )
    const link = screen.getByRole('link')
    setWidths(screen.getByText(LONG), 400, 1)

    fireEvent.pointerEnter(link)

    expect(link.hasAttribute('title')).toBe(false)
  })

  it.each<[string, React.ReactElement]>([
    [
      'NavigationLink',
      <Navigation key="n">
        <NavigationLink href="/">
          <svg data-testid="icon" />
          {LONG}
        </NavigationLink>
      </Navigation>
    ],
    [
      'DocsListLink',
      <DocsList key="d">
        <DocsListItems>
          <DocsListItem>
            <DocsListLink href="/">
              <svg data-testid="icon" />
              {LONG}
            </DocsListLink>
          </DocsListItem>
        </DocsListItems>
      </DocsList>
    ]
  ])('%s centres an icon and truncates only the text', (_, ui) => {
    render(ui)
    const link = screen.getByRole('link')

    expect(link.className).toMatch(/\bitems-center\b/)
    expect(screen.getByTestId('icon').closest('[data-truncate]')).toBeNull()
    expect(link.querySelector('[data-truncate]')?.textContent).toBe(LONG)
  })

  it.each<[string, React.ReactElement, string]>([
    [
      'NavigationLink',
      <Navigation key="n">
        <NavigationLink href="/">
          <span>{LONG}</span>
        </NavigationLink>
      </Navigation>,
      'link'
    ],
    [
      'NavigationLink with a fragment',
      <Navigation key="n">
        <NavigationLink href="/">
          <>
            <span>{LONG}</span>
          </>
        </NavigationLink>
      </Navigation>,
      'link'
    ],
    [
      'NavigationLink asChild',
      <Navigation key="n">
        <NavigationLink asChild>
          <a href="/">
            <span>{LONG}</span>
          </a>
        </NavigationLink>
      </Navigation>,
      'link'
    ],
    [
      'DocsListLink',
      <DocsList key="d">
        <DocsListItems>
          <DocsListItem>
            <DocsListLink href="/">
              <span>{LONG}</span>
            </DocsListLink>
          </DocsListItem>
        </DocsListItems>
      </DocsList>,
      'link'
    ],
    [
      'DocsListLink asChild',
      <DocsList key="d">
        <DocsListItems>
          <DocsListItem>
            <DocsListLink asChild>
              <a href="/">
                <span>{LONG}</span>
              </a>
            </DocsListLink>
          </DocsListItem>
        </DocsListItems>
      </DocsList>,
      'link'
    ],
    [
      'BreadcrumbLink',
      <Breadcrumb key="b">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">
              <span>{LONG}</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
      'link'
    ],
    [
      'TabsTrigger',
      <Tabs key="t" defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">
            <span>{LONG}</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>,
      'tab'
    ]
  ])('%s truncates an element label with a title', (_, ui, role) => {
    render(ui)
    const item = screen.getByRole(role)
    const labels = item.querySelectorAll('[data-truncate]')
    setWidths(labels[0], 400)

    fireEvent.pointerEnter(item)

    expect(Array.from(labels, label => label.textContent)).toEqual([LONG])
    expect(item.getAttribute('title')).toBe(LONG)
  })

  it('keeps a Tabs count outside the truncating label', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a" count={3}>
            {LONG}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )

    const label = screen.getByRole('tab').querySelector('[data-truncate]')

    expect(label?.textContent).toBe(LONG)
  })
  it.each<[string, (label: React.ReactNode) => React.ReactElement, string]>([
    [
      'TabsTrigger',
      label => (
        <Tabs defaultValue="a">
          <TabsList aria-label="Sections">
            <TabsTrigger value="a">{label}</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
      'tab'
    ],
    [
      'NavigationLink',
      label => (
        <Navigation>
          <NavigationLink href="/">{label}</NavigationLink>
        </Navigation>
      ),
      'link'
    ],
    [
      'DocsListLink',
      label => (
        <DocsList>
          <DocsListItems>
            <DocsListItem>
              <DocsListLink href="/">{label}</DocsListLink>
            </DocsListItem>
          </DocsListItems>
        </DocsList>
      ),
      'link'
    ],
    [
      'DocsListGroupTrigger',
      label => (
        <DocsList>
          <DocsListGroup>
            <DocsListGroupTrigger>{label}</DocsListGroupTrigger>
          </DocsListGroup>
        </DocsList>
      ),
      'button'
    ],
    [
      'BreadcrumbLink',
      label => (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">{label}</BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ),
      'link'
    ]
  ])(
    '%s keeps a Badge after an element label outside the truncation',
    (_, renderItem, role) => {
      render(
        renderItem([
          <span key="label">{LONG}</span>,
          <Badge key="count">3</Badge>
        ])
      )
      const item = screen.getByRole(role)
      const labels = item.querySelectorAll('[data-truncate]')
      setWidths(labels[0], 400)

      fireEvent.pointerEnter(item)

      expect(Array.from(labels, label => label.textContent)).toEqual([LONG])
      expect(screen.getByText('3').closest('[data-truncate]')).toBeNull()
      expect(item.getAttribute('title')).toBe(LONG)
    }
  )
})

describe('Stat value', () => {
  it('truncates a long label and value on one line', () => {
    const value = 'Unlimited (enterprise plan, billed annually)'
    render(
      <Stats>
        <Stat label="Plan" value={value} />
      </Stats>
    )

    const dd = screen.getByText(value)
    const label = screen.getByText('Plan')

    for (const part of [dd, label]) {
      expect(part.className).toMatch(/\btruncate\b/)
      expect(part.className).toMatch(/\bmin-w-0\b/)
      expect(part.hasAttribute('data-truncate')).toBe(true)
    }
  })

  it('shares the row between label and value without a cap on either', () => {
    render(
      <Stats>
        <Stat label="Stat" value={20} />
      </Stats>
    )

    const row = screen.getByText('20').parentElement!

    expect(row.className).toMatch(/\binline-grid\b/)
    expect(row.className).toContain(
      'grid-cols-[minmax(0,max-content)_minmax(0,max-content)]'
    )
    expect(row.className).not.toMatch(/flex-wrap|calc\(/)
  })

  it('titles a truncated value with its full text on hover', () => {
    const value = 'Unlimited (enterprise plan, billed annually)'
    render(
      <Stats>
        <Stat label="Plan" value={value} />
      </Stats>
    )

    const dd = screen.getByText(value)
    setWidths(dd, 400)

    fireEvent.pointerEnter(dd)

    expect(dd.getAttribute('title')).toBe(value)
  })
})

describe('prose slots wrap long words', () => {
  it.each<[string, React.ReactElement]>([
    ['CardTitle', <CardTitle key="t">{LONG}</CardTitle>],
    ['CardDescription', <CardDescription key="d">{LONG}</CardDescription>],
    [
      'PageHeaderTitle',
      <PageHeader key="p">
        <PageHeaderTitle>{LONG}</PageHeaderTitle>
      </PageHeader>
    ]
  ])('%s breaks an unbroken string', (_, ui) => {
    render(<Card>{ui}</Card>)

    expect(screen.getByText(LONG).className).toMatch(
      /\bmin-w-0\b.*\bwrap-break-word\b|\bwrap-break-word\b.*\bmin-w-0\b/
    )
  })
})
