import type { StyleProp, ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

export type CaretProps = {
  /** Blink (default), or stay on: with reduced motion. */
  blink: boolean
  style?: StyleProp<ViewStyle>
}
