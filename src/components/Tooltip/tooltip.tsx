import { useCallback, useEffect, useId, useRef, type JSX } from 'react'
import { Platform, StyleSheet, Text } from 'react-native'
import { useControllableState } from '../../hooks/controllable'
import { useTheme } from '../../providers'
import { FloatingContent } from '../Popover/floating-content'
import { asTrigger } from '../Popover/trigger'
import { useTooltipTrigger } from './tooltip-trigger'
import type { TooltipProps } from './tooltip.type'

/** Moving from one tooltip's trigger to the next within this time shows the next at once, ms. */
const SKIP_DELAY = 300
/** Time to move the pointer from the trigger onto the tooltip, ms. */
const LEAVE_GRACE = 100
/** iOS and Android: how long a long-press tooltip stays, ms. */
const TOUCH_DURATION = 1500

let lastHidden = 0

/** Shows or hides after a wait; a new call replaces the pending one. */
const useSchedule = (setOpen: (open: boolean) => void) => {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return useCallback(
    (next: boolean, wait: number) => {
      clearTimeout(timer.current)
      if (wait <= 0) setOpen(next)
      else timer.current = setTimeout(() => setOpen(next), wait)
    },
    [setOpen],
  )
}

/**
 * A short label for a control, mostly icon buttons, drawn in the nearest
 * OverlayHost (it throws without one). On the web it shows after the pointer
 * rests on the trigger, or at once on keyboard focus; it stays while you hover
 * it and hides on Escape, as WCAG 1.4.13 asks. On iOS and Android a long press
 * shows it for a moment, and screen readers read it as the trigger's hint.
 * It is never interactive: put actions in a Popover.
 */
export const Tooltip = ({
  ref,
  testID,
  children,
  content,
  placement = 'top',
  delay = 500,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  style,
}: TooltipProps): JSX.Element => {
  const theme = useTheme()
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

  // iOS and Android: a long press shows it for a moment.
  const showForAMoment = useCallback(() => {
    setOpen(true)
    schedule(false, TOUCH_DURATION)
  }, [setOpen, schedule])

  const native = Platform.OS !== 'web'
  // The tooltip's text describes the trigger; its name stays its own label.
  const description = native ? { accessibilityHint: content } : { 'aria-describedby': open ? tooltipId : undefined }

  return (
    <>
      {asTrigger(children, triggerRef, { onLongPress: native && !disabled ? showForAMoment : undefined }, description)}
      <FloatingContent
        ref={ref}
        testID={testID}
        component='Tooltip'
        open={open}
        onClose={hide}
        triggerRef={triggerRef}
        placement={placement}
        offset={6}
        role='tooltip'
        nativeID={tooltipId}
        initialFocus='none'
        interactive={false}
        // Hovering the tooltip itself keeps it (web).
        onHoverChange={(hovered) => schedule(hovered, hovered ? 0 : LEAVE_GRACE)}
        surfaceStyle={{
          backgroundColor: theme.colors.surfaceInverse,
          borderRadius: theme.radius.sm,
          paddingHorizontal: theme.space[2],
          paddingVertical: theme.space[1],
        }}
        style={[styles.bubble, style]}
      >
        <Text
          style={{
            color: theme.colors.background,
            fontFamily: theme.fontFamily.regular,
            fontSize: theme.fontSize.xs,
            lineHeight: theme.leading.xs,
          }}
        >
          {content}
        </Text>
      </FloatingContent>
    </>
  )
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: 240,
  },
})
