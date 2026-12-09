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
    'bg-feedback-error-field',
    'hover:border-feedback-error-strong'
  ],
  success: [
    'border-2',
    'border-feedback-success',
    'bg-feedback-success-field',
    'hover:border-feedback-success-strong'
  ]
}

export const fieldWrapperStates: Record<FieldState, string[]> = {
  primary: [
    ...box.primary,
    'focus-within:focus-ring',
    'hover:focus-within:border-border-focus'
  ],
  error: [...box.error, 'focus-within:shadow-focus-error'],
  success: [...box.success, 'focus-within:shadow-focus-success']
}

export const fieldControlStates: Record<FieldState, string[]> = {
  primary: [
    ...box.primary,
    'focus-visible:focus-ring',
    'hover:focus-visible:border-border-focus'
  ],
  error: [...box.error, 'focus-visible:shadow-focus-error'],
  success: [...box.success, 'focus-visible:shadow-focus-success']
}

export const fieldWrapperDisabled = [
  '[&:has(:disabled)]:border-disabled-border',
  '[&:has(:disabled)]:bg-disabled-fill',
  '[&:has(:disabled)]:cursor-not-allowed'
]

export const fieldControlDisabled = [
  'disabled:border-disabled-border',
  'disabled:bg-disabled-fill',
  'disabled:cursor-not-allowed'
]

export const fieldTextStates: Record<FieldState, string[]> = {
  primary: ['text-foreground'],
  error: ['text-feedback-error'],
  success: ['text-feedback-success-strong']
}

export const fieldTextDisabled = [
  'disabled:cursor-not-allowed',
  'disabled:text-disabled-foreground'
]

export const fieldDisabled = [
  'border-disabled-border',
  'bg-disabled-fill',
  'cursor-not-allowed',
  'text-disabled-foreground'
]

export const fieldDisabledControl = ['border-2', ...fieldDisabled]
