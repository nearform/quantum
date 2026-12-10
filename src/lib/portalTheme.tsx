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

const anchorAttribute = 'data-quantum-theme-anchor'

const stamped = new WeakMap<HTMLElement, string>()

const sync = (node: HTMLElement | null, source: Element | null) => {
  if (!node || !source) return
  const current = node.getAttribute('data-theme')
  if (current !== null && current !== stamped.get(node)) {
    stamped.delete(node)
    return
  }
  const theme = source.closest('[data-theme]')
  const inherited = node.parentElement?.closest('[data-theme]')
  if (!theme || theme === inherited) {
    if (stamped.delete(node)) node.removeAttribute('data-theme')
    return
  }
  const name = theme.getAttribute('data-theme') ?? ''
  stamped.set(node, name)
  if (current !== name) node.setAttribute('data-theme', name)
}

export const usePortalTheme = <T extends HTMLElement>(
  forwardedRef?: PossibleRef<T>
) => {
  const content = React.useRef<T | null>(null)
  const extra = React.useRef<HTMLElement | null>(null)
  const [needsAnchor, setNeedsAnchor] = React.useState(false)

  const source = React.useRef<Element | null>(null)
  const observer = React.useRef<MutationObserver | null>(null)

  const syncAll = React.useCallback(() => {
    sync(content.current, source.current)
    sync(extra.current, source.current)
  }, [])

  const unwatch = React.useCallback(() => {
    observer.current?.disconnect()
    observer.current = null
    source.current = null
  }, [])

  const watch = React.useCallback(
    (node: Element) => {
      unwatch()
      source.current = node
      syncAll()
      if (typeof MutationObserver === 'undefined') return
      observer.current = new MutationObserver(syncAll)
      observer.current.observe(node.ownerDocument.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
        subtree: true
      })
    },
    [syncAll, unwatch]
  )

  const themeRef = React.useCallback((node: HTMLElement | null) => {
    extra.current = node
    sync(node, source.current)
  }, [])

  const host = React.useRef<Element | null>(null)

  const follow = React.useCallback(
    (node: T | null) => {
      content.current = node
      const anchored = host.current?.hasAttribute(anchorAttribute) ?? false
      if (!node) {
        unwatch()
        if (anchored) setNeedsAnchor(false)
        return
      }
      const trigger = controllerOf(node)
      if (trigger) watch(trigger)
      else if (host.current?.isConnected) {
        watch(host.current)
        if (anchored) setNeedsAnchor(true)
      } else setNeedsAnchor(true)
    },
    [watch, unwatch]
  )

  const contentRef = React.useCallback(
    (node: T | null) => {
      follow(node)
      if (!node) {
        setRef(forwardedRef, null)
        return
      }
      const cleanup: unknown = setRef(forwardedRef, node)
      return () => {
        follow(null)
        if (typeof cleanup === 'function') cleanup()
        else setRef(forwardedRef, null)
      }
    },
    [forwardedRef, follow]
  )

  const anchorRef = React.useCallback(
    (node: HTMLSpanElement | null) => {
      if (!node) return
      host.current = node.parentElement ?? node
      watch(host.current)
      if (node.parentElement) setNeedsAnchor(false)
    },
    [watch]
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
