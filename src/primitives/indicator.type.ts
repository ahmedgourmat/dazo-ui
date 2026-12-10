import type { StyleProp, ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

/** The selected item's box, from its onLayout: x from the container's left edge. */
export type IndicatorLayout = { x: number; width: number }
export type IndicatorProps = {
  /** Null until the selected item is measured (or when nothing is selected): nothing is drawn. */
  layout: IndicatorLayout | null
  /** The container's width, for right-to-left layouts on iOS and Android. */
  containerWidth: number
  /** ms; 0 jumps (reduced motion). */
  duration: number
  easing: readonly number[]
  /** Its look and vertical position: height, top or bottom, color, radius. */
  style?: StyleProp<ViewStyle>
}
