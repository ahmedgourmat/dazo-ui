import type { StyleProp, ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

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
