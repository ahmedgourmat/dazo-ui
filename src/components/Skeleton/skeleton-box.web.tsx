import type { JSX } from 'react'
import { StyleSheet, View } from 'react-native'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import type { SkeletonBoxProps } from './skeleton-box.type'
import { skeletonColor } from './skeleton-color'
import { PULSE } from './skeleton.context'

export { HIDDEN_TEXT, skeletonColor } from './skeleton-color'
export type { SkeletonBoxProps } from './skeleton-box.type'

/**
 * Web: the placeholder shape, pulsing with a CSS animation. No Animated, which
 * would add about 31 kB to every web app that uses a component with a
 * skeleton (#105).
 */
export const SkeletonBox = ({ ref, style, children, testID }: SkeletonBoxProps): JSX.Element => {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()

  return (
    <View
      ref={ref}
      testID={testID}
      aria-hidden
      style={[
        style,
        // After `style`, so the component's own colors and borders never show through.
        { backgroundColor: skeletonColor(theme), borderColor: 'transparent' },
        !reduceMotion && styles.pulse,
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  // react-native-web turns these into a CSS animation. React Native's types don't list them.
  pulse: {
    animationKeyframes: [{ '0%': { opacity: 1 }, '50%': { opacity: 0.5 }, '100%': { opacity: 1 } }],
    animationDuration: `${PULSE}ms`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  } as object,
})
