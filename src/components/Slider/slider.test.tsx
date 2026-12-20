import { act, fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, isWeb, renderWithTheme } from '../../test/utils'
import { FormField } from '../FormField'
import { Skeleton } from '../Skeleton'
import { Slider } from './index'
import { nearestThumb, snapToStep } from './slider.utils'

const slider = (name?: string) => (name ? screen.getByRole('slider', { name }) : screen.getByRole('slider'))
const now = (element: HTMLElement) => Number(element.getAttribute('aria-valuenow'))
const key = (element: HTMLElement, name: string) => fireEvent.keyDown(element, { key: name })

describe('snapToStep', () => {
  it('rounds to a whole number of steps from min, inside the range', () => {
    expect(snapToStep(47, 0, 100, 5)).toBe(45)
    expect(snapToStep(48, 0, 100, 5)).toBe(50)
    expect(snapToStep(-3, 0, 100, 5)).toBe(0)
    expect(snapToStep(130, 0, 100, 5)).toBe(100)
    expect(snapToStep(7, 2, 100, 5)).toBe(7)
  })

  it('never lands between steps at max: 0 to 10 by 3 stops at 9', () => {
    expect(snapToStep(10, 0, 10, 3)).toBe(9)
  })

  it('has no floating-point leftovers', () => {
    expect(snapToStep(0.1 + 0.2, 0, 1, 0.1)).toBe(0.3)
    expect(snapToStep(0.7, 0.1, 1, 0.2)).toBe(0.7)
  })

  it('min above max: everything is min', () => {
    expect(snapToStep(5, 10, 0, 1)).toBe(10)
  })
})

describe('nearestThumb', () => {
  it('picks the closer thumb, or the one on the press side when they meet', () => {
    expect(nearestThumb([20, 80], 30)).toBe(0)
    expect(nearestThumb([20, 80], 70)).toBe(1)
    expect(nearestThumb([20, 80], 5)).toBe(0)
    expect(nearestThumb([20, 80], 95)).toBe(1)
    expect(nearestThumb([50, 50], 40)).toBe(0)
    expect(nearestThumb([50, 50], 60)).toBe(1)
  })
})

