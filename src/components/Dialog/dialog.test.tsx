import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, ThemeProvider } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { Dialog } from './index'

const textOf = (element: HTMLElement, attribute: string) =>
  (element.getAttribute(attribute) ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')

/** A screen with a button that opens a dialog, like an app would have. */
const Screen = ({ alert = false, onOpenChange }: { alert?: boolean; onOpenChange?: (open: boolean) => void }) => {
  const [open, setOpen] = useState(false)
  return (
    <OverlayHost testID='host'>
      <Button label='Delete project' onPress={() => setOpen(true)} />
      <Dialog
        open={open}
        onOpenChange={(next) => {
          onOpenChange?.(next)
          setOpen(next)
        }}
        alert={alert}
        title='Delete project?'
        description="This can't be undone."
        actions={
          <>
            <Button label='Cancel' variant='outline' onPress={() => setOpen(false)} />
            <Button label='Delete' onPress={() => setOpen(false)} />
          </>
        }
      />
    </OverlayHost>
  )
}

const openDialog = () => fireEvent.click(screen.getByRole('button', { name: 'Delete project' }))
// The dim layer: hidden from screen readers and out of the Tab order (a
// pressable with tabindex -1 on iOS and Android, a plain element on the web).
const backdrop = () => document.querySelector('[aria-hidden="true"][tabindex="-1"], .dz-backdrop') as HTMLElement

describe('Dialog', () => {
  it('throws a clear error outside an OverlayHost', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Dialog open onOpenChange={() => {}} title='Hi' />
        </ThemeProvider>,
      ),
    ).toThrow(/<Dialog> must be inside an <OverlayHost>/)
    quiet.mockRestore()
  })

  it('renders nothing while closed', () => {
    renderWithTheme(<Screen />)

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('is a modal dialog named by its title and described by its description', () => {
    renderWithTheme(<Screen />)
    openDialog()

    const dialog = screen.getByRole('dialog', { name: 'Delete project?' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(textOf(dialog, 'aria-describedby')).toBe("This can't be undone.")
  })

  it('hides the content behind it from screen readers while open', async () => {
    renderWithTheme(<Screen />)
    const content = screen.getByRole('button', { name: 'Delete project' }).parentElement as HTMLElement

    openDialog()
    expect(content.getAttribute('aria-hidden')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(content.hasAttribute('aria-hidden')).toBe(false))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('closes when the backdrop is pressed, except for an alert dialog', () => {
    const onOpenChange = vi.fn()
    const { unmount } = renderWithTheme(<Screen onOpenChange={onOpenChange} />)
    openDialog()
    fireEvent.click(backdrop())
    expect(onOpenChange).toHaveBeenCalledWith(false)
    unmount()

    const onAlertChange = vi.fn()
    renderWithTheme(<Screen alert onOpenChange={onAlertChange} />)
    openDialog()
    expect(screen.getByRole('alertdialog', { name: 'Delete project?' })).toBeTruthy()
    fireEvent.click(backdrop())
    expect(onAlertChange).not.toHaveBeenCalled()
  })

  it('renders its body and actions, and takes size and style props', () => {
    renderWithTheme(
      <OverlayHost>
        <Dialog open onOpenChange={() => {}} title='Rename' size='sm' testID='panel' padding='lg' actions={<Button label='Save' />}>
          <Button label='Inside the body' />
        </Dialog>
      </OverlayHost>,
    )
    const panel = getComputedStyle(screen.getByTestId('panel'))

    expect(screen.getByRole('button', { name: 'Inside the body' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
    expect([panel.maxWidth, panel.paddingTop]).toEqual(['400px', '24px'])
  })

  it('passes the accessibility checks while open', async () => {
    renderWithTheme(<Screen />)
    openDialog()

    expect(await accessibilityProblems()).toEqual([])
  })

  // iOS and Android close the top overlay with Back instead (tested in apps/native-tests).
  describe('web only: keyboard and page scroll', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    it('moves focus to the dialog, keeps Tab inside it, and gives focus back on close', async () => {
      renderWithTheme(<Screen />)
      const opener = screen.getByRole('button', { name: 'Delete project' })
      opener.focus()
      openDialog()

      const dialog = screen.getByRole('dialog')
      expect(document.activeElement).toBe(dialog)

      const cancel = screen.getByRole('button', { name: 'Cancel' })
      const confirm = screen.getByRole('button', { name: 'Delete' })
      fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(confirm)
      fireEvent.keyDown(confirm, { key: 'Tab' })
      expect(document.activeElement).toBe(cancel)
      fireEvent.keyDown(cancel, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(confirm)

      fireEvent.click(cancel)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(document.activeElement).toBe(opener)
    })

    it('closes with Escape', async () => {
      const onOpenChange = vi.fn()
      renderWithTheme(<Screen onOpenChange={onOpenChange} />)
      openDialog()

      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

      expect(onOpenChange).toHaveBeenCalledWith(false)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })

    it('locks the page scroll while open', async () => {
      renderWithTheme(<Screen />)
      openDialog()
      expect(document.body.style.overflow).toBe('hidden')

      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })
      await waitFor(() => expect(document.body.style.overflow).toBe(''))
    })

    it('stacked dialogs: Escape closes only the top one', async () => {
      const Stacked = () => {
        const [first, setFirst] = useState(true)
        const [second, setSecond] = useState(true)
        return (
          <OverlayHost>
            <Dialog open={first} onOpenChange={setFirst} title='First' />
            <Dialog open={second} onOpenChange={setSecond} title='Second' />
          </OverlayHost>
        )
      }
      renderWithTheme(<Stacked />)
      await act(async () => {})

      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Second' })).toBeNull())
      expect(screen.getByRole('dialog', { name: 'First' })).toBeTruthy()
    })
  })
})
