import { BsCircleFill } from 'react-icons/bs'
import { cn } from '../../lib/utils.ts'
import { cva } from 'class-variance-authority'

interface StepProps {
  selected: 'true' | 'false'
  interactive?: boolean
  className?: string
}

const stepVariant = cva(
  [
    'text-inherit',
    'fill-current',
    'text-accent-alt',
    'data-[selected=true]:text-steps-selected'
  ],
  {
    variants: {
      interactive: {
        true: ['hover:text-foreground-subtle', 'active:text-foreground-muted'],
        false: []
      }
    },
    defaultVariants: { interactive: true }
  }
)

const Step = ({ selected, interactive = true, className }: StepProps) => {
  return (
    <BsCircleFill
      size="8"
      aria-hidden="true"
      data-selected={selected}
      className={cn(stepVariant({ interactive }), className)}
    />
  )
}

export { Step, type StepProps }
