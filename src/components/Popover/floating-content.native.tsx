import { useCallback, useEffect, useRef, useState, type JSX, type ReactNode, type Ref, type RefObject } from 'react'
import { I18nManager, Platform, Pressable, ScrollView, StyleSheet, type StyleProp, type View, type ViewStyle } from 'react-native'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import type { HostHandle } from '../../styles/style.types'
import { mergeRefs } from '../Overlay/merge-refs'
import { Motion } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { usePresence } from '../Overlay/presence'
import { useFloatingBehavior } from './floating'
import { useKeyboardTop } from './keyboard-top'
import { inWindow, measureRelative } from './measure'
import { computePosition, type Placement, type Rect, type Size } from './position'

export type FloatingContentProps = {
  ref?: Ref<HostHandle>
  testID?: string
  /** The component name for the "needs an OverlayHost" error. */
  component: string
  open: boolean
  onClose: () => void
  /** The element it is anchored to. */
  triggerRef: RefObject<unknown>
  placement: Placement
  /** Gap between the trigger and the content, px. */
  offset: number
  /** As wide as the trigger (Select, Combobox). */
  matchTriggerWidth?: boolean
  /** The content scrolls past this height (and never grows past the room it has). */
  maxHeight?: number
  /**
   * The content's full height, when it is known: a list that scrolls itself
   * (Combobox's FlatList, with rows of a fixed height). The content is then
   * not wrapped in a ScrollView, which can't hold a virtualized list.
   */
  listHeight?: number
  /** iOS and Android: stay above the on-screen keyboard (it opens from a text field). */
  avoidKeyboard?: boolean
  /** Accessibility: the content's role and name, and the id the trigger points to. */
  role: string
  accessibilityLabel?: string
  nativeID?: string
  /** Web: where focus goes when it opens. */
  initialFocus: 'content' | 'first' | 'none'
  /** Web: close when focus leaves it and its trigger (menus). */
  closeOnFocusOut?: boolean
  /** Tooltips: not pressable, not focusable, no outside-press layer. */
  interactive?: boolean
  /** Web, tooltips: the pointer moved onto or off the content (it stays open while hovered). */
  onHoverChange?: (hovered: boolean) => void
  /** The surface's look; the default is the raised popover surface. */
  surfaceStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

/** Space kept free along the host's edges. */
const MARGIN = 8

/**
 * The floating part of Popover, Menu, Tooltip and Select: measured next to its
 * trigger inside the nearest OverlayHost, flipped and shifted to fit, hidden
 * until it is placed (no jump), and animated in and out.
 */
export const FloatingContent = ({
  ref,
  testID,
  component,
  open,
  onClose,
  triggerRef,
  placement,
  offset,
  matchTriggerWidth = false,
  maxHeight,
  listHeight,
  avoidKeyboard = false,
  role,
  accessibilityLabel,
  nativeID,
  initialFocus,
  closeOnFocusOut = false,
  interactive = true,
  onHoverChange,
  surfaceStyle,
  style,
  children,
}: FloatingContentProps): JSX.Element | null => {
  const host = useOverlayHost(component)
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.fast
  const { mounted, visible } = usePresence(open, duration)
  const content = useRef<View>(null)

  // Where the trigger is (relative to the host) and the content's own size.
  const [measured, setMeasured] = useState<{ anchor: Rect; host: Size; top: number } | null>(null)
  const [width, setWidth] = useState<number | null>(null)
  const [height, setHeight] = useState<number | null>(null)

  const layer = host.layer
  const measure = useCallback(() => {
    void measureRelative(triggerRef.current, layer).then((result) => {
      if (result) setMeasured(result)
    })
    // Its own size, in case layout events don't arrive (react-native-web needs
    // ResizeObserver for them). onLayout and onContentSizeChange refine it.
    void inWindow(content.current).then((size) => {
      if (!size) return
      setWidth((current) => current ?? size.width)
      setHeight((current) => current ?? size.height)
    })
  }, [triggerRef, layer])

  useEffect(() => {
    if (open) measure()
  }, [open, measure])

  const keyboardTop = useKeyboardTop(avoidKeyboard)
  const contentWidth = matchTriggerWidth && measured ? measured.anchor.width : width
  const naturalHeight = listHeight ?? height
  // The part of the host above the keyboard, while it is up.
  const room =
    measured && keyboardTop !== null
      ? { width: measured.host.width, height: Math.max(0, Math.min(measured.host.height, keyboardTop - measured.top)) }
      : measured?.host
  const position =
    measured && room && contentWidth !== null && naturalHeight !== null
      ? computePosition({
          anchor: measured.anchor,
          content: { width: contentWidth, height: maxHeight ? Math.min(naturalHeight, maxHeight) : naturalHeight },
          host: room,
          placement,
          offset,
          margin: MARGIN,
          rtl: I18nManager.isRTL,
        })
      : null

  // The trigger scrolled out of the host (web): there is nothing to point at any more.
  const anchorGone =
    measured !== null &&
    (measured.anchor.y + measured.anchor.height < 0 ||
      measured.anchor.y > measured.host.height ||
      measured.anchor.x + measured.anchor.width < 0 ||
      measured.anchor.x > measured.host.width)
  useEffect(() => {
    if (open && anchorGone) onClose()
  }, [open, anchorGone, onClose])

  useFloatingBehavior({
    open,
    ready: visible && position !== null,
    onClose,
    content,
    trigger: triggerRef,
    initialFocus,
    closeOnFocusOut,
    interactive,
    onReposition: measure,
  })

  if (!mounted) return null
  const { colors } = theme
  const border = theme.borderWidth.thin

  return (
    <Portal>
      {/* iOS and Android: a press anywhere else closes it (and goes no further). */}
      {interactive && Platform.OS !== 'web' ? (
        <Pressable testID={testID ? `${testID}-backdrop` : undefined} accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
      ) : null}
      <Motion
        ref={mergeRefs(content, ref as Ref<View>)}
        testID={testID}
        visible={visible && position !== null}
        from={{ opacity: 0, scale: 0.97 }}
        duration={duration}
        easing={theme.motion.easing.standard}
        // A tooltip can be hovered (web), never pressed.
        pointerEvents={interactive || (onHoverChange && Platform.OS === 'web') ? 'auto' : 'none'}
        {...(onHoverChange && Platform.OS === 'web'
          ? { onPointerEnter: () => onHoverChange(true), onPointerLeave: () => onHoverChange(false) }
          : null)}
        nativeID={nativeID}
        {...({ role, 'aria-label': accessibilityLabel, tabIndex: interactive ? -1 : undefined } as object)}
        onLayout={(event) => {
          // The natural width, unless we narrowed it to fit.
          if (!position?.maxWidth) setWidth(event.nativeEvent.layout.width)
        }}
        style={[
          styles.content,
          interactive ? [
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderWidth: border,
              borderRadius: theme.radius.lg,
            },
            theme.shadow.lg,
          ] : null,
          surfaceStyle,
          {
            left: position?.x ?? 0,
            top: position?.y ?? 0,
            ...(matchTriggerWidth && measured ? { width: measured.anchor.width } : null),
            ...(position?.maxWidth ? { maxWidth: position.maxWidth } : null),
            maxHeight: position?.maxHeight ?? maxHeight,
          },
          style,
        ]}
      >
        {listHeight !== undefined ? (
          children
        ) : (
          <ScrollView
            bounces={false}
            // The content's full height, before any max height: what it would need.
            onContentSizeChange={(_, contentHeight) => setHeight(contentHeight + 2 * border)}
            keyboardShouldPersistTaps='handled'
          >
            {children}
          </ScrollView>
        )}
      </Motion>
    </Portal>
  )
}

const styles = StyleSheet.create({
  content: {
    position: 'absolute',
    overflow: 'hidden',
    // Takes focus when it opens (web); no ring for that.
    outlineStyle: 'none',
  } as unknown as ViewStyle,
})
