import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Meter } from '../src/components/Meter'

const markerOffset = (element: React.ReactElement, label: string) => {
  const html = renderToStaticMarkup(element)
  const tag = html.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))
  return tag?.[0].match(/style="inset-inline-start:([^;"]+)/)?.[1]
}

describe('Meter marker', () => {
  it('renders a marker at the given fraction', () => {
    const offset = markerOffset(
      <Meter
        max={100}
        segments={[{ value: 50, label: 'used' }]}
        marker={{ at: 0.4, label: 'Today' }}
      />,
      'Today'
    )
    expect(offset).toBe('40%')
  })

  it('rescales marker position when segments overflow', () => {
    const offset = markerOffset(
      <Meter
        max={1250}
        segments={[
          { value: 1100, label: 'a' },
          { value: 100, label: 'b' },
          { value: 300, label: 'c' }
        ]}
        marker={{ at: 0.4, label: 'Today' }}
      />,
      'Today'
    )
    const pct = parseFloat(offset ?? '')
    expect(pct).toBeCloseTo(((0.4 * 1250) / 1500) * 100, 1)
  })

  it('clamps marker at to 0-1 range', () => {
    const offset = markerOffset(
      <Meter
        max={100}
        segments={[{ value: 50, label: 'used' }]}
        marker={{ at: 1.5, label: 'End' }}
      />,
      'End'
    )
    expect(offset).toBe('100%')
  })
})
