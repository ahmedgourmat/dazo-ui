import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

/** How long a press must be held to count as a long press, as React Native's Pressable. */
const LONG_PRESS = 500

export type PressHandlers = {
  onClick?: (event: MouseEvent) => void
  onPointerDown?: (event: PointerEvent) => void
  onPointerUp?: () => void
  onPointerLeave?: () => void
  onPointerCancel?: () => void
}

/**
 * onPress and onLongPress as DOM handlers. A click (also Enter and Space on a
 * <button>) presses; holding the pointer down for 500ms long-presses instead.
 */
export const usePress = (onPress?: (event: MouseEvent) => void, onLongPress?: () => void): PressHandlers => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const longPressed = useRef(false)
  useEffect(() => () => clearTimeout(timer.current), [])

  // The click event goes on to onPress, so a router's link handler can cancel the navigation.
  if (!onLongPress) return { onClick: onPress && ((event) => onPress(event)) }
  const cancel = () => clearTimeout(timer.current)
  return {
    onPointerDown: (event) => {
      if (event.button !== 0) return
      longPressed.current = false
      cancel()
      timer.current = setTimeout(() => {
        longPressed.current = true
        onLongPress()
      }, LONG_PRESS)
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onClick: (event) => {
      // The click that ends a long press isn't also a press.
      if (longPressed.current) longPressed.current = false
      else onPress?.(event)
    },
  }
}

/**
 * Enter and Space for an element that isn't a <button> (a div with role
 * checkbox, radio or switch): both activate it, as React Native's Pressable
 * does on the web. Space doesn't scroll the page. Nothing while disabled.
 */
export const activateKeys = (onActivate: () => void, disabled = false): { onKeyDown?: (event: KeyboardEvent) => void } =>
  disabled
    ? {}
    : {
        onKeyDown: (event) => {
          if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return
          event.preventDefault()
          onActivate()
        },
      }
