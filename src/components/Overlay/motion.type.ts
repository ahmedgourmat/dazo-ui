import type { ReactNode, Ref } from 'react'
import type { StyleProp, View, ViewProps, ViewStyle } from 'react-native'
// MotionProps, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

/** Where the element starts (and ends when it leaves): its resting state is opacity 1, no offset, scale 1. */
export type MotionFrom = {
  opacity?: number
  scale?: number
  /** Pixels on iOS and Android; pixels or a percentage of the element ('100%') on the web. */
  translateX?: number | string
  translateY?: number | string
}
export interface MotionProps extends Omit<ViewProps, 'style'> {
  ref?: Ref<View>
  /** Drawn in its resting state when true, in `from` when false. */
  visible: boolean
  from: MotionFrom
  /** ms; 0 jumps without animating (reduced motion). */
  duration: number
  /** Cubic bézier points, e.g. theme.motion.easing.standard. */
  easing: readonly number[]
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}
