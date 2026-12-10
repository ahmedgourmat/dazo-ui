import { useEffect, useRef, type RefObject } from 'react'
import type { SliderDragHandlers, SliderDragOptions } from './use-slider-drag.type'

export type { SliderDragHandlers, SliderDragOptions } from './use-slider-drag.type'

// The library is built without DOM types, since it also runs on iOS and Android.
type Pointer = { clientX: number; clientY: number; button: number; pointerType: string; preventDefault: () => void }
type Listener = (event: Pointer) => void
type Listenable = {
  addEventListener: (type: string, listener: Listener) => void
  removeEventListener: (type: string, listener: Listener) => void
}
type Rect = { left: number; right: number; top: number; bottom: number; width: number; height: number }
type Win = Listenable & { getComputedStyle: (element: unknown) => { direction: string } }
type Element = Listenable & { getBoundingClientRect: () => Rect; ownerDocument?: { defaultView: Win | null } }

/**
 * Web: presses and drags on the slider's touch area, with pointer events
 * (mouse, pen and touch alike; no PanResponder, which the web would download).
 * A press moves the nearest thumb to it at once. The area is measured when the
 * press starts, so the slider can sit in a scrolled or transformed container,
 * and the drag goes on when the pointer leaves the slider. Whether a swipe
 * scrolls the page or drags is up to the area's CSS `touch-action`.
 */
export const useSliderDrag = (area: RefObject<unknown>, options: SliderDragOptions, handlers: SliderDragHandlers): object => {
  const latest = useRef({ options, handlers })
  useEffect(() => {
    latest.current = { options, handlers }
  })
  const { enabled } = options

  useEffect(() => {
    const element = area.current as Element | null
    const win = element?.ownerDocument?.defaultView
    if (!enabled || !element?.addEventListener || !win) return
    let stop: (() => void) | null = null

    const down = (event: Pointer) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      // No text selection or image drag; the slider moves focus to the thumb itself.
      event.preventDefault()
      stop?.()
      const rect = element.getBoundingClientRect()
      const rtl = win.getComputedStyle(element).direction === 'rtl'
      const fraction = (point: Pointer): number => {
        const { vertical, inset } = latest.current.options
        const length = (vertical ? rect.height : rect.width) - 2 * inset
        if (length <= 0) return 0
        const offset = vertical
          ? rect.bottom - inset - point.clientY
          : rtl
            ? rect.right - inset - point.clientX
            : point.clientX - rect.left - inset
        return Math.min(Math.max(offset / length, 0), 1)
      }

      const move = (next: Pointer) => latest.current.handlers.onMove(fraction(next))
      const up = () => {
        stop?.()
        latest.current.handlers.onEnd()
      }
      // On the window: the drag goes on outside the slider, until the pointer is released.
      win.addEventListener('pointermove', move)
      win.addEventListener('pointerup', up)
      win.addEventListener('pointercancel', up)
      stop = () => {
        win.removeEventListener('pointermove', move)
        win.removeEventListener('pointerup', up)
        win.removeEventListener('pointercancel', up)
        stop = null
      }
      latest.current.handlers.onStart(fraction(event))
    }

    element.addEventListener('pointerdown', down)
    return () => {
      element.removeEventListener('pointerdown', down)
      stop?.()
    }
  }, [area, enabled])

  return {}
}
