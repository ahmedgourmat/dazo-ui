import { useCallback, useId, useRef, type JSX } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { FloatingContent } from './floating-content'
import type { PopoverProps } from './popover.type'
import { asTrigger } from './trigger'

/**
 * A panel anchored to the element that opens it, drawn in the nearest
 * OverlayHost (it throws without one). It stays next to its trigger, flips and
 * shifts to stay inside the host, and closes on Escape, Back or a press
 * outside it. Not modal: the rest of the screen stays readable.
 */
export const Popover = ({
  ref,
  testID,
  trigger,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  offset = 6,
  matchTriggerWidth = false,
  maxHeight,
  accessibilityLabel,
  style,
}: PopoverProps): JSX.Element => {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange)
  const triggerRef = useRef<unknown>(null)
  const contentId = useId()
  const close = useCallback(() => setOpen(false), [setOpen])

  return (
    <>
      {asTrigger(trigger, triggerRef, { onPress: () => setOpen(!open) }, {
        'aria-expanded': open,
        'aria-haspopup': 'dialog',
        'aria-controls': open ? contentId : undefined,
      })}
      <FloatingContent
        ref={ref}
        testID={testID}
        component='Popover'
        open={open}
        onClose={close}
        triggerRef={triggerRef}
        placement={placement}
        offset={offset}
        matchTriggerWidth={matchTriggerWidth}
        maxHeight={maxHeight}
        role='dialog'
        accessibilityLabel={accessibilityLabel}
        nativeID={contentId}
        initialFocus='content'
        style={style}
      >
        {children}
      </FloatingContent>
    </>
  )
}
