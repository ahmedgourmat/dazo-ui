import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, ThemeProvider } from '../../index'
import { lightTheme } from '../../styles/theme'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { Sheet } from './index'
import type { SheetProps } from './sheet.type'

const textOf = (element: HTMLElement, attribute: string) =>
  (element.getAttribute(attribute) ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')

const Screen = (props: Partial<SheetProps>) => {
  const [open, setOpen] = useState(false)
  return (
    <OverlayHost>
      <Button label='Filters' onPress={() => setOpen(true)} />
      <Sheet
        open={open}
        onOpenChange={(next) => {
          props.onOpenChange?.(next)
          setOpen(next)
        }}
        title='Filters'
        description='Narrow down the results'
        testID='sheet'
        {...props}
      >
        <Button label='Apply' onPress={() => setOpen(false)} />
      </Sheet>
    </OverlayHost>
  )
}
const openSheet = () => fireEvent.click(screen.getByRole('button', { name: 'Filters' }))

describe('Sheet', () => {
  it('throws a clear error outside an OverlayHost', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Sheet open onOpenChange={() => {}} title='Filters' />
        </ThemeProvider>,
      ),
    ).toThrow(/<Sheet> must be inside an <OverlayHost>/)
    quiet.mockRestore()
  })

  it('is a modal dialog named by its title and described by its description', () => {
    renderWithTheme(<Screen />)
    openSheet()

    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    expect(sheet.getAttribute('aria-modal')).toBe('true')
    expect(textOf(sheet, 'aria-describedby')).toBe('Narrow down the results')
    expect(screen.getByRole('button', { name: 'Apply' })).toBeTruthy()
  })

  it('takes accessibilityLabel as its name when it has no title', () => {
    renderWithTheme(<Screen title={undefined} description={undefined} accessibilityLabel='Sort options' />)
    openSheet()

    expect(screen.getByRole('dialog', { name: 'Sort options' })).toBeTruthy()
  })

  it('sits on the edge the app picks, with rounded inner corners', () => {
    for (const side of ['bottom', 'top', 'left', 'right'] as const) {
      const { unmount } = renderWithTheme(<Screen side={side} />)
      openSheet()
      const panel = screen.getByTestId('sheet')
      const edge = getComputedStyle(panel.parentElement as HTMLElement)
      const style = getComputedStyle(panel)
      const radius = `${lightTheme.radius.xl}px`

      if (side === 'bottom') expect([edge.bottom, style.borderTopLeftRadius, style.borderBottomLeftRadius]).toEqual(['0px', radius, '0px'])
      if (side === 'top') expect([edge.top, style.borderBottomLeftRadius, style.borderTopLeftRadius]).toEqual(['0px', radius, '0px'])
      if (side === 'left') expect([edge.left, edge.width, style.borderTopRightRadius]).toEqual(['0px', '320px', radius])
      if (side === 'right') expect([edge.right, style.borderTopLeftRadius, style.borderTopRightRadius]).toEqual(['0px', radius, '0px'])
      unmount()
    }
  })

  it('left and right sheets take a width', () => {
    renderWithTheme(<Screen side='right' size={400} />)
    openSheet()

    expect(getComputedStyle(screen.getByTestId('sheet').parentElement as HTMLElement).width).toBe('400px')
  })

  it('closes on the backdrop unless it is not dismissible', () => {
    const onOpenChange = vi.fn()
    const { unmount } = renderWithTheme(<Screen onOpenChange={onOpenChange} />)
    openSheet()
    // The dim layer: hidden from screen readers and out of the Tab order (a
    // pressable with tabindex -1 on iOS and Android, a plain element on the web).
    const backdrop = () => document.querySelector('[aria-hidden="true"][tabindex="-1"], .dz-backdrop') as HTMLElement
    fireEvent.click(backdrop())
    expect(onOpenChange).toHaveBeenCalledWith(false)
    unmount()

    const onLockedChange = vi.fn()
    renderWithTheme(<Screen dismissible={false} onOpenChange={onLockedChange} />)
    openSheet()
    fireEvent.click(backdrop())
    expect(onLockedChange).not.toHaveBeenCalled()
  })

  it('hides the screen behind it from screen readers while open', async () => {
    renderWithTheme(<Screen />)
    const content = screen.getByRole('button', { name: 'Filters' }).parentElement as HTMLElement
    openSheet()
    expect(content.getAttribute('aria-hidden')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(content.hasAttribute('aria-hidden')).toBe(false)
  })

  // Regression: apps often clear the state that picks the side (or the snap
  // points) as they close the sheet; it must not jump to another edge.
  it('keeps its side while closing, even when the app clears it', async () => {
    const Picker = () => {
      const [side, setSide] = useState<'right' | null>(null)
      return (
        <OverlayHost>
          <Button label='Details' onPress={() => setSide('right')} />
          <Sheet
            open={side !== null}
            side={side ?? undefined}
            onOpenChange={(open) => !open && setSide(null)}
            title='Details'
            testID='sheet'
          >
            <Button label='Done' onPress={() => setSide(null)} />
          </Sheet>
        </OverlayHost>
      )
    }
    renderWithTheme(<Picker />)
    fireEvent.click(screen.getByRole('button', { name: 'Details' }))
    await waitFor(() => expect(getComputedStyle(screen.getByTestId('sheet').parentElement as HTMLElement).right).toBe('0px'))
    // Let it finish opening: an overlay counts as shown from the frame after it
    // opens. Closed before that, it has nothing to animate out and unmounts at
    // once, which is right, but not what this test is about. (Without this wait
    // the test passed or failed depending on the machine's speed.)
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))

    // Still on the right while it slides out, not jumping to the bottom.
    const edge = getComputedStyle(screen.getByTestId('sheet').parentElement as HTMLElement)
    expect([edge.right, edge.width]).toEqual(['0px', '320px'])
    await waitFor(() => expect(screen.queryByTestId('sheet')).toBeNull())
  })

  it('passes the accessibility checks while open', async () => {
    renderWithTheme(<Screen />)
    openSheet()

    expect(await accessibilityProblems()).toEqual([])
  })

  // iOS and Android: Back and dragging the handle (tested in apps/native-tests).
  describe('web only: keyboard', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    it('moves focus into the sheet, closes with Escape and gives focus back', async () => {
      renderWithTheme(<Screen />)
      const opener = screen.getByRole('button', { name: 'Filters' })
      opener.focus()
      openSheet()
      expect(document.activeElement).toBe(screen.getByRole('dialog'))

      fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(document.activeElement).toBe(opener)
    })

    it('has no drag handle on the web', () => {
      renderWithTheme(<Screen />)
      openSheet()

      // Title block and body only.
      expect(screen.getByTestId('sheet').children).toHaveLength(2)
    })
  })
})
