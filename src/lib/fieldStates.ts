export type FieldState = 'primary' | 'error' | 'success'

const box: Record<FieldState, string[]> = {
  primary: [
    'border-2',
    'border-border',
    'dark:border-border-dark',
    'bg-background-alt',
    'dark:bg-background-alt-dark',
    'hover:border-border-hover',
    'dark:hover:border-border-hover-dark'
  ],
  error: [
    'border-2',
    'border-feedback-error',
    'dark:border-feedback-error-dark',
    'bg-red-50',
    'dark:bg-background-alt-dark',
    'hover:border-red-700'
  ],
  success: [
    'border-2',
    'border-feedback-success',
    'dark:border-feedback-success-dark',
    'bg-green-50',
    'dark:bg-background-alt-dark',
    'hover:border-green-700'
  ]
}

export const fieldWrapperStates: Record<FieldState, string[]> = {
  primary: [
    ...box.primary,
    'focus-within:shadow-brandGreen',
    'dark:focus-within:shadow-brandGreen10',
    'hover:focus-within:border-border-focus',
    'dark:hover:focus-within:border-border-focus-dark'
  ],
  error: [
    ...box.error,
    'focus-within:shadow-red',
    'dark:focus-within:shadow-red-400'
  ],
  success: [
    ...box.success,
    'focus-within:shadow-green',
    'dark:focus-within:shadow-green-400'
  ]
}

export const fieldControlStates: Record<FieldState, string[]> = {
  primary: [
    ...box.primary,
    'focus-visible:shadow-brandGreen',
    'dark:focus-visible:shadow-brandGreen10',
    'hover:focus-visible:border-border-focus',
    'dark:hover:focus-visible:border-border-focus-dark'
  ],
  error: [
    ...box.error,
    'focus-visible:shadow-red',
    'dark:focus-visible:shadow-red-400'
  ],
  success: [
    ...box.success,
    'focus-visible:shadow-green',
    'dark:focus-visible:shadow-green-400'
  ]
}

export const fieldWrapperDisabled = [
  '[&:has(:disabled)]:border-none',
  '[&:has(:disabled)]:cursor-not-allowed'
]

export const fieldControlDisabled = [
  'disabled:border-none',
  'disabled:cursor-not-allowed'
]

export const fieldTextStates: Record<FieldState, string[]> = {
  primary: ['text-foreground', 'dark:text-foreground-dark'],
  error: ['text-feedback-error', 'dark:text-feedback-error-dark'],
  success: ['text-green-700', 'dark:text-feedback-success-dark']
}

export const fieldTextDisabled = [
  'disabled:cursor-not-allowed',
  'disabled:text-foreground-muted',
  'dark:disabled:text-foreground-muted-dark'
]

export const fieldDisabled = [
  'border-none',
  'cursor-not-allowed',
  'text-foreground-muted',
  'dark:text-foreground-muted-dark'
]

export const fieldDisabledControl = [
  'bg-background-alt',
  'dark:bg-background-alt-dark',
  ...fieldDisabled,
  'focus-visible:shadow-brandGreen',
  'dark:focus-visible:shadow-brandGreen10'
]