describe('Slider', () => {
  it('is a slider named by its label, with its range and value', () => {
    renderWithTheme(<Slider label='Volume' defaultValue={30} />)

    const thumb = slider('Volume')
    expect(screen.getByText('Volume')).toBeTruthy()
    expect(thumb.getAttribute('aria-valuemin')).toBe('0')
    expect(thumb.getAttribute('aria-valuemax')).toBe('100')
    expect(now(thumb)).toBe(30)
    expect(thumb.getAttribute('aria-orientation')).toBe('horizontal')
  })

  it('starts at min, snaps the starting value, and keeps it inside the range', () => {
    const { rerender } = renderWithTheme(<Slider accessibilityLabel='A' />)
    expect(now(slider('A'))).toBe(0)

    rerender(<Slider accessibilityLabel='A' value={250} />)
    expect(now(slider('A'))).toBe(100)

    rerender(<Slider accessibilityLabel='A' value={12} step={5} />)
    expect(now(slider('A'))).toBe(10)
  })

  it('shows the formatted value, and screen readers hear it as aria-valuetext', () => {
    renderWithTheme(<Slider label='Opacity' defaultValue={40} showValueLabel formatValue={(v) => `${v} %`} />)

    expect(screen.getByText('40 %')).toBeTruthy()
    expect(slider('Opacity').getAttribute('aria-valuetext')).toBe('40 %')
  })

  it('keyboard: arrows move a step, Page keys a tenth, Home and End to the ends', () => {
    const onChange = vi.fn()
    const onSlidingComplete = vi.fn()
    renderWithTheme(
      <Slider accessibilityLabel='A' defaultValue={50} step={2} onChange={onChange} onSlidingComplete={onSlidingComplete} />,
    )
    const thumb = slider('A')

    key(thumb, 'ArrowRight')
    expect(now(thumb)).toBe(52)
    key(thumb, 'ArrowUp')
    expect(now(thumb)).toBe(54)
    key(thumb, 'ArrowLeft')
    key(thumb, 'ArrowDown')
    expect(now(thumb)).toBe(50)
    key(thumb, 'PageUp')
    expect(now(thumb)).toBe(60)
    key(thumb, 'PageDown')
    expect(now(thumb)).toBe(50)
    key(thumb, 'End')
    expect(now(thumb)).toBe(100)
    key(thumb, 'Home')
    expect(now(thumb)).toBe(0)

    expect(onChange.mock.calls.map(([v]) => v)).toEqual([52, 54, 52, 50, 60, 50, 100, 0])
    expect(onSlidingComplete).toHaveBeenCalledTimes(8)
  })

  it('reports nothing when a key cannot move it', () => {
    const onChange = vi.fn()
    const onSlidingComplete = vi.fn()
    renderWithTheme(<Slider accessibilityLabel='A' defaultValue={100} onChange={onChange} onSlidingComplete={onSlidingComplete} />)

    key(slider('A'), 'ArrowRight')
    key(slider('A'), 'End')
    key(slider('A'), 'a')

    expect(onChange).not.toHaveBeenCalled()
    expect(onSlidingComplete).not.toHaveBeenCalled()
  })

  it('fractional steps add up exactly', () => {
    renderWithTheme(<Slider accessibilityLabel='A' min={0} max={1} step={0.1} defaultValue={0.2} />)

    key(slider('A'), 'ArrowRight')
    expect(slider('A').getAttribute('aria-valuenow')).toBe('0.3')
  })

  it('controlled: shows `value` and only reports changes', () => {
    const onChange = vi.fn()
    renderWithTheme(<Slider accessibilityLabel='Fixed' value={20} onChange={onChange} />)
    key(slider('Fixed'), 'ArrowRight')
    expect(onChange).toHaveBeenCalledWith(21)
    expect(now(slider('Fixed'))).toBe(20)

    const Controlled = () => {
      const [value, setValue] = useState(20)
      return <Slider accessibilityLabel='Live' value={value} onChange={setValue} />
    }
    renderWithTheme(<Controlled />)
    key(slider('Live'), 'ArrowRight')
    key(slider('Live'), 'ArrowRight')
    expect(now(slider('Live'))).toBe(22)
  })

  // Web: the direction comes from the page. iOS and Android follow I18nManager, set for the whole app.
  it.runIf(isWeb)('right to left: the left arrow increases', () => {
    renderWithTheme(<Slider accessibilityLabel='A' defaultValue={50} />)
    slider('A').style.direction = 'rtl'

    key(slider('A'), 'ArrowLeft')
    expect(now(slider('A'))).toBe(51)
    key(slider('A'), 'ArrowUp')
    expect(now(slider('A'))).toBe(52)
  })

  it('disabled: out of the Tab order, and keys do nothing', () => {
    const onChange = vi.fn()
    renderWithTheme(<Slider accessibilityLabel='A' defaultValue={50} disabled onChange={onChange} />)

    expect(slider('A').getAttribute('aria-disabled')).toBe('true')
    expect(slider('A').getAttribute('tabindex')).toBe('-1')
    key(slider('A'), 'ArrowRight')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('vertical: aria-orientation says so', () => {
    renderWithTheme(<Slider accessibilityLabel='A' orientation='vertical' />)

    expect(slider('A').getAttribute('aria-orientation')).toBe('vertical')
  })

  it('inside a FormField: named by its label and described by its error, disabled with it', () => {
    renderWithTheme(
      <FormField label='Budget' error='Too low' disabled>
        <Slider defaultValue={10} />
      </FormField>,
    )

    const thumb = slider('Budget')
    // iOS and Android read the error as the accessibility hint instead.
    if (isWeb) {
      expect(thumb.getAttribute('aria-describedby')).toBeTruthy()
      expect(document.getElementById(thumb.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Too low')
    }
    expect(thumb.getAttribute('aria-disabled')).toBe('true')
  })

  it('has no accessibility problems, with one thumb or two', async () => {
    renderWithTheme(
      <>
        <Slider label='Volume' defaultValue={20} showValueLabel />
        <Slider range label='Price' defaultValue={[10, 90]} showValueLabel />
      </>,
    )

    expect(await accessibilityProblems()).toEqual([])
  })

  it('inside <Skeleton loading>: a placeholder, no slider', () => {
    renderWithTheme(
      <Skeleton loading>
        <Slider label='Volume' />
      </Skeleton>,
    )

    expect(screen.queryByRole('slider')).toBeNull()
  })

  describe('range', () => {
    it('has two sliders, named by the label and the thumb', () => {
      renderWithTheme(<Slider range label='Price' defaultValue={[20, 80]} showValueLabel formatValue={(v) => `$${v}`} />)

      const low = slider('Price, Minimum')
      const high = slider('Price, Maximum')
      expect([now(low), now(high)]).toEqual([20, 80])
      expect(screen.getByText('$20 – $80')).toBeTruthy()
      // Each thumb's range ends at the other one.
      expect(low.getAttribute('aria-valuemax')).toBe('80')
      expect(high.getAttribute('aria-valuemin')).toBe('20')
    })

    it('defaults to the whole range, and sorts a reversed value', () => {
      const { rerender } = renderWithTheme(<Slider range accessibilityLabel='R' />)
      expect(screen.getAllByRole('slider').map(now)).toEqual([0, 100])

      rerender(<Slider range accessibilityLabel='R' value={[70, 30]} />)
      expect(screen.getAllByRole('slider').map(now)).toEqual([30, 70])
    })

    it('thumbs meet but do not cross, and changes report both values', () => {
      const onChange = vi.fn()
      renderWithTheme(<Slider range accessibilityLabel='R' defaultValue={[40, 60]} thumbLabels={['From', 'To']} onChange={onChange} />)

      key(slider('R, From'), 'End')
      expect(now(slider('R, From'))).toBe(60)
      key(slider('R, To'), 'Home')
      expect(now(slider('R, To'))).toBe(60)
      key(slider('R, To'), 'ArrowLeft')
      expect(now(slider('R, To'))).toBe(60)

      expect(onChange.mock.calls).toEqual([[[60, 60]]])
    })
  })

  describe('pointer (web)', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    // The md thumb is 20 wide, so the track starts 10px into the touch area:
    // with the area at 0–220, the track runs from 10 to 210 (200px, 2px per step).
    const place = () => {
      const track = screen.getByTestId('s-track')
      track.getBoundingClientRect = () =>
        ({ left: 0, right: 220, top: 0, bottom: 44, width: 220, height: 44, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
      return track
    }
    const pointer = (type: string, target: EventTarget, clientX: number) => {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 })
      Object.defineProperty(event, 'pointerType', { value: 'mouse' })
      act(() => {
        target.dispatchEvent(event)
      })
    }

    it('a press moves the thumb there, a drag follows, and letting go reports once', () => {
      const onChange = vi.fn()
      const onSlidingComplete = vi.fn()
      renderWithTheme(<Slider testID='s' accessibilityLabel='A' step={10} onChange={onChange} onSlidingComplete={onSlidingComplete} />)
      const track = place()

      pointer('pointerdown', track, 110)
      expect(now(slider('A'))).toBe(50)
      expect(document.activeElement).toBe(slider('A'))

      pointer('pointermove', document.body, 152)
      pointer('pointermove', document.body, 155)
      // Beyond the end: held at max.
      pointer('pointermove', document.body, 400)
      expect(now(slider('A'))).toBe(100)
      expect(onSlidingComplete).not.toHaveBeenCalled()

      pointer('pointerup', document.body, 400)
      // Only changes of a whole step are reported: 50, 70, 100.
      expect(onChange.mock.calls.map(([v]) => v)).toEqual([50, 70, 100])
      expect(onSlidingComplete.mock.calls).toEqual([[100]])

      // After release, moves do nothing.
      pointer('pointermove', document.body, 10)
      expect(now(slider('A'))).toBe(100)
    })

    it('range: a press moves the nearest thumb, which stops at the other one', () => {
      renderWithTheme(<Slider testID='s' range accessibilityLabel='R' defaultValue={[20, 80]} />)
      const track = place()

      pointer('pointerdown', track, 10 + 2 * 70)
      expect(screen.getAllByRole('slider').map(now)).toEqual([20, 70])

      pointer('pointermove', document.body, 10)
      expect(screen.getAllByRole('slider').map(now)).toEqual([20, 20])
      pointer('pointerup', document.body, 10)

      // Together: a drag pulls out the thumb on its side.
      pointer('pointerdown', track, 10 + 2 * 20)
      pointer('pointermove', document.body, 10 + 2 * 5)
      pointer('pointerup', document.body, 10 + 2 * 5)
      expect(screen.getAllByRole('slider').map(now)).toEqual([5, 20])
    })

    it('ignores the right mouse button, and a disabled slider', () => {
      const onChange = vi.fn()
      const { rerender } = renderWithTheme(<Slider testID='s' accessibilityLabel='A' onChange={onChange} />)
      const right = new MouseEvent('pointerdown', { bubbles: true, clientX: 110, button: 2 })
      Object.defineProperty(right, 'pointerType', { value: 'mouse' })
      act(() => {
        place().dispatchEvent(right)
      })

      rerender(<Slider testID='s' accessibilityLabel='A' onChange={onChange} disabled />)
      pointer('pointerdown', place(), 110)

      expect(onChange).not.toHaveBeenCalled()
    })
  })
})
