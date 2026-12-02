import { useEffect, useRef, type RefObject } from 'react'
import { BackHandler, Dimensions } from 'react-native'

export type FloatingOptions = {
  open: boolean
  /** Placed and shown: focus can move in (web). */
  ready: boolean
  onClose: () => void
  content: RefObject<unknown>
  trigger: RefObject<unknown>
  /** Web: where focus goes when it opens. */
  initialFocus: 'content' | 'first' | 'none'
  /** Web: close when focus leaves both the trigger and the content (menus: Tab). */
  closeOnFocusOut: boolean
  /** False for tooltips: they don't block presses or Tab for the overlay under them. */
  interactive: boolean
  /** Measure again: the window changed size or the page scrolled. */
  onReposition: () => void
}

/**
 * iOS and Android: Back closes it (the most recent Back listener wins, so the
 * top overlay closes first), and rotating the device repositions it. Presses
 * outside are caught by a transparent backdrop in Popover. The web build uses
 * floating.web.ts.
 */
export const useFloatingBehavior = ({ open, onClose, onReposition, interactive }: FloatingOptions): void => {
  const latest = useRef({ onClose, onReposition })
  useEffect(() => {
    latest.current = { onClose, onReposition }
  })

  useEffect(() => {
    if (!open) return
    // Tooltips leave Back to the screen (they hide on their own).
    const back = interactive
      ? BackHandler.addEventListener('hardwareBackPress', () => {
          latest.current.onClose()
          return true
        })
      : null
    const dimensions = Dimensions.addEventListener('change', () => latest.current.onReposition())
    return () => {
      back?.remove()
      dimensions.remove()
    }
  }, [open, interactive])
}
