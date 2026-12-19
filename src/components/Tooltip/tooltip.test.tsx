import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, Text, ThemeProvider } from '../../index'
import { accessibilityProblems, isWeb, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { Popover } from '../Popover'
import { Tooltip } from './index'

const Copy = ({ delay = 0, disabled = false, onPress = () => {} }) => (
  <OverlayHost>
    <Tooltip content='Copy link' delay={delay} disabled={disabled} testID='tip'>
      <Button label='Copy' onPress={onPress} />
    </Tooltip>
  </OverlayHost>
)
const copy = () => screen.getByRole('button', { name: 'Copy' })
const hover = (element: HTMLElement) => fireEvent.pointerEnter(element, { pointerType: 'mouse' })

describe('Tooltip', () => {
  it('throws a clear error outside an OverlayHost', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Tooltip content='Copy link' defaultOpen>
            <Button label='Copy' />
          </Tooltip>
        </ThemeProvider>,
      ),
    ).toThrow(/<Tooltip> must be inside an <OverlayHost>/)
    quiet.mockRestore()
  })

  it('controlled: shows its text with the tooltip role, and describes the trigger', () => {
    renderWithTheme(
      <OverlayHost>
        <Tooltip content='Copy link' open>
          <Button label='Copy' />
        </Tooltip>
      </OverlayHost>,
    )

    const tip = screen.getByRole('tooltip')
    expect(tip.textContent).toBe('Copy link')
    // The trigger keeps its own name; the tooltip is its description (on iOS
    // and Android its accessibility hint, which react-native-web doesn't show).
    expect(copy()).toBeTruthy()
    if (isWeb) expect(copy().getAttribute('aria-describedby')).toBe(tip.id)
  })

  it('passes the accessibility checks while shown', async () => {
    renderWithTheme(
      <OverlayHost>
        <Tooltip content='Copy link' open>
          <Button label='Copy' />
        </Tooltip>
      </OverlayHost>,
    )
    expect(await accessibilityProblems()).toEqual([])
  })

  describe('web only: hover and keyboard focus', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })
    afterEach(() => {
      vi.useRealTimers()
    })
    // A tooltip hidden by the previous test would skip the next one's delay.
    const freshClock = () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      vi.advanceTimersByTime(1000)
    }

    it('shows after the pointer rests on the trigger for the delay, and hides when it leaves', async () => {
      freshClock()
      renderWithTheme(<Copy delay={500} />)

      hover(copy())
      act(() => vi.advanceTimersByTime(400))
      expect(screen.queryByRole('tooltip')).toBeNull()
      act(() => vi.advanceTimersByTime(150))
      expect(screen.getByRole('tooltip')).toBeTruthy()

      fireEvent.pointerLeave(copy(), { pointerType: 'mouse' })
      act(() => vi.advanceTimersByTime(500))
      await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    })

    it('stays while the pointer moves onto the tooltip itself (WCAG 1.4.13)', async () => {
      freshClock()
      renderWithTheme(<Copy />)
      hover(copy())
      const tip = screen.getByRole('tooltip')

      fireEvent.pointerLeave(copy(), { pointerType: 'mouse' })
      fireEvent.pointerEnter(tip, { pointerType: 'mouse' })
      act(() => vi.advanceTimersByTime(500))

      expect(screen.getByRole('tooltip')).toBeTruthy()
    })

    it('a finger shows no tooltip: a tap presses the button', () => {
      renderWithTheme(<Copy />)
      fireEvent.pointerEnter(copy(), { pointerType: 'touch' })
      expect(screen.queryByRole('tooltip')).toBeNull()
    })

    it('keyboard focus shows it at once; blur hides it', async () => {
      renderWithTheme(<Copy delay={500} />)

      fireEvent.keyDown(document.body, { key: 'Tab' }) // focus by keyboard
      fireEvent.focus(copy())
      expect(screen.getByRole('tooltip')).toBeTruthy()

      fireEvent.blur(copy())
      await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    })

    it('Escape hides it, and pressing the trigger hides it and still presses', async () => {
      const onPress = vi.fn()
      renderWithTheme(<Copy onPress={onPress} />)

      hover(copy())
      fireEvent.keyDown(document.body, { key: 'Escape' })
      await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())

      hover(copy())
      fireEvent.pointerDown(copy())
      fireEvent.click(copy())
      expect(onPress).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    })

    it('focus from a click shows nothing', () => {
      renderWithTheme(<Copy delay={500} />)
      fireEvent.pointerDown(copy())
      fireEvent.focus(copy())
      expect(screen.queryByRole('tooltip')).toBeNull()
    })

    it('moving to the next trigger right after one hid shows it without the delay', () => {
      freshClock()
      renderWithTheme(
        <OverlayHost>
          <Tooltip content='Copy link' delay={500}>
            <Button label='Copy' />
          </Tooltip>
          <Tooltip content='Share link' delay={500}>
            <Button label='Share' />
          </Tooltip>
        </OverlayHost>,
      )
      hover(copy())
      act(() => vi.advanceTimersByTime(600))
      fireEvent.pointerLeave(copy(), { pointerType: 'mouse' })
      act(() => vi.advanceTimersByTime(150))

      hover(screen.getByRole('button', { name: 'Share' }))

      // The first may still be fading out.
      expect(screen.getAllByRole('tooltip').map((tip) => tip.textContent)).toContain('Share link')
    })

    it('disabled: never shows', () => {
      renderWithTheme(<Copy disabled />)
      hover(copy())
      fireEvent.focus(copy())
      expect(screen.queryByRole('tooltip')).toBeNull()
    })

    it('a tooltip on top does not stop a press outside from closing the popover under it', async () => {
      renderWithTheme(
        <OverlayHost>
          <Popover trigger={<Button label='Share' />} defaultOpen>
            <Tooltip content='Copy link' delay={0}>
              <Button label='Copy' />
            </Tooltip>
          </Popover>
          <Text>Outside</Text>
        </OverlayHost>,
      )
      await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy())
      hover(copy())
      expect(screen.getByRole('tooltip')).toBeTruthy()

      fireEvent.pointerDown(screen.getByText('Outside'))

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })
  })
})
