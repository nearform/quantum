import * as React from 'react'

const block = (event: React.MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}

export const inertChild = (children: React.ReactNode): React.ReactNode => {
  if (!React.isValidElement<React.AnchorHTMLAttributes<HTMLElement>>(children))
    return children

  const anchor = children.type === 'a'

  return React.cloneElement(children, {
    'aria-disabled': true,
    tabIndex: -1,
    onClick: block,
    onAuxClick: block,
    ...(anchor && { href: undefined, role: 'link' })
  })
}
