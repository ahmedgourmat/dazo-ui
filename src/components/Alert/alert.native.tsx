import { useEffect, type JSX, type Ref } from 'react'
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useTheme } from '../../providers'
import { toneColors } from '../../styles/color'
import { focusRing, type InteractionState } from '../../styles/interaction'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { AlertProps } from './alert.type'
import { ToneIcon } from './tone-icon'

/**
 * A message that stays on the page. A calm neutral surface; the tone shows as
 * an icon and an accent bar on the leading edge, while the text stays in the
 * foreground colors, so every tone is readable in light and dark.
 */
const AlertBase = ({
  ref,
  testID,
  title,
  description,
  children,
  tone = 'neutral',
  action,
  onDismiss,
  icon,
  style,
  titleStyle,
  descriptionStyle,
  ...commonProps
}: AlertProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  useFocusVisibleTracking()

  // iOS has no live regions: say a danger alert out loud when it appears, as
  // role="alert" does on the web and the live region does on Android.
  useEffect(() => {
    if (tone === 'danger' && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(description ? `${title}. ${description}` : title)
    }
  }, [tone, title, description])

  return (
    <View
      ref={ref as Ref<View>}
      testID={testID}
      // Danger interrupts screen readers; the others wait for a pause.
      role={tone === 'danger' ? 'alert' : 'status'}
      accessibilityLiveRegion={tone === 'danger' ? 'assertive' : 'polite'}
      style={[
        styles.box,
        {
          gap: space[3],
          paddingVertical: space[3],
          paddingLeft: space[4],
          paddingRight: space[3],
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
          borderWidth: theme.borderWidth.thin,
          borderRadius: theme.radius.md,
        },
        commonStyles,
        style,
      ]}
    >
      <View aria-hidden style={[styles.accent, { backgroundColor: toneColors(tone, theme).color }]} />
      {icon === undefined ? <ToneIcon tone={tone} /> : icon}
      <View style={[styles.content, { gap: space[1] }]}>
        <Text
          style={[
            {
              color: colors.foreground,
              fontSize: theme.fontSize.sm,
              lineHeight: theme.leading.sm,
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
        {children}
        {action ? <View style={[styles.action, { marginTop: space[2] }]}>{action}</View> : null}
      </View>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          role='button'
          aria-label='Dismiss'
          hitSlop={12}
          style={({ hovered, focused }: InteractionState) => [
            styles.dismiss,
            { borderRadius: theme.radius.sm },
            hovered && { backgroundColor: colors.secondary },
            isFocusVisible(focused) && focusRing(theme),
          ]}
        >
          <Text aria-hidden style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm }}>{'✕'}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

// Inside <Skeleton loading>: the box, as high as its text.
const AlertSkeleton = (props: AlertProps): JSX.Element => {
  const theme = useTheme()
  const { space } = theme
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  const text = { fontSize: theme.fontSize.sm, lineHeight: theme.leading.sm }

  return (
    <SkeletonBox
      style={[
        styles.box,
        { gap: space[3], paddingVertical: space[3], paddingLeft: space[4], paddingRight: space[3], borderRadius: theme.radius.md },
        commonStyles,
        props.style,
      ]}
    >
      <View style={styles.iconSpace} />
      <View style={[styles.content, { gap: space[1] }]}>
        <Text style={[text, HIDDEN_TEXT]}>{props.title}</Text>
        {props.description ? <Text style={[text, HIDDEN_TEXT]}>{props.description}</Text> : null}
      </View>
    </SkeletonBox>
  )
}

export const Alert: (props: AlertProps) => JSX.Element = withSkeleton(AlertBase, AlertSkeleton)

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  iconSpace: {
    width: 20,
    height: 20,
  },
  content: {
    flex: 1,
  },
  action: {
    alignSelf: 'flex-start',
  },
  dismiss: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
