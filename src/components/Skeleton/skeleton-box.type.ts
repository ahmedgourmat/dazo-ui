import type { ReactNode, Ref } from 'react'
import type { StyleProp, View, ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

export type SkeletonBoxProps = {
  ref?: Ref<View>
  style?: StyleProp<ViewStyle>
  /** Content that only gives the box its size, such as a label in a transparent color. */
  children?: ReactNode
  testID?: string
}
