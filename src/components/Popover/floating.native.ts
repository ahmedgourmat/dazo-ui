import { useEffect, useRef } from 'react'
import { BackHandler, Dimensions } from 'react-native'
import type { FloatingOptions } from './floating.type'
export type { FloatingOptions }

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
