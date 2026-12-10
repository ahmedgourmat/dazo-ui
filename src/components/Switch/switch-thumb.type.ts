import type { ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

export type SwitchThumbProps = {
  on: boolean
  /** How far the thumb moves from off to on, px. */
  travel: number
  /** The thumb's size, radius and color. */
  style: ViewStyle
  reduceMotion: boolean
  duration: number
  easing: readonly [number, number, number, number]
}
