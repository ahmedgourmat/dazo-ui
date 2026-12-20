import { useCallback, useEffect, useId, useRef, type RefObject } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { useTooltipTrigger } from './tooltip-trigger'
import type { TooltipProps } from './tooltip.type'

/** Moving from one tooltip's trigger to the next within this time shows the next at once, ms. */
const SKIP_DELAY = 300
/** Time to move the pointer from the trigger onto the tooltip, ms. */
export const LEAVE_GRACE = 100

let lastHidden = 0

/** Shows or hides after a wait; a new call replaces the pending one. */
const useSchedule = (setOpen: (open: boolean) => void) => {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // React Native's clearTimeout takes no undefined, so check first.
  const cancel = useCallback(() => {
    if (timer.current !== undefined) clearTimeout(timer.current)
  }, [])
  useEffect(() => cancel, [cancel])
  return useCallback(
    (next: boolean, wait: number) => {
      cancel()
      if (wait <= 0) setOpen(next)
      else timer.current = setTimeout(() => setOpen(next), wait)
    },
    [cancel, setOpen],
  )
}

/** When a tooltip shows and hides, on both platforms. */
export const useTooltip = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delay = 500,
  disabled = false,
}: Pick<TooltipProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'delay' | 'disabled'>): {
  open: boolean
  setOpen: (open: boolean) => void
  /** Show (true) or hide (false) after `wait` ms. */
  schedule: (next: boolean, wait: number) => void
  hide: () => void
  triggerRef: RefObject<unknown>
  tooltipId: string
} => {
  const [openState, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange)
  const open = openState && !disabled
  const triggerRef = useRef<unknown>(null)
  const tooltipId = useId()
  const schedule = useSchedule(setOpen)
  const hide = useCallback(() => schedule(false, 0), [schedule])
  // When it hides (not when it mounts hidden): hovering the next trigger soon after shows that one at once.
  useEffect(() => {
    if (!open) return
    return () => {
      lastHidden = Date.now()
    }
  }, [open])

  useTooltipTrigger(
    triggerRef,
    {
      onEnter: () => schedule(true, Date.now() - lastHidden < SKIP_DELAY ? 0 : delay),
      onLeave: () => schedule(false, LEAVE_GRACE),
      onFocus: () => schedule(true, 0),
      onDismiss: hide,
    },
    !disabled,
  )

  return { open, setOpen, schedule, hide, triggerRef, tooltipId }
}
