import * as React from 'react'

export const longUrl =
  'https://docs.example.com/projects/quantum/releases/2026-12-08/long-content-handling'

export const longWord = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'

export const longTitle = `Read the migration notes at ${longUrl}`

export const LongContentFrame = ({
  children,
  className = 'flex flex-col items-start gap-4'
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div
    data-testid="long-content"
    className={`w-[343px] max-w-full ${className}`}
  >
    {children}
  </div>
)

const clippedByAncestor = (element: Element, frame: Element) => {
  for (
    let parent = element.parentElement;
    parent && parent !== frame;
    parent = parent.parentElement
  ) {
    if (getComputedStyle(parent).overflowX !== 'visible') return true
  }
  return false
}

const spillsOut = (element: Element) =>
  element.clientWidth > 0 &&
  getComputedStyle(element).overflowX === 'visible' &&
  element.scrollWidth > element.clientWidth + 1

export const overflowingElements = (canvasElement: HTMLElement) => {
  const frame = canvasElement.querySelector('[data-testid="long-content"]')
  if (!frame) throw new Error('LongContentFrame not rendered')
  const edge = frame.getBoundingClientRect().right + 0.5
  return Array.from(frame.querySelectorAll('*'))
    .filter(
      element =>
        !clippedByAncestor(element, frame) &&
        (element.getBoundingClientRect().right > edge || spillsOut(element))
    )
    .map(
      element =>
        `${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''}`
    )
}
