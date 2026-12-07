/**
 * @jest-environment jsdom
 */
import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Navigation, NavigationLink } from '../src/components/Navigation'

const Example = ({ current }: { current: string }) => (
  <Navigation aria-label="Sections">
    {['Overview', 'Usage', 'Billing'].map(label => (
      <NavigationLink
        key={label}
        href={`#${label.toLowerCase()}`}
        active={label === current}
      >
        {label}
      </NavigationLink>
    ))}
  </Navigation>
)

describe('Navigation', () => {
  it('renders a named navigation landmark', () => {
    render(<Example current="Overview" />)
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeTruthy()
  })

  it('marks only the active link as the current page', () => {
    render(<Example current="Usage" />)
    const current = screen
      .getAllByRole('link')
      .filter(link => link.hasAttribute('aria-current'))

    expect(current.map(link => link.textContent)).toEqual(['Usage'])
    expect(current[0]?.getAttribute('aria-current')).toBe('page')
  })

  it('moves aria-current when the active link changes', () => {
    const { rerender } = render(<Example current="Overview" />)
    rerender(<Example current="Billing" />)

    expect(
      screen
        .getByRole('link', { name: 'Overview' })
        .hasAttribute('aria-current')
    ).toBe(false)
    expect(
      screen.getByRole('link', { name: 'Billing' }).getAttribute('aria-current')
    ).toBe('page')
  })

  it('lets an explicit aria-current win over active', () => {
    render(
      <NavigationLink href="#a" active aria-current="location">
        Here
      </NavigationLink>
    )
    expect(screen.getByRole('link').getAttribute('aria-current')).toBe(
      'location'
    )
  })

  it('puts every link in the tab order', async () => {
    const user = userEvent.setup()
    render(<Example current="Overview" />)

    const visited: string[] = []
    for (let i = 0; i < 3; i++) {
      await user.tab()
      visited.push(document.activeElement?.textContent ?? '')
    }
    expect(visited).toEqual(['Overview', 'Usage', 'Billing'])
  })

  it('renders the child element with asChild, keeping active styling', () => {
    render(
      <Navigation>
        <NavigationLink asChild active>
          <a href="/settings" data-router="true">
            Settings
          </a>
        </NavigationLink>
      </Navigation>
    )
    const link = screen.getByRole('link', { name: 'Settings' })

    expect(link.getAttribute('data-router')).toBe('true')
    expect(link.getAttribute('aria-current')).toBe('page')
    expect(link.className).toContain('aria-[current=page]:border-accent')
  })

  it('forwards refs to the nav and the link', () => {
    const navRef = React.createRef<HTMLElement>()
    const linkRef = React.createRef<HTMLAnchorElement>()
    render(
      <Navigation ref={navRef}>
        <NavigationLink ref={linkRef} href="#a">
          A
        </NavigationLink>
      </Navigation>
    )
    expect(navRef.current).toBe(screen.getByRole('navigation'))
    expect(linkRef.current).toBe(screen.getByRole('link'))
  })

  it('merges className on both parts', () => {
    render(
      <Navigation className="px-6">
        <NavigationLink className="ml-auto" href="#a">
          A
        </NavigationLink>
      </Navigation>
    )
    expect(screen.getByRole('navigation').className.split(' ')).toEqual(
      expect.arrayContaining(['px-6', 'border-b'])
    )
    expect(screen.getByRole('link').className.split(' ')).toEqual(
      expect.arrayContaining(['ml-auto', 'focus-visible:shadow-brandGreen'])
    )
  })
})
