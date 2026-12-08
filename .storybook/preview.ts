import './global.css'
import { Preview } from '@storybook/react-vite'
import { checkA11yInBothModes } from './a11yModes'
import { checkPointerCursors } from './pointerCursor'
import { checkResetIndependence } from './resetIndependence'
import { withColorScheme } from './colorScheme'
import { DarkModeDocsContainer } from './DarkModeDocsContainer'
import { initialScheme, SCHEME_GLOBAL } from './scheme'

const preview: Preview = {
  decorators: [withColorScheme],
  afterEach: [
    checkA11yInBothModes,
    checkResetIndependence,
    checkPointerCursors
  ],
  globalTypes: {
    [SCHEME_GLOBAL]: {
      description: 'Colour scheme for the manager, docs and single preview',
      toolbar: {
        title: 'Theme',
        icon: 'sun',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' }
        ],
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
    [SCHEME_GLOBAL]: initialScheme(),
    theme: 'side-by-side'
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
