'use client'

import React from 'react'
import { cva, VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils.ts'
import { Avatar } from '../Avatar/index.tsx'
import { IconButton } from '../IconButton/index.tsx'
import { Textarea } from '../Textarea/index.tsx'
import { BsSendFill } from 'react-icons/bs'

const bubbleVariants = cva(
  [
    'box-border',
    'rounded-lg',
    'px-4',
    'py-2.5',
    'text-sm',
    'max-w-[80%]',
    'break-words'
  ],
  {
    variants: {
      variant: {
        received: [
          'rounded-tl-sm',
          'bg-background-alt',
          'text-foreground',
          'dark:bg-background-alt-dark',
          'dark:text-foreground-dark'
        ],
        sent: [
          'rounded-tr-sm',
          'bg-accent',
          'text-foreground-inverse',
          'dark:bg-accent-dark',
          'dark:text-foreground-inverse-dark'
        ]
      }
    },
    defaultVariants: {
      variant: 'received'
    }
  }
)

interface ChatBubbleProps
  extends
    Omit<React.ComponentPropsWithoutRef<'div'>, 'children'>,
    VariantProps<typeof bubbleVariants> {
  /** The message text. */
  children: React.ReactNode
  /** Name of the message sender; seeds the avatar and renders above the bubble. */
  name?: string
  /** Avatar image URL. */
  avatarSrc?: string
  /** Timestamp text rendered below the bubble. */
  timestamp?: string
}

const ChatBubble = React.forwardRef<HTMLDivElement, ChatBubbleProps>(
  (
    { className, variant, children, name, avatarSrc, timestamp, ...props },
    ref
  ) => {
    const isSent = variant === 'sent'

    return (
      <div
        ref={ref}
        className={cn(
          'box-border flex gap-2 font-sans',
          isSent ? 'flex-row-reverse' : 'flex-row',
          className
        )}
        {...props}
      >
        {!isSent && (
          <Avatar
            name={name}
            src={avatarSrc}
            size="sm"
            className="mt-auto shrink-0"
            aria-hidden="true"
          />
        )}
        <div
          className={cn('flex flex-col', isSent ? 'items-end' : 'items-start')}
        >
          {name && !isSent && (
            <span className="mb-1 text-xs font-medium text-foreground-muted dark:text-foreground-muted-dark">
              {name}
            </span>
          )}
          <div className={cn(bubbleVariants({ variant }))}>{children}</div>
          {timestamp && (
            <span className="mt-1 text-xs text-foreground-muted dark:text-foreground-muted-dark">
              {timestamp}
            </span>
          )}
        </div>
      </div>
    )
  }
)

ChatBubble.displayName = 'ChatBubble'

interface ChatListProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Chat bubbles to render. */
  children: React.ReactNode
}

const ChatList = React.forwardRef<HTMLDivElement, ChatListProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      role="log"
      aria-label="Chat messages"
      tabIndex={0}
      className={cn(
        'box-border flex flex-col gap-3 overflow-y-auto p-4 font-sans',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
)

ChatList.displayName = 'ChatList'

interface ChatInputProps extends Omit<
  React.ComponentPropsWithoutRef<'form'>,
  'onSubmit' | 'onChange'
> {
  /** Placeholder text for the input. */
  placeholder?: string
  /** Callback fired with the message text when the user submits. */
  onSend?: (message: string) => void
  /** Controlled value of the input. */
  value?: string
  /** Callback fired when the input value changes. */
  onChange?: (value: string) => void
  /** Disables the input and send button. */
  disabled?: boolean
  /** Accessible label for the send button. */
  sendLabel?: string
}

const ChatInput = React.forwardRef<HTMLFormElement, ChatInputProps>(
  (
    {
      className,
      placeholder = 'Type a message…',
      onSend,
      value,
      onChange,
      disabled,
      sendLabel = 'Send message',
      ...props
    },
    ref
  ) => {
    const [internal, setInternal] = React.useState('')
    const controlled = value !== undefined
    const text = controlled ? value : internal

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      const trimmed = text.trim()
      if (!trimmed) return
      onSend?.(trimmed)
      if (!controlled) setInternal('')
    }

    return (
      <form
        ref={ref}
        onSubmit={handleSubmit}
        className={cn(
          'box-border flex items-end gap-2 border-t border-border p-3 font-sans',
          'dark:border-border-dark',
          className
        )}
        {...props}
      >
        <div className="min-w-0 flex-1">
          <Textarea
            variant={disabled ? 'disabled' : 'primary'}
            value={text}
            onChange={e => {
              const v = e.target.value
              if (controlled) onChange?.(v)
              else {
                setInternal(v)
                onChange?.(v)
              }
            }}
            onKeyDown={e => {
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className="max-h-40 text-sm"
          />
        </div>
        <IconButton
          type="submit"
          size="lg"
          disabled={disabled || !text.trim()}
          label={sendLabel}
          icon={<BsSendFill />}
        />
      </form>
    )
  }
)

ChatInput.displayName = 'ChatInput'

interface ChatContainerProps extends React.ComponentPropsWithoutRef<'div'> {
  children: React.ReactNode
}

const ChatContainer = React.forwardRef<HTMLDivElement, ChatContainerProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'box-border flex flex-col overflow-hidden rounded-lg border border-border font-sans',
        'bg-background',
        'dark:border-border-dark dark:bg-background-dark',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
)

ChatContainer.displayName = 'ChatContainer'

export {
  ChatBubble,
  ChatBubbleProps,
  ChatList,
  ChatListProps,
  ChatInput,
  ChatInputProps,
  ChatContainer,
  ChatContainerProps
}
