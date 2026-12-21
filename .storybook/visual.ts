import type { ReactRenderer } from '@storybook/react-vite'
import type { AfterEach } from 'storybook/internal/types'

export type VisualParameters = {
  disable?: boolean
  open?: 'click' | 'hover'
}

export type VisualSnapshot = (context: {
  id: string
  canvasElement: HTMLElement
  parameters: { visual?: VisualParameters }
}) => Promise<void>

declare global {
  var quantumVisualSnapshot: VisualSnapshot | undefined
}

const isVisualRun = () => globalThis.quantumVisualSnapshot !== undefined

export const unlessVisualRun =
  (check: AfterEach<ReactRenderer>): AfterEach<ReactRenderer> =>
  context =>
    isVisualRun() ? undefined : check(context)

export const snapshotVisual: AfterEach<ReactRenderer> = context =>
  globalThis.quantumVisualSnapshot?.(context)
