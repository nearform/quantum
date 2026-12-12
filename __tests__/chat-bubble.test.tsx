/**
 * @jest-environment jsdom
 */
import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render, screen } from '@testing-library/react'

import { ChatBubble } from '../src/components/Chat'

describe('ChatBubble', () => {
  it('announces the sender name once for a received bubble', () => {
    render(<ChatBubble name="Ada Lovelace">Hi</ChatBubble>)

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getAllByText('Ada Lovelace')).toHaveLength(1)
  })

  it('hides the avatar image from assistive tech when the name is shown', () => {
    render(
      <ChatBubble name="Ada Lovelace" avatarSrc="/ada.png">
        Hi
      </ChatBubble>
    )

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getAllByText('Ada Lovelace')).toHaveLength(1)
  })
})
