import type { JSX } from 'react'
import { View } from 'react-native'
import { cssTransition } from '../../styles/interaction'
import type { SwitchThumbProps } from './switch-thumb.type'

export type { SwitchThumbProps } from './switch-thumb.type'

/** Web: the switch's thumb, slid with a CSS transition (no Animated, #105). */
export const SwitchThumb = ({ on, travel, style, reduceMotion, duration, easing }: SwitchThumbProps): JSX.Element => (
  <View
    style={[
      style,
      { transform: [{ translateX: on ? travel : 0 }] },
      !reduceMotion && cssTransition('transform', duration, easing),
    ]}
  />
)
