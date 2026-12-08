import type { IconType } from 'react-icons'
import {
  BsCheckCircleFill,
  BsExclamationCircleFill,
  BsExclamationTriangleFill,
  BsInfoCircleFill
} from 'react-icons/bs'

export type Severity = 'info' | 'success' | 'warning' | 'error'

export const severityIcons: Record<
  Severity,
  { icon: IconType; className: string }
> = {
  info: {
    icon: BsInfoCircleFill,
    className: 'text-blue-600 dark:text-blue-400'
  },
  success: {
    icon: BsCheckCircleFill,
    className: 'text-feedback-success dark:text-feedback-success-dark'
  },
  warning: {
    icon: BsExclamationTriangleFill,
    className: 'text-feedback-warning dark:text-feedback-warning-dark'
  },
  error: {
    icon: BsExclamationCircleFill,
    className: 'text-feedback-error dark:text-feedback-error-dark'
  }
}
