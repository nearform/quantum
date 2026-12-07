/**
 * @jest-environment jsdom
 */
import { describe, expect, it } from '@jest/globals'
import * as React from 'react'
import { render } from '@testing-library/react'

import { Button } from '../src/components/Button'
import { Chip } from '../src/components/Chip'
import { HeroButton } from '../src/components/HeroButton'
import { Modal, ModalClose } from '../src/components/Modal'
import { Pagination } from '../src/components/Pagination'

describe('buttons contain only phrasing content', () => {
  it.each<[string, React.ReactElement]>([
    [
      'Button',
      <Button key="b" leftSideChild={<i />} rightSideChild={<i />}>
        Save
      </Button>
    ],
    [
      'HeroButton',
      <HeroButton key="h" leftSideChild={<i />} rightSideChild={<i />}>
        Get started
      </HeroButton>
    ],
    [
      'Pagination',
      <Pagination
        key="p"
        currentPage={1}
        setCurrentPage={() => {}}
        numberOfItemsPerPage={10}
        totalNumberOfFilteredItems={50}
      />
    ],
    ['Chip', <Chip key="c">Filter</Chip>],
    [
      'ModalClose',
      <Modal key="m">
        <ModalClose />
      </Modal>
    ]
  ])('%s renders no <div> inside a <button>', (_, element) => {
    const { container } = render(element)

    expect(container.querySelector('button')).not.toBeNull()
    expect(container.querySelectorAll('button div')).toHaveLength(0)
  })
})
