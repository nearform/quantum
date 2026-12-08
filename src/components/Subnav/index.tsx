'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'

import { cn } from '../../lib/utils.ts'
import {
  truncateText,
  withTruncatedTitle,
  wrapText
} from '../../lib/textOverflow.tsx'

const SubnavContext = React.createContext<
  React.Dispatch<React.SetStateAction<string | undefined>> | undefined
>(undefined)

const Subnav = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  (
    {
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) => {
    const [headingId, setHeadingId] = React.useState<string>()
    return (
      <SubnavContext.Provider value={setHeadingId}>
        <nav
          data-quantum=""
          ref={ref}
          aria-label={ariaLabel}
          aria-labelledby={
            ariaLabelledBy ?? (ariaLabel ? undefined : headingId)
          }
          className={cn(
            'flex flex-col gap-4',
            'bg-background-surface dark:bg-background-surface-dark',
            'text-foreground dark:text-foreground-dark',
            className
          )}
          {...props}
        />
      </SubnavContext.Provider>
    )
  }
)
Subnav.displayName = 'Subnav'

interface SubnavHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  asChild?: boolean
}

const SubnavHeading = React.forwardRef<HTMLHeadingElement, SubnavHeadingProps>(
  ({ className, asChild = false, id, children, ...props }, ref) => {
    const generatedId = React.useId()
    const childId =
      asChild && React.isValidElement<{ id?: string }>(children)
        ? children.props.id
        : undefined
    const headingId = childId ?? id ?? generatedId
    const setHeadingId = React.useContext(SubnavContext)

    React.useEffect(() => {
      setHeadingId?.(headingId)
      return () => setHeadingId?.(undefined)
    }, [setHeadingId, headingId])

    const Comp = asChild ? Slot : 'h2'
    return (
      <Comp
        data-quantum=""
        ref={ref}
        id={headingId}
        className={cn(
          'text-sm font-semibold leading-normal',
          wrapText,
          className
        )}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
SubnavHeading.displayName = 'SubnavHeading'

const SubnavList = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    data-quantum=""
    ref={ref}
    className={cn('flex flex-col gap-2 text-xs leading-normal', className)}
    {...props}
  />
))
SubnavList.displayName = 'SubnavList'

const SubnavItem = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>((props, ref) => <li data-quantum="" ref={ref} {...props} />)
SubnavItem.displayName = 'SubnavItem'

interface SubnavLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
  active?: boolean
}

const SubnavLink = React.forwardRef<HTMLAnchorElement, SubnavLinkProps>(
  (
    {
      className,
      asChild = false,
      active = false,
      'aria-current': ariaCurrent,
      onPointerEnter,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'a'
    return (
      <Comp
        data-quantum=""
        ref={ref}
        aria-current={ariaCurrent ?? (active ? 'page' : undefined)}
        data-truncate=""
        onPointerEnter={withTruncatedTitle(onPointerEnter)}
        className={cn(
          'block w-fit max-w-full py-0.5',
          truncateText,
          'rounded-sm',
          'cursor-pointer',
          'underline-offset-2 hover:underline',
          'aria-[current=page]:font-semibold',
          'focus-visible:outline-hidden',
          'focus-visible:shadow-brandGreen dark:focus-visible:shadow-brandGreen10',
          className
        )}
        {...props}
      />
    )
  }
)
SubnavLink.displayName = 'SubnavLink'

export {
  Subnav,
  SubnavHeading,
  SubnavList,
  SubnavItem,
  SubnavLink,
  type SubnavHeadingProps,
  type SubnavLinkProps
}
