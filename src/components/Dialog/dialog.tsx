import { useCallback, useEffect, useId, useRef, type JSX } from 'react'
import {
  AccessibilityInfo,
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
import { Motion } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { usePresence } from '../Overlay/presence'
import type { DialogProps } from './dialog.type'

const WIDTHS = { sm: 400, md: 560, lg: 720 } as const

/**
 * A modal dialog, drawn in the nearest OverlayHost (it throws without one).
 * While open, the content behind it is hidden from screen readers, focus stays
 * inside it on the web, and Escape or Back closes it.
 */
export const Dialog = ({
  ref,
  testID,
  open,
  onOpenChange,
  title,
  description,
  children,
  actions,
  size = 'md',
  alert = false,
  style,
  titleStyle,
  descriptionStyle,
  ...commonProps
}: DialogProps): JSX.Element | null => {
  const host = useOverlayHost('Dialog')
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.normal
  const { mounted, visible } = usePresence(open, duration)
  const panel = useRef<View>(null)
  const titleId = useId()
  const descriptionId = useId()

  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  useModalBehavior({ open, onClose: close, host, panel })

  // iOS and Android have no aria-labelledby: say what opened.
  useEffect(() => {
    if (open && Platform.OS !== 'web') {
      AccessibilityInfo.announceForAccessibility(description ? `${title}. ${description}` : title)
    }
  }, [open, title, description])

  if (!mounted) return null

  return (
    <Portal>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        pointerEvents='box-none'
        style={[StyleSheet.absoluteFill, styles.layer, { padding: space[4] }]}
      >
        <Backdrop visible={visible} duration={duration} onPress={alert ? undefined : close} />
        <Motion
          ref={mergeRefs(panel, ref)}
          testID={testID}
          visible={visible}
          from={{ opacity: 0, scale: 0.96 }}
          duration={duration}
          easing={theme.motion.easing.standard}
          // React Native's types don't list every role and aria-* prop that
          // react-native-web passes on; iOS uses accessibilityViewIsModal.
          {...({
            role: alert ? 'alertdialog' : 'dialog',
            'aria-modal': true,
            'aria-labelledby': titleId,
            'aria-describedby': description ? descriptionId : undefined,
            accessibilityViewIsModal: true,
            tabIndex: -1,
          } as object)}
          style={[
            styles.panel,
            {
              maxWidth: WIDTHS[size],
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderWidth: theme.borderWidth.thin,
              borderRadius: theme.radius.lg,
              padding: space[6],
              gap: space[4],
            },
            theme.shadow.xl,
            commonStyles,
            style,
          ]}
        >
          <View style={{ gap: space[1.5] }}>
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
          {children ? <ScrollView style={styles.body}>{children}</ScrollView> : null}
          {actions ? <View style={[styles.actions, { gap: space[2] }]}>{actions}</View> : null}
        </Motion>
      </KeyboardAvoidingView>
    </Portal>
  )
}

const styles = StyleSheet.create({
  layer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    width: '100%',
    maxHeight: '100%',
    // The panel takes focus when it opens (so its title is read); no ring for that.
    outlineStyle: 'none',
  } as unknown as ViewStyle,
  body: {
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
})
