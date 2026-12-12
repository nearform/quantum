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
    className: 'text-feedback-info-strong'
  },
  success: {
    icon: BsCheckCircleFill,
    className: 'text-feedback-success'
  },
  warning: {
    icon: BsExclamationTriangleFill,
    className: 'text-feedback-warning-strong'
  },
  error: {
    icon: BsExclamationCircleFill,
    className: 'text-feedback-error'
  }
}
