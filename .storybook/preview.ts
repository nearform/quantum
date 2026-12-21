import './global.css'
import { Preview } from '@storybook/react-vite'
import { checkA11yInEveryTheme } from './a11yModes'
import { checkPointerCursors } from './pointerCursor'
import { checkResetIndependence } from './resetIndependence'
import { withColorScheme } from './colorScheme'
import { DIR_GLOBAL, withDirection } from './direction'
import { DarkModeDocsContainer } from './DarkModeDocsContainer'
import { initialScheme, SCHEME_GLOBAL, THEMES } from './scheme'
import { snapshotVisual, unlessVisualRun } from './visual'

const preview: Preview = {
  decorators: [withColorScheme, withDirection],
  afterEach: [
    unlessVisualRun(checkA11yInEveryTheme),
    unlessVisualRun(checkResetIndependence),
    unlessVisualRun(checkPointerCursors),
    snapshotVisual
  ],
  globalTypes: {
    [SCHEME_GLOBAL]: {
      description: 'Colour scheme for the manager, docs and single preview',
      toolbar: {
        title: 'Theme',
        icon: 'sun',
        items: THEMES.map(({ name, title, mode }) => ({
          value: name,
          title,
          icon: mode === 'dark' ? 'moon' : 'sun'
        })),
        dynamicTitle: true
      }
    },
    theme: {
      description: 'Preview colour scheme',
      toolbar: {
        title: 'Preview',
        icon: 'contrast',
        items: [
          {
            value: 'side-by-side',
            title: "The theme's light and dark variants side by side",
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
    },
    [DIR_GLOBAL]: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    [SCHEME_GLOBAL]: initialScheme(),
    theme: 'side-by-side',
    [DIR_GLOBAL]: 'ltr'
  },
  parameters: {
    backgrounds: { disable: true },
    docs: {
      container: DarkModeDocsContainer,
      toc: true
    }
  }
}

export default preview
