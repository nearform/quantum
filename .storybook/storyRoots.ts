export const storyRoots = (canvas: HTMLElement): Element[] => [
  canvas,
  ...[...document.body.children].filter(
    node =>
      !['SCRIPT', 'STYLE', 'LINK'].includes(node.tagName) &&
      !node.id.startsWith('storybook-') &&
      ![...node.classList].some(name => name.startsWith('sb-')) &&
      !node.contains(canvas)
  )
]
