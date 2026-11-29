import { useEffect, useId, useRef, type RefObject } from 'react'
import { BackHandler } from 'react-native'
import type { OverlayHostState } from './overlay.context'

type ModalOptions = {
  open: boolean
  /** Called by Back (Android), or Escape on the web. */
  onClose: () => void
  host: OverlayHostState
  /** The panel (dialog, sheet). Web: focus moves into it and stays there. */
  panel: RefObject<unknown>
}

/** iOS and Android don't scroll the page behind; only the web needs a lock. */
export const useScrollLock: (active: boolean) => void = () => {}

/**
 * What every modal overlay does while open (iOS and Android): the host hides
 * the content behind it from screen readers, and Back closes the top overlay.
 * React Native calls the most recent Back listener first, so only the overlay
 * opened last closes. The web build uses modal.web.ts.
 */
export const useModalBehavior = ({ open, onClose, host }: ModalOptions): void => {
  const id = useId()
  // The latest onClose, without re-subscribing (which would change the Back order).
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!open) return
    host.setModal(id, true)
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close.current()
      return true
    })
    return () => {
      host.setModal(id, false)
      subscription.remove()
    }
  }, [open, host, id])
}
