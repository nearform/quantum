'use client'

import * as React from 'react'

type PossibleRef<T> = React.Ref<T> | undefined

const setRef = <T,>(ref: PossibleRef<T>, node: T | null) => {
  if (typeof ref === 'function') return ref(node)
  if (ref) (ref as { current: T | null }).current = node
}

const controllerOf = (node: HTMLElement) => {
  if (!node.id) return null
  const id = node.id.replace(/["\\]/g, '\\$&')
  return node.ownerDocument.querySelector(`[aria-controls~="${id}"]`)
}

const stamp = (node: HTMLElement | null, source: Element | null) => {
  if (!node || !source || node.hasAttribute('data-theme')) return
  const theme = source.closest('[data-theme]')
  if (!theme || theme === node.parentElement?.closest('[data-theme]')) return
  node.setAttribute('data-theme', theme.getAttribute('data-theme') ?? '')
}

export const usePortalTheme = <T extends HTMLElement>(
  forwardedRef?: PossibleRef<T>
) => {
  const content = React.useRef<T | null>(null)
  const extra = React.useRef<HTMLElement | null>(null)
  const [needsAnchor, setNeedsAnchor] = React.useState(false)

  const stampAll = React.useCallback((source: Element | null) => {
    stamp(content.current, source)
    stamp(extra.current, source)
  }, [])

  const themeRef = React.useCallback((node: HTMLElement | null) => {
    extra.current = node
  }, [])

  const contentRef = React.useCallback(
    (node: T | null) => {
      const detach = () => {
        content.current = null
        setNeedsAnchor(false)
      }
      if (!node) {
        detach()
        setRef(forwardedRef, null)
        return
      }
      content.current = node
      const trigger = controllerOf(node)
      if (trigger) stampAll(trigger)
      else setNeedsAnchor(true)
      const cleanup: unknown = setRef(forwardedRef, node)
      return () => {
        detach()
        if (typeof cleanup === 'function') cleanup()
        else setRef(forwardedRef, null)
      }
    },
    [forwardedRef, stampAll]
  )

  const anchorRef = React.useCallback(
    (node: HTMLSpanElement | null) => {
      if (node) stampAll(node)
    },
    [stampAll]
  )

  const anchor = needsAnchor ? (
    <span
      ref={anchorRef}
      hidden
      style={{ display: 'none' }}
      data-quantum-theme-anchor=""
    />
  ) : null

  return { anchor, themeRef, contentRef }
}
