import { useEffect, useId, useRef } from 'react'
import { isTopInteractive, isTopOverlay, pushOverlay, removeOverlay } from '../Overlay/escape-stack'
import type { FloatingOptions } from './floating.type'

export type { FloatingOptions }

// The library is built without DOM types, since it also runs on iOS and Android.
type Element = {
  focus: (options?: { preventScroll?: boolean }) => void
  contains: (other: unknown) => boolean
  querySelectorAll: (selector: string) => ArrayLike<Element>
  getAttribute: (name: string) => string | null
}
type Listener = (event: { key?: string; target?: unknown; relatedTarget?: unknown; stopPropagation?: () => void }) => void
type Target = {
  addEventListener: (type: string, listener: Listener, capture?: boolean) => void
  removeEventListener: (type: string, listener: Listener, capture?: boolean) => void
}
type Doc = Target & { activeElement: Element | null; body: unknown }
const globals = () => globalThis as unknown as { document?: Doc; window?: Target }

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Web behavior of a popover, menu or tooltip while open:
 * - Escape closes it, and a press outside it (and its trigger) closes it
 *   without stopping that press: the button you clicked still works. Only the
 *   overlay on top reacts, so nested ones close one at a time.
 * - Focus moves into it once it is placed, and back to the trigger when it
 *   closes, if focus was inside it.
 * - Resizing the window or scrolling any container repositions it.
 */
export const useFloatingBehavior = ({
  open,
  ready,
  onClose,
  content,
  trigger,
  initialFocus,
  closeOnFocusOut,
  interactive,
  onReposition,
}: FloatingOptions): void => {
  const id = useId()
  const latest = useRef({ onClose, onReposition })
  useEffect(() => {
    latest.current = { onClose, onReposition }
  })

  // Escape, presses outside, focus leaving, resize and scroll.
  useEffect(() => {
    const { document, window } = globals()
    if (!open || !document) return
    pushOverlay(id, !interactive)
    const inside = (target: unknown) =>
      Boolean((content.current as Element | null)?.contains(target) || (trigger.current as Element | null)?.contains(target))

    const onKeyDown: Listener = (event) => {
      if (event.key === 'Escape' && isTopOverlay(id)) {
        event.stopPropagation?.()
        latest.current.onClose()
      }
    }
    const onPointerDown: Listener = (event) => {
      // A tooltip hides on any press, its trigger's included.
      if (!interactive) latest.current.onClose()
      else if (isTopInteractive(id) && !inside(event.target)) latest.current.onClose()
    }
    const onFocusOut: Listener = (event) => {
      // relatedTarget is where focus goes; null when it leaves the page.
      if (closeOnFocusOut && event.relatedTarget && !inside(event.relatedTarget)) latest.current.onClose()
    }
    let frame = 0
    const reposition = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => latest.current.onReposition())
    }

    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('focusout', onFocusOut, true)
    window?.addEventListener('resize', reposition)
    document.addEventListener('scroll', reposition, true)
    return () => {
      removeOverlay(id)
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('focusout', onFocusOut, true)
      window?.removeEventListener('resize', reposition)
      document.removeEventListener('scroll', reposition, true)
    }
  }, [open, id, content, trigger, closeOnFocusOut, interactive])

  // Focus in when placed; back to the trigger on close if it was inside.
  useEffect(() => {
    const { document } = globals()
    const container = content.current as Element | null
    const opener = trigger.current as Element | null
    if (!open || !ready || !document || !container || initialFocus === 'none') return
    // 'first': the checked item if there is one (a Select's value), else the first enabled one.
    const items = Array.from(container.querySelectorAll(FOCUSABLE)).filter((item) => item.getAttribute('aria-disabled') !== 'true')
    const first = items.find((item) => item.getAttribute('aria-checked') === 'true') ?? items[0]
    // An item scrolls into view in a long list; the container never scrolls the page.
    if (initialFocus === 'first' && first) first.focus()
    else container.focus({ preventScroll: true })
    return () => {
      const active = document.activeElement
      if (!active || active === document.body || container.contains(active)) {
        opener?.focus({ preventScroll: true })
      }
    }
  }, [open, ready, content, trigger, initialFocus])
}
