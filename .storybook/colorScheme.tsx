import * as React from 'react'
import type { Decorator } from '@storybook/react-vite'
import { addons } from 'storybook/preview-api'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { isVitest } from './isVitest'
import { pairOf, schemeOf, titleOf, type Scheme } from './scheme'

let toggleMode: Scheme = 'light'
let bodyOverride: Scheme | null = null
const listeners = new Set<() => void>()

const applyBodyTheme = () => {
  document.body.dataset.theme = bodyOverride ?? toggleMode
}

const onGlobals = ({ globals }: { globals?: Record<string, unknown> }) => {
  toggleMode = schemeOf(globals)
  applyBodyTheme()
  listeners.forEach(listener => listener())
}

addons.getChannel().on(SET_GLOBALS, onGlobals)
addons.getChannel().on(GLOBALS_UPDATED, onGlobals)

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useScheme = () =>
  React.useSyncExternalStore(subscribe, () => toggleMode)

const setBodyOverride = (scheme: Scheme | null) => {
  bodyOverride = scheme
  applyBodyTheme()
}

let lastPane: Scheme | null = null

const trackPane = (event: Event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const pane = target.closest<HTMLElement>('[data-color-pane]')
  if (pane) lastPane = pane.dataset.colorPane as Scheme
  else if (target.closest('#storybook-root, #storybook-docs')) lastPane = null
}

for (const type of ['pointerdown', 'pointerover', 'focusin', 'keydown']) {
  document.addEventListener(type, trackPane, true)
}

const isPortal = (node: Node): node is HTMLElement =>
  node instanceof HTMLElement &&
  !['SCRIPT', 'STYLE', 'LINK'].includes(node.tagName) &&
  !node.id.startsWith('storybook-') &&
  ![...node.classList].some(name => name.startsWith('sb-'))

const panePortals = new Map<Node, MutationObserver>()

const keepPaneTheme = (node: HTMLElement, scheme: Scheme) => {
  node.dataset.theme = scheme
  const observer = new MutationObserver(() => {
    if (node.dataset.theme !== scheme) node.dataset.theme = scheme
  })
  observer.observe(node, { attributes: true, attributeFilter: ['data-theme'] })
  panePortals.set(node, observer)
}

const release = (node: Node) => {
  panePortals.get(node)?.disconnect()
  panePortals.delete(node)
}

const livePane = () => {
  if (
    lastPane &&
    !document.querySelector(`[data-color-pane="${CSS.escape(lastPane)}"]`)
  ) {
    lastPane = null
  }
  return lastPane
}

new MutationObserver(records => {
  for (const record of records) {
    record.removedNodes.forEach(release)
    const pane = livePane()
    if (!pane || pane === document.body.dataset.theme) continue
    record.addedNodes.forEach(node => {
      if (isPortal(node)) keepPaneTheme(node, pane)
    })
  }
}).observe(document.body, { childList: true })

type Layout = 'centered' | 'padded' | 'fullscreen'

const paneLayout: Record<Layout, string> = {
  centered: 'flex items-center justify-center-safe px-8 pt-12 pb-10',
  padded: 'px-8 pt-12 pb-10',
  fullscreen: 'pt-10'
}

const labelPosition: Record<Layout, string> = {
  centered: 'top-4 left-8',
  padded: 'top-4 left-8',
  fullscreen: 'top-3 left-4'
}

const Pane = ({
  scheme,
  layout,
  children
}: {
  scheme: Scheme
  layout: Layout
  children: React.ReactNode
}) => (
  <section
    data-color-pane={scheme}
    data-theme={scheme}
    aria-label={`${titleOf(scheme)} theme`}
    className={`relative box-border min-w-0 overflow-x-auto bg-background text-foreground ${paneLayout[layout]}`}
  >
    <p
      aria-hidden
      className={`absolute m-0 ${labelPosition[layout]} font-sans text-xs text-foreground-muted`}
    >
      {titleOf(scheme)}
    </p>
    {children}
  </section>
)

const ID_SUFFIX = '--dark'

const ID_REFERENCES = [
  'for',
  'aria-labelledby',
  'aria-describedby',
  'aria-controls',
  'aria-owns',
  'aria-activedescendant',
  'aria-errormessage',
  'aria-details',
  'list',
  'form',
  'headers'
]

const dedupeIds = (light: Element, dark: Element) => {
  const lightIds = new Set(
    [...light.querySelectorAll('[id]')].map(element => element.id)
  )
  for (const element of dark.querySelectorAll('[id]')) {
    if (lightIds.has(element.id)) element.id += ID_SUFFIX
  }
  const darkIds = new Set(
    [...dark.querySelectorAll('[id]')].map(element => element.id)
  )
  for (const name of ID_REFERENCES) {
    for (const element of dark.querySelectorAll(`[${name}]`)) {
      const value = element.getAttribute(name) ?? ''
      const next = value
        .split(/\s+/)
        .map(id =>
          lightIds.has(id) && darkIds.has(id + ID_SUFFIX) ? id + ID_SUFFIX : id
        )
        .join(' ')
      if (next !== value) element.setAttribute(name, next)
    }
  }
}

const overflowWidth = (grid: HTMLElement) => {
  let widest = 0
  for (const pane of grid.children) {
    if (pane.scrollWidth > pane.clientWidth + 1) {
      widest = Math.max(widest, pane.scrollWidth)
    }
  }
  return widest
}

const SideBySide = ({
  scheme,
  layout,
  storyId,
  args,
  children
}: {
  scheme: Scheme
  layout: Layout
  storyId: string
  args: unknown
  children: React.ReactNode
}) => {
  const grid = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  const [needed, setNeeded] = React.useState(0)

  const stacked = needed > 0 && width < needed * 2

  const pair = pairOf(scheme)

  React.useLayoutEffect(() => {
    setNeeded(0)
  }, [storyId, args, scheme])

  React.useLayoutEffect(() => {
    const el = grid.current
    if (!el) return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    setWidth(el.clientWidth)
    return () => observer.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    const [light, dark] = grid.current?.children ?? []
    if (!light || !dark) return
    const dedupe = () => dedupeIds(light, dark)
    dedupe()
    const observer = new MutationObserver(dedupe)
    observer.observe(dark, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['id', ...ID_REFERENCES]
    })
    return () => observer.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    const el = grid.current
    if (!el || stacked) return
    const measure = () => {
      const widest = overflowWidth(el)
      if (widest > 0) setNeeded(widest)
    }
    measure()
    const observer = new MutationObserver(measure)
    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true
    })
    return () => observer.disconnect()
  })

  return (
    <div
      ref={grid}
      data-color-grid
      className={`box-border grid min-h-full w-full gap-px bg-border ${
        stacked
          ? 'grid-cols-1'
          : 'grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]'
      }`}
    >
      <Pane scheme={pair.light} layout={layout}>
        {children}
      </Pane>
      <Pane scheme={pair.dark} layout={layout}>
        {children}
      </Pane>
    </div>
  )
}

export const withColorScheme: Decorator = (Story, context) => {
  const scheme = schemeOf(context.globals)
  toggleMode = scheme

  const sideBySide = context.globals.theme !== 'single' && !isVitest

  React.useLayoutEffect(() => {
    setBodyOverride(sideBySide ? pairOf(scheme).light : null)
    return () => setBodyOverride(null)
  }, [sideBySide, scheme])

  if (!sideBySide) return <Story />

  const layout = (context.parameters.layout ?? 'padded') as Layout

  return (
    <SideBySide
      scheme={scheme}
      layout={layout}
      storyId={context.id}
      args={context.args}
    >
      <Story />
    </SideBySide>
  )
}
