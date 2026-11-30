import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, Text, ThemeProvider } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { Popover } from './index'

const Screen = ({ onOther = () => {}, onOpenChange }: { onOther?: () => void; onOpenChange?: (open: boolean) => void }) => (
  <OverlayHost>
    <Popover trigger={<Button label='Share' />} accessibilityLabel='Share options' testID='panel' onOpenChange={onOpenChange}>
      <Text>Copy link</Text>
      <Button label='Email' />
    </Popover>
    <Button label='Other button' onPress={onOther} />
  </OverlayHost>
)
const trigger = () => screen.getByRole('button', { name: 'Share' })

describe('Popover', () => {
  it('throws a clear error outside an OverlayHost', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Popover trigger={<Button label='Share' />} defaultOpen>
            <Text>Hi</Text>
          </Popover>
        </ThemeProvider>,
      ),
    ).toThrow(/<Popover> must be inside an <OverlayHost>/)
    quiet.mockRestore()
  })

  it('the trigger says it opens a dialog, and whether it is open', () => {
    renderWithTheme(<Screen />)
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(trigger())

    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    const panel = screen.getByRole('dialog', { name: 'Share options' })
    expect(trigger().getAttribute('aria-controls')).toBe(panel.id)
  })

  it('opens and closes with its trigger, and is not modal', async () => {
    const onOpenChange = vi.fn()
    renderWithTheme(<Screen onOpenChange={onOpenChange} />)

    fireEvent.click(trigger())
    expect(screen.getByText('Copy link')).toBeTruthy()
    expect(screen.getByRole('dialog').hasAttribute('aria-modal')).toBe(false)
    // The rest of the screen stays available to screen readers.
    expect(screen.getByRole('button', { name: 'Other button' })).toBeTruthy()

    fireEvent.click(trigger())
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
    await waitFor(() => expect(screen.queryByText('Copy link')).toBeNull())
  })

  it('works controlled', () => {
    const Controlled = () => {
      const [open, setOpen] = useState(true)
      return (
        <OverlayHost>
          <Popover trigger={<Button label='Share' />} open={open} onOpenChange={setOpen}>
            <Text>Copy link</Text>
          </Popover>
          <Text>{open ? 'is open' : 'is closed'}</Text>
        </OverlayHost>
      )
    }
    renderWithTheme(<Controlled />)
    expect(screen.getByText('is open')).toBeTruthy()

    fireEvent.click(trigger())
    expect(screen.getByText('is closed')).toBeTruthy()
  })

  it('keeps the trigger’s own press handler', () => {
    const onPress = vi.fn()
    renderWithTheme(
      <OverlayHost>
        <Popover trigger={<Button label='Share' onPress={onPress} />}>
          <Text>Copy link</Text>
        </Popover>
      </OverlayHost>,
    )

    fireEvent.click(trigger())

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Copy link')).toBeTruthy()
  })

  it('passes the accessibility checks while open', async () => {
    renderWithTheme(<Screen />)
    fireEvent.click(trigger())

    expect(await accessibilityProblems()).toEqual([])
  })

  describe('web only: keyboard, focus and outside presses', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    it('Escape closes it and focus goes back to the trigger', async () => {
      renderWithTheme(<Screen />)
      trigger().focus()
      fireEvent.click(trigger())
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('dialog')))

      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(document.activeElement).toBe(trigger())
    })

    it('a press outside closes it, and still reaches what was pressed', async () => {
      const onOther = vi.fn()
      renderWithTheme(<Screen onOther={onOther} />)
      fireEvent.click(trigger())

      const other = screen.getByRole('button', { name: 'Other button' })
      fireEvent.pointerDown(other)
      fireEvent.click(other)

      expect(onOther).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })

    it('a press inside it does not close it', () => {
      renderWithTheme(<Screen />)
      fireEvent.click(trigger())

      fireEvent.pointerDown(screen.getByText('Copy link'))

      expect(screen.getByRole('dialog')).toBeTruthy()
    })
  })
})
