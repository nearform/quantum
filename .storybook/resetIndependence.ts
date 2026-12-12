import type { ReactRenderer } from '@storybook/react-vite'
import type { AfterEach } from 'storybook/internal/types'
import preflight from '../src/preflight.css?inline'
import { isVitest } from './isVitest'
import { storyRoots } from './storyRoots'

const MODES = ['light', 'dark'] as const
const MAX_REPORTED = 12

const TEXT_PROPERTIES = [
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-transform'
]

const PAINT_PROPERTIES = [
  'color',
  'background-color',
  'opacity',
  'text-decoration-line'
]

const SIDES = ['top', 'right', 'bottom', 'left']

const FORM_CONTROLS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

type Fingerprint = { label: string; values: Record<string, string> }[]

const round = (value: number) => String(Math.round(value * 100) / 100)

const border = (style: CSSStyleDeclaration) =>
  SIDES.map(side => {
    const width = style.getPropertyValue(`border-${side}-width`)
    return width === '0px'
      ? 'none'
      : `${width} ${style.getPropertyValue(`border-${side}-style`)} ${style.getPropertyValue(`border-${side}-color`)}`
  }).join(' / ')

const visualSize = (style: CSSStyleDeclaration) => {
  const px = (property: string) =>
    parseFloat(style.getPropertyValue(property)) || 0
  const extra = (a: string, b: string) =>
    style.boxSizing === 'border-box'
      ? 0
      : px(`padding-${a}`) +
        px(`padding-${b}`) +
        px(`border-${a}-width`) +
        px(`border-${b}-width`)
  return `${round(px('width') + extra('left', 'right'))}x${round(px('height') + extra('top', 'bottom'))}`
}

const hasOwnText = (element: Element) =>
  FORM_CONTROLS.has(element.tagName) ||
  [...element.childNodes].some(
    node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
  )

const label = (element: Element) => {
  const parts: string[] = []
  for (
    let node: Element | null = element;
    node && parts.length < 3 && node !== document.body;
    node = node.parentElement
  ) {
    const classes = [...node.classList].slice(0, 2).join('.')
    parts.unshift(
      `${node.tagName.toLowerCase()}${classes ? `.${classes}` : ''}`
    )
  }
  const text = element.textContent?.trim().slice(0, 30)
  return text ? `${parts.join(' > ')} "${text}"` : parts.join(' > ')
}

const hidden = (element: Element) => {
  const style = getComputedStyle(element)
  if (style.display === 'none') return true
  const { width, height } = element.getBoundingClientRect()
  return width <= 1 && height <= 1 && style.overflow === 'hidden'
}

const rendered = (element: Element): Element[] =>
  hidden(element) ? [] : [element, ...[...element.children].flatMap(rendered)]

const measure = (element: Element, origin?: DOMRect) => {
  const style = getComputedStyle(element)
  const rect = element.getBoundingClientRect()
  const size = `${round(rect.width)}x${round(rect.height)}`
  const values: Record<string, string> = {
    box: origin
      ? `${round(rect.left - origin.left)},${round(rect.top - origin.top)} ${size}`
      : size,
    margin: SIDES.map(side => style.getPropertyValue(`margin-${side}`)).join(
      ' '
    ),
    border: border(style)
  }
  for (const property of PAINT_PROPERTIES) {
    values[property] = style.getPropertyValue(property)
  }
  if (hasOwnText(element)) {
    for (const property of TEXT_PROPERTIES) {
      values[property] = style.getPropertyValue(property)
    }
  }
  if (style.display === 'list-item') {
    values['list-style-type'] = style.listStyleType
  }
  for (const pseudo of ['::before', '::after']) {
    const pseudoStyle = getComputedStyle(element, pseudo)
    if (pseudoStyle.content !== 'none' && pseudoStyle.content !== 'normal') {
      values[pseudo] =
        `${visualSize(pseudoStyle)} ${border(pseudoStyle)} ${pseudoStyle.backgroundColor}`
    }
  }
  if (element.hasAttribute('placeholder')) {
    const placeholder = getComputedStyle(element, '::placeholder')
    values['::placeholder'] = `${placeholder.color} ${placeholder.opacity}`
  }
  return { label: label(element), values }
}

const settle = async () => {
  await document.fonts.ready
  await new Promise(resolve => requestAnimationFrame(resolve))
  await new Promise(resolve => setTimeout(resolve, 50))
  await document.fonts.ready
}

const fingerprint = async (canvas: HTMLElement): Promise<Fingerprint> => {
  await settle()
  const [, ...portals] = storyRoots(canvas)
  return [...canvas.children, ...portals].flatMap(root => {
    const origin = root.getBoundingClientRect()
    return rendered(root).map(element =>
      measure(element, element === root ? undefined : origin)
    )
  })
}

const differences = (without: Fingerprint, withPreflight: Fingerprint) => {
  if (without.length !== withPreflight.length) {
    return [
      `element count changed from ${without.length} to ${withPreflight.length}`
    ]
  }
  return without.flatMap(({ label, values }, index) => {
    const other = withPreflight[index].values
    return Object.keys({ ...values, ...other })
      .filter(key => values[key] !== other[key])
      .map(
        key =>
          `${label}\n    ${key}: ${values[key] ?? '(unset)'} → ${other[key] ?? '(unset)'}`
      )
  })
}

const same = (a: Fingerprint, b: Fingerprint) => differences(a, b).length === 0

export const checkResetIndependence: AfterEach<ReactRenderer> = async ({
  canvasElement,
  parameters
}) => {
  if (!isVitest || parameters.resetIndependence?.disable) return

  const still = document.createElement('style')
  still.textContent =
    '*, *::before, *::after { animation: none !important; transition: none !important; }'
  const reset = document.createElement('style')
  reset.textContent = preflight
  document.head.append(still)
  const previousTheme = document.body.dataset.theme

  try {
    for (const mode of MODES) {
      document.body.dataset.theme = mode

      let stable = false
      for (let attempt = 0; attempt < 2 && !stable; attempt++) {
        const without = await fingerprint(canvasElement)
        document.head.append(reset)
        const withPreflight = await fingerprint(canvasElement)
        reset.remove()
        const again = await fingerprint(canvasElement)

        stable = same(without, again)
        if (!stable) continue

        const found = differences(without, withPreflight)
        if (found.length > 0) {
          throw new Error(
            `Renders differently with Tailwind preflight in ${mode} mode, so something here still depends on a page reset (${found.length} differences):\n  ` +
              found.slice(0, MAX_REPORTED).join('\n  ')
          )
        }
      }
      if (!stable) {
        throw new Error(
          `Changed on its own while being measured in ${mode} mode, so reset independence could not be checked`
        )
      }
    }
  } finally {
    reset.remove()
    still.remove()
    if (previousTheme) document.body.dataset.theme = previousTheme
    else delete document.body.dataset.theme
  }
}
