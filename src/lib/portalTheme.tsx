'use client'

import * as React from 'react'

type PossibleRef<T> = React.Ref<T> | undefined

const setRef = <T,>(ref: PossibleRef<T>, node: T | null) => {
  if (typeof ref === 'function') return ref(node)
  if (ref) (ref as { current: T | null }).current = node
}

export const usePortalTheme = <T extends HTMLElement>(
  forwardedRef?: PossibleRef<T>
) => {
  const anchorRef = React.useRef<HTMLSpanElement>(null)

  const themeRef = React.useCallback((node: HTMLElement | null) => {
    if (!node || node.hasAttribute('data-theme')) return
    const source = anchorRef.current?.closest('[data-theme]')
    if (!source || source === node.parentElement?.closest('[data-theme]')) {
      return
    }
    node.setAttribute('data-theme', source.getAttribute('data-theme') ?? '')
  }, [])

  const contentRef = React.useCallback(
    (node: T | null) => {
      themeRef(node)
      const cleanup = setRef(forwardedRef, node)
      if (typeof cleanup === 'function') return cleanup
    },
    [themeRef, forwardedRef]
  )

  const anchor = <span ref={anchorRef} hidden data-quantum-theme-anchor="" />

  return { anchor, themeRef, contentRef }
}
