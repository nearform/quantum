import * as React from 'react'
import type { Decorator } from '@storybook/react-vite'
import { DirectionProvider, type Direction } from '../src/direction.ts'

export const DIR_GLOBAL = 'dir'

const dirOf = (globals: Record<string, unknown> | undefined): Direction =>
  globals?.[DIR_GLOBAL] === 'rtl' ? 'rtl' : 'ltr'

const DocumentDirection = ({
  dir,
  children
}: {
  dir: Direction
  children: React.ReactNode
}) => {
  React.useLayoutEffect(() => {
    const root = document.documentElement
    if (dir === 'rtl') root.dir = 'rtl'
    else root.removeAttribute('dir')
    return () => root.removeAttribute('dir')
  }, [dir])
  return <DirectionProvider dir={dir}>{children}</DirectionProvider>
}

export const withDirection: Decorator = (Story, { globals }) => (
  <DocumentDirection dir={dirOf(globals)}>
    <Story />
  </DocumentDirection>
)
