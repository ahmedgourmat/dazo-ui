import { useEffect, useId, useRef, type RefObject } from 'react'
import { isTopInteractive, isTopOverlay, pushOverlay, removeOverlay } from './escape-stack'
import type { OverlayHostState } from './overlay.context'

type ModalOptions = {
  open: boolean
  /** Called by Escape. */
  onClose: () => void
  host: OverlayHostState
  /** The panel (dialog, sheet): focus moves into it and stays there. */
  panel: RefObject<unknown>
}

// The library is built without DOM types, since it also runs on iOS and Android.
type Element = {
  focus: (options?: { preventScroll?: boolean }) => void
  contains: (other: unknown) => boolean
  querySelectorAll: (selector: string) => ArrayLike<Element>
  getAttribute: (name: string) => string | null
}
type KeyEvent = { key: string; shiftKey: boolean; preventDefault: () => void; stopPropagation: () => void }
type Doc = {
  activeElement: Element | null
  body: { style: { overflow: string } }
  addEventListener: (type: 'keydown', listener: (event: KeyEvent) => void, capture: boolean) => void
  removeEventListener: (type: 'keydown', listener: (event: KeyEvent) => void, capture: boolean) => void
}
const doc = (): Doc | undefined => (globalThis as unknown as { document?: Doc }).document

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const focusables = (panel: Element): Element[] =>
  Array.from(panel.querySelectorAll(FOCUSABLE)).filter((element) => element.getAttribute('aria-hidden') !== 'true')

let locks = 0
let previousOverflow = ''

/** Keeps the page behind an open overlay from scrolling. Counted, so nested overlays work. */
export const useScrollLock = (active: boolean): void => {
  useEffect(() => {
    const document = doc()
    if (!active || !document) return
    if (locks++ === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    return () => {
      if (--locks === 0) document.body.style.overflow = previousOverflow
    }
  }, [active])
}

/**
 * What every modal overlay does while open (web):
 * - the host hides the content behind it from screen readers;
 * - focus moves to the panel (so its title and description are read), Tab
 *   stays inside it, and focus returns to where it was when it closes;
 * - Escape closes it. Only the overlay opened last reacts to keys.
 */
export const useModalBehavior = ({ open, onClose, host, panel }: ModalOptions): void => {
  const id = useId()
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const document = doc()
    if (!open || !document) return
    host.setModal(id, true)
    pushOverlay(id)
    const previous = document.activeElement
    const container = panel.current as Element | null
    container?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyEvent) => {
      if (!container) return
      if (event.key === 'Escape') {
        if (!isTopOverlay(id)) return
        event.stopPropagation()
        close.current()
        return
      }
      // A tooltip on top doesn't stop Tab from staying inside.
      if (event.key !== 'Tab' || !isTopInteractive(id)) return
      const items = focusables(container)
      const active = document.activeElement
      if (items.length === 0) {
        event.preventDefault()
        container.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const inside = active !== null && container.contains(active)
      if (event.shiftKey && (active === first || active === container || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)

    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      removeOverlay(id)
      host.setModal(id, false)
      previous?.focus({ preventScroll: true })
    }
  }, [open, host, id, panel])
}
