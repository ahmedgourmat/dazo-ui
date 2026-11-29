import { useCallback, useEffect, useId, useMemo, useRef, useState, type JSX } from 'react'
import {
  AccessibilityInfo,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { Backdrop } from '../Overlay/backdrop'
import { mergeRefs } from '../Overlay/merge-refs'
import { useModalBehavior } from '../Overlay/modal'
import { Motion, type MotionFrom } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { nextFrame, usePresence } from '../Overlay/presence'
import { DragFrame } from './drag-frame'
import type { SheetProps } from './sheet.type'

type Side = NonNullable<SheetProps['side']>

/** Where it starts when it slides in: just past its edge. */
const slideFrom = (side: Side): MotionFrom => {
  if (Platform.OS === 'web') {
    // A percentage of the panel itself (CSS).
    return side === 'bottom' ? { translateY: '100%' } : side === 'top' ? { translateY: '-100%' } : side === 'left' ? { translateX: '-100%' } : { translateX: '100%' }
  }
  // iOS and Android animate in pixels: the window's size is always far enough.
  const { width, height } = Dimensions.get('window')
  return side === 'bottom' ? { translateY: height } : side === 'top' ? { translateY: -height } : side === 'left' ? { translateX: -width } : { translateX: width }
}

const EDGES: Record<Side, ViewStyle> = {
  bottom: { left: 0, right: 0, bottom: 0 },
  top: { left: 0, right: 0, top: 0 },
  left: { top: 0, bottom: 0, left: 0 },
  right: { top: 0, bottom: 0, right: 0 },
}

/**
 * A panel that slides in from an edge, drawn in the nearest OverlayHost (it
 * throws without one). The app picks the edge with `side`. It behaves like a
 * Dialog: modal, focus kept inside on the web, Escape and Back close it.
 */
export const Sheet = ({
  ref,
  testID,
  open,
  onOpenChange,
  side: sideProp = 'bottom',
  title,
  accessibilityLabel,
  description,
  children,
  snapPoints,
  size = 320,
  dismissible = true,
  style,
  titleStyle,
  descriptionStyle,
  ...commonProps
}: SheetProps): JSX.Element | null => {
  const host = useOverlayHost('Sheet')
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.slow
  const { mounted, visible } = usePresence(open, duration)
  const panel = useRef<View>(null)
  const titleId = useId()
  const descriptionId = useId()
  // While it closes, it keeps the layout it was open with: apps often clear
  // the state that picks the side or the snap points as they close the sheet.
  const [opened, setOpened] = useState({ side: sideProp ?? 'bottom', snapPoints })
  useEffect(() => {
    if (open) return nextFrame(() => setOpened({ side: sideProp ?? 'bottom', snapPoints }))
  }, [open, sideProp, snapPoints])
  const side: Side = open ? (sideProp ?? 'bottom') : opened.side
  const shownSnapPoints = open ? snapPoints : opened.snapPoints
  const vertical = side === 'bottom' || side === 'top'

  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  useModalBehavior({ open, onClose: close, host, panel })

  useEffect(() => {
    const name = title ?? accessibilityLabel
    if (open && Platform.OS !== 'web' && name) {
      AccessibilityInfo.announceForAccessibility(description ? `${name}. ${description}` : name)
    }
  }, [open, title, accessibilityLabel, description])

  // Snap points are fractions of the host's height, which is only known after layout.
  const [hostHeight, setHostHeight] = useState(0)
  const [panelHeight, setPanelHeight] = useState(0)
  const [snap, setSnap] = useState(0)
  // It opens at the first snap point again: reset once it has finished closing.
  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setSnap(0), duration)
    return () => clearTimeout(timer)
  }, [open, duration])
  const heights = useMemo(
    () => (vertical && shownSnapPoints?.length && hostHeight > 0 ? shownSnapPoints.map((point) => point * hostHeight) : null),
    [vertical, shownSnapPoints, hostHeight],
  )

  // A drag ends (iOS, Android): close it, or move to the snap point nearest to where it was let go.
  const onDragEnd = useCallback((distance: number) => {
    const current = heights ? heights[snap] : panelHeight
    const target = current - distance
    const smallest = heights ? heights[0] : panelHeight
    if (dismissible && target < smallest * 0.6) {
      close()
      return
    }
    if (heights) {
      const nearest = heights.reduce((best, height, index) => (Math.abs(height - target) < Math.abs(heights[best] - target) ? index : best), 0)
      setSnap(nearest)
    }
  }, [heights, snap, panelHeight, dismissible, close])

  if (!mounted) return null

  const radius = theme.radius.xl
  const corners: ViewStyle =
    side === 'bottom' ? { borderTopLeftRadius: radius, borderTopRightRadius: radius }
      : side === 'top' ? { borderBottomLeftRadius: radius, borderBottomRightRadius: radius }
        : side === 'left' ? { borderTopRightRadius: radius, borderBottomRightRadius: radius }
          : { borderTopLeftRadius: radius, borderBottomLeftRadius: radius }

  return (
    <Portal>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' && side === 'bottom' ? 'padding' : undefined}
        pointerEvents='box-none'
        onLayout={(event) => setHostHeight(event.nativeEvent.layout.height)}
        style={StyleSheet.absoluteFill}
      >
        <Backdrop visible={visible} duration={duration} onPress={dismissible ? close : undefined} />
        <Motion
          visible={visible}
          from={slideFrom(side)}
          duration={duration}
          easing={theme.motion.easing.standard}
          pointerEvents='box-none'
          style={[styles.edge, EDGES[side], vertical ? styles.fullWidth : { width: size, maxWidth: '90%' }]}
        >
          <DragFrame
            ref={mergeRefs(panel, ref)}
            side={side}
            draggable={vertical && dismissible}
            onDragEnd={onDragEnd}
            handleColor={colors.borderStrong}
            frameProps={{
              testID,
              onLayout: (event: { nativeEvent: { layout: { height: number } } }) => setPanelHeight(event.nativeEvent.layout.height),
              // React Native's types don't list every role and aria-* prop that
              // react-native-web passes on; iOS uses accessibilityViewIsModal.
              role: 'dialog',
              'aria-modal': true,
              ...(title ? { 'aria-labelledby': titleId } : { 'aria-label': accessibilityLabel }),
              ...(description ? { 'aria-describedby': descriptionId } : null),
              accessibilityViewIsModal: true,
              tabIndex: -1,
            }}
            style={[
              styles.panel,
              corners,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderWidth: theme.borderWidth.thin,
                padding: space[6],
                gap: space[4],
              },
              vertical ? (heights ? { height: heights[snap] } : styles.fitContent) : styles.fullHeight,
              theme.shadow.xl,
              commonStyles,
              style,
            ]}
          >
            {title || description ? (
              <View style={{ gap: space[1.5] }}>
                {title ? (
                  <Text
                    nativeID={titleId}
                    role='heading'
                    style={[
                      {
                        color: colors.foreground,
                        fontSize: theme.fontSize.lg,
                        lineHeight: theme.leading.lg,
                        fontFamily: theme.fontFamily.semibold,
                        fontWeight: theme.fontWeight.semibold,
                      },
                      titleStyle,
                    ]}
                  >
                    {title}
                  </Text>
                ) : null}
                {description ? (
                  <Text
                    nativeID={descriptionId}
                    style={[
                      {
                        color: colors.foregroundMuted,
                        fontSize: theme.fontSize.sm,
                        lineHeight: theme.leading.sm,
                        fontFamily: theme.fontFamily.regular,
                      },
                      descriptionStyle,
                    ]}
                  >
                    {description}
                  </Text>
                ) : null}
              </View>
            ) : null}
            {children ? <ScrollView style={styles.body}>{children}</ScrollView> : null}
          </DragFrame>
        </Motion>
      </KeyboardAvoidingView>
    </Portal>
  )
}

const styles = StyleSheet.create({
  edge: {
    position: 'absolute',
  },
  fullWidth: {
    width: '100%',
  },
  panel: {
    // The panel takes focus when it opens (so its title is read); no ring for that.
    outlineStyle: 'none',
  } as unknown as ViewStyle,
  fitContent: {
    maxHeight: '90%',
  },
  fullHeight: {
    height: '100%',
  },
  body: {
    flexShrink: 1,
  },
})
