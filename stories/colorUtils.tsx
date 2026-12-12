import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import {
  ColorItem,
  ColorPalette,
  Markdown,
  Subheading
} from '@storybook/addon-docs/blocks'
import { themeColourSections } from './themeColours.ts'

type NotesProps = { group: string; children?: ReactNode }

export const ThemeColourNotes = ({ children }: NotesProps) => <>{children}</>

export const ThemeColourGroups = ({ children }: { children?: ReactNode }) => {
  const notes = new Map<string, ReactNode>()
  Children.forEach(children, child => {
    if (isValidElement<NotesProps>(child) && child.type === ThemeColourNotes) {
      notes.set(child.props.group, child)
    }
  })

  return themeColourSections.map(({ group, title, purpose, swatches }) => (
    <Fragment key={group}>
      <Subheading>{title}</Subheading>
      <Markdown>{purpose}</Markdown>
      {notes.get(group)}
      <ColorPalette>
        {swatches.map(swatch => (
          <ColorItem key={swatch.title} {...swatch} />
        ))}
      </ColorPalette>
    </Fragment>
  ))
}
