import { useState, type JSX, type Ref } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { toneColors } from '../../styles/color'
import type { ProgressProps } from './progress.type'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { ProgressBar } from './progress-bar'
import { UNKNOWN_SHARE } from './progress.constants'

const ProgressBase = ({
  ref,
  testID,
  value,
  max = 100,
  label,
  tone = 'neutral',
  size = 'md',
  style,
  ...commonProps
}: ProgressProps): JSX.Element => {
  const theme = useTheme()
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
  const known = value !== undefined
  const share = known ? Math.min(1, Math.max(0, value / (max || 1))) : UNKNOWN_SHARE

  // Unknown progress: the bar sweeps across the track, unless motion is reduced
  // (Animated on iOS and Android, CSS on the web: progress-bar.web.tsx).
  const web = Platform.OS === 'web'
  const moving = !known && !reduceMotion
  const [trackWidth, setTrackWidth] = useState(0)

  return (
    <View
      ref={ref as Ref<View>}
      testID={testID}
      // Without it, iOS and Android don't treat the bar as one element, so
      // VoiceOver and TalkBack never stop on it or read its value.
      accessible
      role='progressbar'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={known ? max : undefined}
      aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined}
      onLayout={web ? undefined : (event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          height: size === 'sm' ? 4 : 8,
          borderRadius: theme.radius.full,
          backgroundColor: theme.colors.secondary,
        },
        commonStyles,
        style,
      ]}
    >
      <ProgressBar
        share={share}
        known={known}
        moving={moving}
        trackWidth={trackWidth}
        style={[
          styles.bar,
          {
            // A percentage, so it is right before the first layout too.
            width: `${share * 100}%`,
            borderRadius: theme.radius.full,
            backgroundColor: toneColors(tone, theme).color,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
  },
})

// Inside <Skeleton loading>: the empty track.
const ProgressSkeleton = (props: ProgressProps): JSX.Element => {
  const theme = useTheme()
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  return (
    <SkeletonBox
      style={[
        styles.track,
        { height: props.size === 'sm' ? 4 : 8, borderRadius: theme.radius.full },
        commonStyles,
        props.style,
      ]}
    />
  )
}

export const Progress: (props: ProgressProps) => JSX.Element = withSkeleton(ProgressBase, ProgressSkeleton)
