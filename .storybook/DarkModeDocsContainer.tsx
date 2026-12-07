import * as React from 'react'
import { DocsContainer, DocsContainerProps } from '@storybook/addon-docs/blocks'
import { useScheme } from './colorScheme'
import theme, { darkTheme } from './theme'

export const DarkModeDocsContainer = (
  props: React.PropsWithChildren<DocsContainerProps>
) => {
  const isDark = useScheme() === 'dark'

  return (
    <DocsContainer {...props} theme={isDark ? darkTheme : theme}>
      {props.children}
    </DocsContainer>
  )
}
