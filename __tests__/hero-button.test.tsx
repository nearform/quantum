/**
 * @jest-environment jsdom
 */
import { describe, expect, it, jest } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { HeroButton } from '../src/components/HeroButton'

describe('HeroButton', () => {
  it('renders a type="button" so it never submits a surrounding form', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <HeroButton>Get started</HeroButton>
      </form>
    )
    const button = screen.getByRole('button', { name: 'Get started' })

    expect(button.getAttribute('type')).toBe('button')
    await user.click(button)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits when given type="submit"', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <HeroButton type="submit">Send</HeroButton>
      </form>
    )

    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('calls onClick from a click, Enter and Space', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(<HeroButton onClick={onClick}>Get started</HeroButton>)

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button'))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('does not call onClick or take focus when disabled', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(
      <HeroButton disabled onClick={onClick}>
        Get started
      </HeroButton>
    )
    const button = screen.getByRole('button')

    await user.click(button)
    await user.tab()
    expect(onClick).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(button)
  })

  it('renders side children around the label', () => {
    render(
      <HeroButton
        leftSideChild={<span>L</span>}
        rightSideChild={<span>R</span>}
      >
        Label
      </HeroButton>
    )
    expect(screen.getByRole('button').textContent).toBe('LLabelR')
  })

  it('renders the child element with asChild and keeps side children inside it', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <HeroButton asChild rightSideChild={<span>→</span>} onClick={onClick}>
        <a href="/start">Get started</a>
      </HeroButton>
    )
    const link = screen.getByRole('link')

    expect(screen.queryByRole('button')).toBeNull()
    expect(link.getAttribute('href')).toBe('/start')
    expect(link.hasAttribute('type')).toBe(false)
    expect(link.textContent).toBe('Get started→')
    expect(link.className).toContain('rounded-full')
    await user.click(link)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('forwards its ref to the button', () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<HeroButton ref={ref}>Get started</HeroButton>)
    expect(ref.current).toBe(screen.getByRole('button'))
  })

  it.each([
    ['primary', 'bg-button-primary'],
    ['secondary', 'border-2']
  ] as const)('applies the %s variant', (variant, expected) => {
    render(<HeroButton variant={variant}>Go</HeroButton>)
    expect(screen.getByRole('button').className.split(' ')).toContain(expected)
  })

  it.each([
    ['xl', 'text-xl'],
    ['lg', 'text-lg'],
    ['md', 'text-base']
  ] as const)('applies the %s size', (size, expected) => {
    render(<HeroButton size={size}>Go</HeroButton>)
    expect(screen.getByRole('button').className.split(' ')).toContain(expected)
  })

  it('has the brand focus ring', () => {
    render(<HeroButton>Go</HeroButton>)
    expect(screen.getByRole('button').className.split(' ')).toContain(
      'focus-visible:shadow-brandGreen'
    )
  })
})
