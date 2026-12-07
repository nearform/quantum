import './global.css'
import { Preview } from '@storybook/react-vite'
import { a11yParameters, checkDarkMode } from './a11y'
import { withColorScheme } from './colorScheme'
import { DarkModeDocsContainer } from '@storybook-community/storybook-dark-mode/docs'
import theme, { darkTheme } from './theme'

const preview: Preview = {
  decorators: [withColorScheme],
  afterEach: checkDarkMode,
  globalTypes: {
    theme: {
      description: 'Preview colour scheme',
      toolbar: {
        title: 'Preview',
        icon: 'contrast',
        items: [
          {
            value: 'side-by-side',
            title: 'Light and dark side by side',
            icon: 'sidebyside'
          },
          {
            value: 'single',
            title: 'Single, following the toolbar theme',
            icon: 'mirror'
          }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    theme: 'side-by-side'
  },
  parameters: {
    a11y: a11yParameters,
    backgrounds: { disable: true },
    darkMode: {
      current: 'light',
      light: theme,
      dark: darkTheme
    },
    docs: {
      container: DarkModeDocsContainer,
      toc: true
    }
  }
}

export default preview
