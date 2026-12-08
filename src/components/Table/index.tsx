import * as React from 'react'

import { BsArrowDown, BsArrowDownUp, BsArrowUp } from 'react-icons/bs'
import { Avatar, type AvatarProps } from '../Avatar/index.tsx'
import { cn } from '../../lib/utils.ts'
import { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

const tableBodyVariants = cva(
  'bg-background-surface dark:bg-background-surface-dark',
  {
    variants: {
      variant: {
        zebra: [
          '[:where(&>*:nth-child(even))]:bg-background-subtle',
          'dark:[:where(&>*:nth-child(even))]:bg-background-subtle-dark'
        ]
      }
    }
  }
)

const alignVariants = cva('', {
  variants: {
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right'
    }
  }
})

type TableAlign = 'left' | 'center' | 'right'

type TableBreakpoint = 'sm' | 'md' | 'lg'

const hideBelowClasses: Record<TableBreakpoint, string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell'
}

type TableSortDirection = 'asc' | 'desc' | false

const ariaSortFor = (direction: TableSortDirection | undefined) => {
  if (direction === 'asc') return 'ascending'
  if (direction === 'desc') return 'descending'
  return undefined
}

const SortIcon = ({ direction }: { direction?: TableSortDirection }) => {
  if (direction === 'asc') return <BsArrowUp aria-hidden="true" />
  if (direction === 'desc') return <BsArrowDown aria-hidden="true" />
  return <BsArrowDownUp aria-hidden="true" />
}

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  containerClassName?: string
  bordered?: boolean
  divided?: boolean
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, bordered, divided, ...props }, ref) => (
    <div
      data-quantum=""
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable
      tabIndex={0}
      data-divided={divided ? '' : undefined}
      className={cn(
        'relative w-full overflow-auto rounded-lg',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
        bordered &&
          'border border-border-subtle dark:border-border-subtle-dark',
        containerClassName
      )}
    >
      <table
        ref={ref}
        className={cn(
          'w-full caption-bottom text-sm text-foreground dark:text-foreground-dark',
          className
        )}
        {...props}
      />
    </div>
  )
)
Table.displayName = 'Table'

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    data-quantum=""
    ref={ref}
    className={cn(
      'bg-background-subtle dark:bg-background-subtle-dark text-left',
      className
    )}
    {...props}
  />
))
TableHeader.displayName = 'TableHeader'

interface TableHeadProps extends Omit<
  React.ThHTMLAttributes<HTMLTableCellElement>,
  'align'
> {
  align?: TableAlign
  hideBelow?: TableBreakpoint
  sortDirection?: TableSortDirection
  onSort?: React.MouseEventHandler<HTMLButtonElement>
}

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  (
    { className, align, hideBelow, sortDirection, onSort, children, ...props },
    ref
  ) => (
    <th
      data-quantum=""
      ref={ref}
      aria-sort={onSort ? ariaSortFor(sortDirection) : undefined}
      className={cn(
        'px-4 py-3 leading-[21px] font-semibold',
        alignVariants({ align }),
        hideBelow && hideBelowClasses[hideBelow],
        className
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'inline-flex min-h-6 items-center gap-2 rounded-sm font-semibold',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
            '[&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0',
            align === 'right' && 'flex-row-reverse'
          )}
        >
          {children}
          <SortIcon direction={sortDirection} />
        </button>
      ) : (
        children
      )}
    </th>
  )
)
TableHead.displayName = 'TableHead'
interface TableBodyProps
  extends
    React.HTMLAttributes<HTMLTableSectionElement>,
    VariantProps<typeof tableBodyVariants> {}

const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, variant, ...props }, ref) => (
    <tbody
      data-quantum=""
      ref={ref}
      className={cn(tableBodyVariants({ variant }), className)}
      {...props}
    />
  )
)
TableBody.displayName = 'TableBody'

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean
}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, selected, ...props }, ref) => (
    <tr
      data-quantum=""
      ref={ref}
      data-state={selected ? 'selected' : undefined}
      className={cn(
        'h-12 self-stretch items-center gap-2 font-normal text-left',
        'data-[state=selected]:bg-background-alt',
        'dark:data-[state=selected]:bg-background-alt-dark',
        '[[data-divided]_tbody>&:not(:first-child)]:border-t',
        '[[data-divided]_tbody>&:not(:first-child)]:border-border-subtle',
        'dark:[[data-divided]_tbody>&:not(:first-child)]:border-border-subtle-dark',
        className
      )}
      {...props}
    />
  )
)
TableRow.displayName = 'TableRow'

interface TableCellProps extends Omit<
  React.TdHTMLAttributes<HTMLTableCellElement>,
  'align'
> {
  align?: TableAlign
  hideBelow?: TableBreakpoint
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, align, hideBelow, ...props }, ref) => (
    <td
      data-quantum=""
      ref={ref}
      className={cn(
        'p-4',
        alignVariants({ align }),
        hideBelow && hideBelowClasses[hideBelow],
        className
      )}
      {...props}
    />
  )
)
TableCell.displayName = 'TableCell'

interface TableCellAvatarProps extends React.ComponentPropsWithoutRef<'span'> {
  name?: string
  src?: string
  initials?: string
  alt?: string
  icon?: React.ReactNode
  shape?: AvatarProps['shape']
  subtext?: React.ReactNode
}

const TableCellAvatar = React.forwardRef<HTMLSpanElement, TableCellAvatarProps>(
  (
    { className, subtext, name, src, initials, alt, icon, shape, ...props },
    ref
  ) => (
    <span
      data-quantum=""
      ref={ref}
      className={cn('flex items-center gap-2', className)}
      {...props}
    >
      <Avatar
        size="xs"
        name={name}
        src={src}
        initials={initials}
        alt={alt}
        icon={icon}
        shape={shape}
        {...(name && { 'aria-hidden': true })}
      />
      {name && (
        <span className="flex flex-col">
          <span className="font-semibold">{name}</span>
          {subtext && (
            <span className="text-xs text-foreground-muted dark:text-foreground-muted-dark">
              {subtext}
            </span>
          )}
        </span>
      )}
    </span>
  )
)
TableCellAvatar.displayName = 'TableCellAvatar'

interface TableEmptyProps extends TableCellProps {
  colSpan: number
}

const TableEmpty = React.forwardRef<HTMLTableCellElement, TableEmptyProps>(
  ({ className, children = 'No results.', ...props }, ref) => (
    <TableRow data-quantum="">
      <TableCell
        ref={ref}
        align="center"
        className={cn(
          'h-24 text-foreground-muted dark:text-foreground-muted-dark',
          className
        )}
        {...props}
      >
        {children}
      </TableCell>
    </TableRow>
  )
)
TableEmpty.displayName = 'TableEmpty'

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    data-quantum=""
    ref={ref}
    className={cn('mt-4', className)}
    {...props}
  />
))
TableCaption.displayName = 'TableCaption'

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    data-quantum=""
    ref={ref}
    className={cn(
      'bg-background-subtle dark:bg-background-subtle-dark font-semibold',
      className
    )}
    {...props}
  />
))
TableFooter.displayName = 'TableFooter'
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCellAvatar,
  TableCaption,
  TableEmpty
}
export type {
  TableAlign,
  TableBreakpoint,
  TableBodyProps,
  TableCellAvatarProps,
  TableCellProps,
  TableEmptyProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSortDirection
}
