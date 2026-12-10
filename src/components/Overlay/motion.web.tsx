import type { JSX } from 'react'
import { View, type ViewStyle } from 'react-native'
import { cssTransition } from '../../styles/interaction'
import type { MotionFrom, MotionProps } from './motion.type'

export type { MotionFrom, MotionProps }

// The same transform functions at rest and in `from`, so CSS can animate between them.
const transformOf = (from: MotionFrom, rest: boolean): ViewStyle['transform'] => [
  ...(from.translateX !== undefined ? [{ translateX: rest ? 0 : from.translateX }] : []),
  ...(from.translateY !== undefined ? [{ translateY: rest ? 0 : from.translateY }] : []),
  ...(from.scale !== undefined ? [{ scale: rest ? 1 : from.scale }] : []),
] as ViewStyle['transform']

/**
 * Web: animates between `from` and the resting state with a CSS transition.
 * No react-native-web Animated (it adds about 31 kB and needs a `global`).
 */
export const Motion = ({ ref, visible, from, duration, easing, style, children, ...rest }: MotionProps): JSX.Element => (
  <View
    ref={ref}
    {...rest}
    style={[
      style,
      { opacity: visible ? 1 : (from.opacity ?? 1), transform: transformOf(from, visible) },
      duration > 0 && cssTransition('opacity, transform', duration, easing),
    ]}
  >
    {children}
  </View>
)
