import type { PluginCreator } from 'postcss'

declare const scopePreflight: PluginCreator<void> & {
  scopeSelectorList: (selectorList: string) => string
  SOURCE_LAYER: string
}

export = scopePreflight
