import { useCallback, type JSX } from 'react'
import { StyleSheet, Text } from 'react-native'
import { useTheme } from '../../providers'
import { FloatingContent } from '../Popover/floating-content'
import { asTrigger } from '../Popover/trigger'
import { useTooltip } from './tooltip.logic'
import type { TooltipProps } from './tooltip.type'

/** How long a long-press tooltip stays, ms. */
const TOUCH_DURATION = 1500

/**
 * A short label for a control, mostly icon buttons, drawn in the nearest
 * OverlayHost (it throws without one). A long press shows it for a moment,
 * and screen readers read it as the trigger's hint. It is never interactive:
 * put actions in a Popover.
 */
export const Tooltip = ({
  ref,
  testID,
  children,
  content,
  placement = 'top',
  delay,
  open: openProp,
  defaultOpen,
  onOpenChange,
  disabled = false,
  style,
}: TooltipProps): JSX.Element => {
  const theme = useTheme()
  const { open, setOpen, schedule, hide, triggerRef, tooltipId } = useTooltip({ open: openProp, defaultOpen, onOpenChange, delay, disabled })

  // A long press shows it for a moment.
  const showForAMoment = useCallback(() => {
    setOpen(true)
    schedule(false, TOUCH_DURATION)
  }, [setOpen, schedule])

  return (
    <>
      {/* The tooltip's text describes the trigger; its name stays its own label. */}
      {asTrigger(children, triggerRef, { onLongPress: !disabled ? showForAMoment : undefined }, { accessibilityHint: content })}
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
