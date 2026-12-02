import { useEffect, useRef, type RefObject } from 'react'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'

export type TooltipTriggerHandlers = {
  /** The pointer (a mouse or pen, not a finger) moved onto the trigger. */
  onEnter: () => void
  /** The pointer moved off it. */
  onLeave: () => void
  /** It got keyboard focus. */
  onFocus: () => void
  /** It lost focus, or was pressed. */
  onDismiss: () => void
}

// The library is built without DOM types, since it also runs on iOS and Android.
type PointerEvent = { pointerType?: string }
type Target = {
  addEventListener: (type: string, listener: (event: PointerEvent) => void) => void
  removeEventListener: (type: string, listener: (event: PointerEvent) => void) => void
}

/**
 * Web: shows a tooltip when the pointer rests on its trigger or the keyboard
 * focuses it, whatever element the trigger is: the listeners go on its DOM node.
 */
export const useTooltipTrigger = (trigger: RefObject<unknown>, handlers: TooltipTriggerHandlers, enabled: boolean): void => {
  const latest = useRef(handlers)
  useFocusVisibleTracking()
  useEffect(() => {
    latest.current = handlers
  })

  useEffect(() => {
    const element = trigger.current as Target | null
    if (!enabled || !element?.addEventListener) return
    // Touch shows no tooltip: a tap presses the button.
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') latest.current.onEnter()
    }
    const leave = () => latest.current.onLeave()
    // A click focuses the button too; only keyboard focus shows the tooltip.
    const focus = () => {
      if (isFocusVisible(true)) latest.current.onFocus()
    }
    const dismiss = () => latest.current.onDismiss()
    const listeners: Array<[string, (event: PointerEvent) => void]> = [
      ['pointerenter', enter],
      ['pointerleave', leave],
      ['focus', focus],
      ['blur', dismiss],
      ['pointerdown', dismiss],
    ]
    for (const [type, listener] of listeners) element.addEventListener(type, listener)
    return () => {
      for (const [type, listener] of listeners) element.removeEventListener(type, listener)
    }
  }, [trigger, enabled])
}
