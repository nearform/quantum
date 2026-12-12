import { create } from 'storybook/theming/create'
import { themes } from 'storybook/theming'
import colors from '../src/colors'
import quantumTheme from '../src/theme'

const fontBase = quantumTheme.fontFamily.sans.join(', ')

export const darkTheme = {
  ...themes.dark,
  brandTitle: 'Quantum',
  brandImage: './quantum-logo-dark.png',
  fontBase
}

export default create({
  base: 'light',
  brandTitle: 'Quantum',
  brandImage: './quantum-logo-light.png',

  fontBase,

  appBg: colors.white.DEFAULT,

  colorPrimary: '#000E38',
  colorSecondary: '#0C3D60',

  // UI
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#D1D5DB',
  appBorderRadius: 4,

  // Text colors
  textColor: '#111928',
  textInverseColor: '#111928',

  // Toolbar default and active colors
  barTextColor: '#fff',
  barHoverColor: '#7EDCE2',
  barSelectedColor: '#7EDCE2',
  barBg: '#000E38',

  // Form colors
  inputBg: '#ffffff',
  inputBorder: '#97A1B8',
  inputTextColor: '#111928',
  inputBorderRadius: 2
})
