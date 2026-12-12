import { afterEach, beforeEach, expect, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { storyRoots } from './storyRoots'
import type { VisualParameters, VisualSnapshot } from './visual'

declare module 'vitest/browser' {
  interface BrowserCommands {
    visualReferenceWanted: (name: string) => Promise<boolean>
  }
}

const FIXED_DATE = new Date('2024-06-12T12:00:00Z')

const MODES = ['light', 'dark'] as const

const MAX_DIFF_PIXELS = 4

const OVERLAY_MARGIN = 8

const OPEN_TIMEOUT_MS = 5000

const VISUAL_MISMATCH = 'Visual mismatch'

const VITEST_MISMATCH = 'Screenshot does not match the stored reference'

const OPEN_TRIGGERS: Record<NonNullable<VisualParameters['open']>, string> = {
  click: '[aria-expanded="false"]',
  hover: '[data-state="closed"]'
}

const STILL =
  '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(FIXED_DATE)
})

afterEach(() => {
  vi.useRealTimers()
})

const isVisible = (rect: DOMRect) => rect.width > 0 && rect.height > 0

const union = (rects: DOMRect[]) => {
  const left = Math.min(...rects.map(r => r.left))
  const top = Math.min(...rects.map(r => r.top))
  const right = Math.max(...rects.map(r => r.right))
  const bottom = Math.max(...rects.map(r => r.bottom))
  return new DOMRect(left, top, right - left, bottom - top)
}

const boundsOf = (element: Element): DOMRect | undefined => {
  const own = element.getBoundingClientRect()
  if (isVisible(own)) return own
  const children = [...element.children]
    .map(boundsOf)
    .filter((rect): rect is DOMRect => !!rect)
  return children.length > 0 ? union(children) : undefined
}

const INLINE_OVERLAYS = '[data-radix-popper-content-wrapper]'

const overlayBounds = (canvas: HTMLElement) =>
  [...storyRoots(canvas).slice(1), ...canvas.querySelectorAll(INLINE_OVERLAYS)]
    .map(boundsOf)
    .filter((rect): rect is DOMRect => !!rect)

const nextFrame = () =>
  new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))

const settle = async () => {
  await document.fonts.ready
  await nextFrame()
  await nextFrame()
}

const openOverlay = async (
  canvas: HTMLElement,
  action: NonNullable<VisualParameters['open']>
) => {
  if (overlayBounds(canvas).length > 0) return
  const trigger = canvas.querySelector(OPEN_TRIGGERS[action])
  if (!trigger) {
    throw new Error(
      `parameters.visual.open is '${action}' but the story has no ${OPEN_TRIGGERS[action]} trigger.`
    )
  }
  await (action === 'click'
    ? userEvent.click(trigger)
    : userEvent.hover(trigger))
  const deadline = performance.now() + OPEN_TIMEOUT_MS
  while (overlayBounds(canvas).length === 0) {
    if (performance.now() > deadline) {
      throw new Error(`The overlay never opened after a ${action}.`)
    }
    await nextFrame()
  }
}

const addFrame = (canvas: HTMLElement) => {
  const grow = (r: DOMRect) =>
    new DOMRect(
      r.x - OVERLAY_MARGIN,
      r.y - OVERLAY_MARGIN,
      r.width + OVERLAY_MARGIN * 2,
      r.height + OVERLAY_MARGIN * 2
    )
  const root = boundsOf(canvas)
  const rects = [...(root ? [root] : []), ...overlayBounds(canvas).map(grow)]
  if (rects.length === 0) {
    throw new Error(
      'Story rendered nothing visible to screenshot; set parameters.visual.disable if that is expected.'
    )
  }
  const doc = document.documentElement
  const area = union(rects)
  const left = Math.floor(Math.max(0, area.left + scrollX))
  const top = Math.floor(Math.max(0, area.top + scrollY))
  const right = Math.ceil(Math.min(doc.scrollWidth, area.right + scrollX))
  const bottom = Math.ceil(Math.min(doc.scrollHeight, area.bottom + scrollY))

  const frame = document.createElement('div')
  frame.dataset.visualFrame = ''
  Object.assign(frame.style, {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    width: `${right - left}px`,
    height: `${bottom - top}px`,
    pointerEvents: 'none'
  })
  document.body.append(frame)
  return frame
}

const snapshot: VisualSnapshot = async ({ id, canvasElement, parameters }) => {
  const visual = parameters.visual ?? {}
  if (visual.disable) return

  const still = document.createElement('style')
  still.textContent = STILL
  document.head.append(still)
  const previousTheme = document.body.dataset.theme
  const mismatches: string[] = []

  try {
    if (visual.open) await openOverlay(canvasElement, visual.open)

    for (const mode of MODES) {
      const name = `${id.replace(/[^a-z0-9]+/gi, '-')}-${mode}`
      if (!(await commands.visualReferenceWanted(name))) {
        console.log(`${name}: not in the base branch, nothing to compare`)
        continue
      }

      document.body.dataset.theme = mode
      await settle()
      const frame = addFrame(canvasElement)
      try {
        await expect
          .element(page.elementLocator(frame))
          .toMatchScreenshot(name, {
            comparatorName: 'pixelmatch',
            comparatorOptions: {
              threshold: 0.01,
              allowedMismatchedPixels: MAX_DIFF_PIXELS
            }
          })
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !error.message.includes(VITEST_MISMATCH)
        ) {
          throw error
        }
        mismatches.push(`${VISUAL_MISMATCH} in ${mode} mode: ${error.message}`)
      } finally {
        frame.remove()
      }
    }
  } finally {
    if (previousTheme) document.body.dataset.theme = previousTheme
    else delete document.body.dataset.theme
    still.remove()
  }

  if (mismatches.length > 0) throw new Error(mismatches.join('\n'))
}

globalThis.quantumVisualSnapshot = snapshot
