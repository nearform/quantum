export type FieldState = 'primary' | 'error' | 'success'

const box: Record<FieldState, string[]> = {
  primary: [
    'border-2',
    'border-border',
    'bg-background-alt',
    'hover:border-border-hover'
  ],
  error: [
    'border-2',
    'border-feedback-error',
    'bg-feedback-error-subtle',
    'dark:bg-background-alt',
    'hover:border-feedback-error-strong'
  ],
  success: [
    'border-2',
    'border-feedback-success',
    'bg-feedback-success-subtle',
    'dark:bg-background-alt',
    'hover:border-feedback-success-strong'
  ]
}

export const fieldWrapperStates: Record<FieldState, string[]> = {
  primary: [
    ...box.primary,
    'focus-within:focus-ring',
    'hover:focus-within:border-border-focus'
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
    'focus-visible:focus-ring',
    'hover:focus-visible:border-border-focus'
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
  primary: ['text-foreground'],
  error: ['text-feedback-error'],
  success: ['text-feedback-success-strong']
}

export const fieldTextDisabled = [
  'disabled:cursor-not-allowed',
  'disabled:text-foreground-muted'
]

export const fieldDisabled = [
  'border-none',
  'cursor-not-allowed',
  'text-foreground-muted'
]

export const fieldDisabledControl = ['bg-background-alt', ...fieldDisabled]
