import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'

/**
 * iOS and Android: the top edge of the on-screen keyboard in the window, or
 * null while it is hidden (or when `enabled` is false). Floating content that
 * opens from a text field (Combobox) stays above it. The web build uses
 * keyboard-top.web.ts.
 */
export const useKeyboardTop = (enabled: boolean): number | null => {
  // Already up when it mounts: the field had focus first. (react-native-web,
  // in tests, has no metrics.)
  const [top, setTop] = useState<number | null>(() =>
    enabled ? ((Keyboard as { metrics?: () => { screenY: number } | undefined }).metrics?.()?.screenY ?? null) : null,
  )

  useEffect(() => {
    if (!enabled) return
    // iOS announces the keyboard before it moves, Android only after.
    const ios = Platform.OS === 'ios'
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (event) =>
      setTop(event.endCoordinates.screenY),
    )
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setTop(null))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [enabled])

  return enabled ? top : null
}
