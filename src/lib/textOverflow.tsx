import * as React from 'react'

import { Badge } from '../components/Badge/index.tsx'

export const wrapText = ['min-w-0', 'wrap-break-word']

export const truncateText = ['min-w-0', 'truncate']

const truncateSelector = '[data-truncate]'

const isTruncated = (element: Element) =>
  element.scrollWidth > element.clientWidth

export const syncTruncatedTitle = (element: HTMLElement) => {
  const current = element.getAttribute('title')
  const auto = element.dataset.autoTitle
  if (current !== null && current !== auto) return

  const targets = element.matches(truncateSelector)
    ? [element]
    : Array.from(element.querySelectorAll(truncateSelector))
  const text = targets
    .map(target => target.textContent ?? '')
    .join('')
    .trim()

  if (text && targets.some(isTruncated)) {
    element.setAttribute('title', text)
    element.dataset.autoTitle = text
  } else if (auto !== undefined) {
    element.removeAttribute('title')
    delete element.dataset.autoTitle
  }
}

export const withTruncatedTitle =
  <E extends HTMLElement>(handler?: React.PointerEventHandler<E>) =>
  (event: React.PointerEvent<E>) => {
    handler?.(event)
    syncTruncatedTitle(event.currentTarget)
  }

export const TruncateText = ({ children }: { children: React.ReactNode }) => (
  <span data-truncate="" className="min-w-0 truncate">
    {children}
  </span>
)

const isText = (child: React.ReactNode): child is string | number =>
  typeof child === 'string' || typeof child === 'number'

export const isTextOnly = (children: React.ReactNode) =>
  React.Children.toArray(children).every(isText)

const isNotLabel = (child: React.ReactNode) => {
  if (!React.isValidElement<{ 'aria-hidden'?: unknown }>(child)) return false
  const hidden = child.props['aria-hidden']
  return (
    child.type === 'svg' ||
    child.type === Badge ||
    hidden === true ||
    hidden === 'true'
  )
}

const flattenFragments = (
  children: React.ReactNode,
  prefix = ''
): React.ReactNode[] =>
  React.Children.toArray(children).flatMap(child => {
    if (!React.isValidElement(child)) return [child]
    const key = `${prefix}${child.key ?? ''}`
    if (child.type === React.Fragment) {
      const inner = (child.props as { children?: React.ReactNode }).children
      return flattenFragments(inner, key)
    }
    return [prefix ? React.cloneElement(child, { key }) : child]
  })

export const truncateTextChildren = (children: React.ReactNode) => {
  const items = flattenFragments(children).filter(child => child !== '')
  if (items.length > 0 && !items.some(isText)) {
    const start = items.findIndex(child => !isNotLabel(child))
    if (start === -1) {
      return [<TruncateText key="label">{items}</TruncateText>]
    }
    let end = items.length
    while (isNotLabel(items[end - 1])) end--
    return [
      ...items.slice(0, start),
      <TruncateText key="label">{items.slice(start, end)}</TruncateText>,
      ...items.slice(end)
    ]
  }
  const result: React.ReactNode[] = []
  let run: (string | number)[] = []
  const flush = () => {
    if (run.length === 0) return
    result.push(
      <TruncateText key={`text-${result.length}`}>{run.join('')}</TruncateText>
    )
    run = []
  }
  for (const child of items) {
    if (isText(child)) {
      run.push(child)
    } else {
      flush()
      result.push(child)
    }
  }
  flush()
  return result
}

export const truncateSlotChildren = (
  children: React.ReactNode,
  asChild: boolean
) => {
  if (!asChild) return truncateTextChildren(children)
  if (!React.isValidElement<{ children?: unknown }>(children)) return children
  const inner = children.props.children
  if (typeof inner === 'function') return children
  return React.cloneElement(children, {
    children: truncateTextChildren(inner as React.ReactNode)
  })
}
