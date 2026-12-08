import * as React from 'react'

import { cn } from '../../lib/utils.ts'

interface CodeBlockProps extends React.HTMLAttributes<HTMLElement> {
  label?: React.ReactNode
  language?: string
}

const CodeBlock = React.forwardRef<HTMLElement, CodeBlockProps>(
  ({ className, label, language, children, ...props }, ref) => (
    <figure
      ref={ref}
      className={cn(
        'quantum-reset flex min-w-0 max-w-full flex-col gap-2 font-sans text-foreground dark:text-foreground-dark',
        className
      )}
      {...props}
    >
      {label != null && typeof label !== 'boolean' && (
        <figcaption className="text-xs font-medium leading-normal">
          {label}
        </figcaption>
      )}
      <pre
        tabIndex={0}
        className={cn(
          'quantum-reset overflow-auto rounded-lg p-3 font-mono [tab-size:4]',
          'bg-background-subtle dark:bg-background-subtle-dark',
          'text-xs leading-normal',
          'focus-visible:outline-hidden focus-visible:shadow-brandGreen',
          'dark:focus-visible:shadow-brandGreen10'
        )}
      >
        <code
          className={cn('quantum-reset', language && `language-${language}`)}
          data-language={language}
        >
          {children}
        </code>
      </pre>
    </figure>
  )
)
CodeBlock.displayName = 'CodeBlock'

export { CodeBlock, type CodeBlockProps }
