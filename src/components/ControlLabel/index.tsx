import * as React from 'react'

import {
  toLogicalSide,
  type LogicalSide,
  type PhysicalSide
} from '../../lib/deprecated.ts'
import { cn } from '../../lib/utils.ts'
import { cva, type VariantProps } from 'class-variance-authority'

import { Label, type LabelProps } from '../Label/index.tsx'

const verticalAlignVariants = cva('', {
  variants: {
    verticalAlign: {
      top: 'items-start',
      middle: 'items-center',
      bottom: 'items-end'
    }
  },
  defaultVariants: {
    verticalAlign: 'top'
  }
})

type Props = Omit<LabelProps, 'children' | 'align'> &
  VariantProps<typeof verticalAlignVariants> &
  React.PropsWithChildren<{
    label: string
    /**
     * Which side of the control the label sits on. `'left'` and `'right'` are
     * deprecated aliases for `'start'` and `'end'`, removed in 3.0.
     */
    position?: LogicalSide | PhysicalSide
    verticalAlign?: 'top' | 'middle' | 'bottom'
    /** @deprecated Use `verticalAlign`. */
    varticalAlign?: 'top' | 'middle' | 'bottom'
  }>

const ControlLabel: React.FC<Props> = ({
  label,
  position: positionProp = 'end',
  verticalAlign,
  varticalAlign,
  children,
  htmlFor,
  ...labelProps
}) => {
  const position = toLogicalSide('ControlLabel', 'position', positionProp)
  const generatedId = React.useId()
  const onlyChild = React.isValidElement<{ id?: string }>(children)
    ? children
    : null
  const childId = onlyChild?.props.id
  const controlId = htmlFor ?? childId ?? (onlyChild ? generatedId : undefined)
  const control =
    onlyChild && !childId && controlId
      ? React.cloneElement(onlyChild, { id: controlId })
      : children

  const labelElement = (align: LogicalSide) => (
    <Label {...labelProps} htmlFor={controlId} align={align}>
      {label}
    </Label>
  )

  return (
    <div
      className={cn(
        verticalAlignVariants({
          verticalAlign: verticalAlign ?? varticalAlign
        }),
        'box-border flex space-x-2 font-sans'
      )}
    >
      {position === 'start' && labelElement('end')}
      {control}
      {position === 'end' && labelElement('start')}
    </div>
  )
}

export { ControlLabel }
