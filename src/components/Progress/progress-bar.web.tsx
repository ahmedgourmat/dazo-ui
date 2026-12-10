import type { JSX } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ProgressBarProps } from './progress-bar.type'
import { SWEEP, UNKNOWN_SHARE } from './progress.constants'

export type { ProgressBarProps } from './progress-bar.type'

/** Web: the filled bar; for unknown progress it sweeps with a CSS animation (no Animated, #105). */
export const ProgressBar = ({ known, moving, style }: ProgressBarProps): JSX.Element => (
  <View style={[style, known ? null : moving ? styles.sweep : styles.centered]} />
)

const styles = StyleSheet.create({
  // Reduced motion: a still bar in the middle of the track.
  centered: {
    marginLeft: `${((1 - UNKNOWN_SHARE) / 2) * 100}%`,
  },
  // react-native-web turns these into a CSS animation (as its own
  // ActivityIndicator does). React Native's types don't list them. The bar is
  // 40% of the track, so it starts just off the left edge (-100% of itself)
  // and ends just off the right edge (250% of itself).
  sweep: {
    // Inside keyframes react-native-web takes CSS transform strings, not React Native transform arrays.
    animationKeyframes: [{ '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(250%)' } }],
    animationDuration: `${SWEEP}ms`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  } as object,
})
