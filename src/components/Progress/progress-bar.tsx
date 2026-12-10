import { useEffect, useState, type JSX } from 'react'
import { Animated, Easing, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import { SWEEP, UNKNOWN_SHARE } from './progress.constants'

export type ProgressBarProps = {
  /** The share of the track the bar covers, 0 to 1. */
  share: number
  /** False: unknown progress, the bar sweeps (or stays centered with reduced motion). */
  known: boolean
  /** Unknown progress, and motion allowed. */
  moving: boolean
  /** The track's width, measured by Progress (iOS and Android). */
  trackWidth: number
  style: StyleProp<ViewStyle>
}

/**
 * iOS and Android: the filled bar. For unknown progress it sweeps across the
 * track with Animated, on the native thread. The web uses progress-bar.web.tsx,
 * a CSS animation, so web bundles don't load Animated (#105).
 */
export const ProgressBar = ({ share, known, moving, trackWidth, style }: ProgressBarProps): JSX.Element => {
  const [sweep] = useState(() => new Animated.Value(0))
  useEffect(() => {
    if (!moving) return
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: SWEEP,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    )
    loop.start()
    return () => {
      loop.stop()
      sweep.setValue(0)
    }
  }, [moving, sweep])

  const barWidth = trackWidth * share
  const position = known
    ? null
    : moving
      ? { transform: [{ translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-barWidth, trackWidth] }) }] }
      // Reduced motion: a still bar in the middle of the track.
      : styles.centered

  return <Animated.View style={[style, position]} />
}

const styles = StyleSheet.create({
  centered: {
    marginLeft: `${((1 - UNKNOWN_SHARE) / 2) * 100}%`,
  },
})
