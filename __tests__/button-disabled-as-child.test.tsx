/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from '../src/components/Button'
import { HeroButton } from '../src/components/HeroButton'
import { IconButton } from '../src/components/IconButton'
import { Link } from '../src/components/Link'

const classList = (element: HTMLElement) => Array.from(element.classList)

const pointerBlocking = (element: HTMLElement) =>
  classList(element).filter(name =>
    /^(.*aria-disabled:)?(pointer-events-none|cursor-default)$/.test(name)
  )

const components = [
  ['Button', Button],
  ['HeroButton', HeroButton]
] as const

describe.each(components)('disabled asChild %s', (_name, Component) => {
  const renderDisabledLink = (onClick = jest.fn(), onLinkClick = jest.fn()) => {
    render(
      <>
        <button type="button">Before</button>
        <Component asChild disabled onClick={onClick}>
          <a href="/checkout" onClick={onLinkClick}>
            Pay
          </a>
        </Component>
        <button type="button">After</button>
      </>
    )
    return screen.getByRole('link', { name: 'Pay' })
  }

  it('marks the link aria-disabled and does not pass disabled to it', () => {
    const link = renderDisabledLink()

    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.hasAttribute('disabled')).toBe(false)
  })

  it('takes the link out of the tab order', async () => {
    const user = userEvent.setup()
    const link = renderDisabledLink()

    expect(link.getAttribute('tabindex')).toBe('-1')
    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'After' })
    )
  })

  it('does not navigate or call either click handler when clicked', () => {
    const onClick = jest.fn()
    const onLinkClick = jest.fn()
    const link = renderDisabledLink(onClick, onLinkClick)

    const click = createEvent.click(link)
    fireEvent(link, click)

    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(onLinkClick).not.toHaveBeenCalled()
  })

  it('drops the href so the link cannot be opened in a new tab', () => {
    const link = renderDisabledLink()

    expect(link.hasAttribute('href')).toBe(false)
  })

  it('blocks a middle-click', () => {
    const link = renderDisabledLink()

    const auxClick = createEvent(
      'auxclick',
      link,
      { button: 1, bubbles: true, cancelable: true },
      { EventType: 'MouseEvent' }
    )
    fireEvent(link, auxClick)

    expect(auxClick.defaultPrevented).toBe(true)
  })

  it('keeps the href of a router link component but still blocks it', () => {
    const RouterLink = React.forwardRef<
      HTMLAnchorElement,
      React.AnchorHTMLAttributes<HTMLAnchorElement>
    >(({ children, ...props }, ref) => (
      <a ref={ref} {...props}>
        {children}
      </a>
    ))
    RouterLink.displayName = 'RouterLink'
    const navigate = jest.fn()
    render(
      <Component asChild disabled>
        <RouterLink href="/checkout" onClick={navigate}>
          Pay
        </RouterLink>
      </Component>
    )
    const link = screen.getByRole('link', { name: 'Pay' })

    const click = createEvent.click(link)
    fireEvent(link, click)
    const auxClick = createEvent(
      'auxclick',
      link,
      { button: 1, bubbles: true, cancelable: true },
      { EventType: 'MouseEvent' }
    )
    fireEvent(link, auxClick)

    expect(link.getAttribute('href')).toBe('/checkout')
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(click.defaultPrevented).toBe(true)
    expect(auxClick.defaultPrevented).toBe(true)
    expect(navigate).not.toHaveBeenCalled()
  })

  it('takes pointer events off the inert link', () => {
    const link = renderDisabledLink()

    expect(classList(link)).toContain('pointer-events-none')
    expect(classList(link)).toContain('cursor-default')
    expect(classList(link)).not.toContain('cursor-pointer')
  })

  it('keeps pointer events on an aria-disabled button so a tooltip can open', () => {
    const onPointerEnter = jest.fn()
    render(
      <Component aria-disabled="true" onPointerEnter={onPointerEnter}>
        Delete
      </Component>
    )
    const button = screen.getByRole('button', { name: 'Delete' })

    fireEvent.pointerEnter(button)

    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(pointerBlocking(button)).toEqual([])
    expect(onPointerEnter).toHaveBeenCalledTimes(1)
  })

  it('leaves an enabled asChild link alone', () => {
    const onClick = jest.fn()
    render(
      <Component asChild onClick={onClick}>
        <a href="/checkout">Pay</a>
      </Component>
    )
    const link = screen.getByRole('link', { name: 'Pay' })

    const click = createEvent.click(link)
    fireEvent(link, click)

    expect(link.hasAttribute('aria-disabled')).toBe(false)
    expect(link.hasAttribute('tabindex')).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

it('keeps pointer events on an aria-disabled IconButton', () => {
  render(<IconButton icon={<svg />} label="Delete" aria-disabled="true" />)

  expect(pointerBlocking(screen.getByRole('button'))).toEqual([])
})

const buttonVariants = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'danger'
] as const

describe('state classes', () => {
  it.each(buttonVariants)(
    'Button %s pairs every disabled style with an aria-disabled one',
    variant => {
      render(<Button variant={variant}>Save</Button>)
      const classes = classList(screen.getByRole('button'))
      const disabled = classes.filter(
        name =>
          /(^|:)disabled:/.test(name) &&
          !/:(pointer-events-none|cursor-default)$/.test(name)
      )

      expect(disabled.length).toBeGreaterThan(0)
      for (const name of disabled) {
        expect(classes).toContain(
          name.replace(/(^|:)disabled:/, '$1aria-disabled:')
        )
      }
    }
  )

  it.each(buttonVariants)('Button %s has no plain focus: fill', variant => {
    render(<Button variant={variant}>Save</Button>)

    expect(
      classList(screen.getByRole('button')).filter(name =>
        /(^|:)focus:/.test(name)
      )
    ).toEqual([])
  })

  it.each(['primary', 'secondary'] as const)(
    'HeroButton %s has no plain focus: fill',
    variant => {
      render(<HeroButton variant={variant}>Start</HeroButton>)

      expect(
        classList(screen.getByRole('button')).filter(name =>
          /(^|:)focus:/.test(name)
        )
      ).toEqual([])
    }
  )

  it('Link has no plain focus: fill', () => {
    render(<Link href="/docs">Docs</Link>)

    expect(
      classList(screen.getByRole('link')).filter(name =>
        /(^|:)focus:/.test(name)
      )
    ).toEqual([])
  })
})
