import { useEffect, useState, type JSX } from 'react'
import { Animated, Easing, type ViewStyle } from 'react-native'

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

/**
 * iOS and Android: the switch's thumb, slid with Animated on the native
 * thread; with reduced motion it jumps. The web uses switch-thumb.web.tsx, a
 * CSS transition, so web bundles don't load Animated (#105).
 */
export const SwitchThumb = ({ on, travel, style, reduceMotion, duration, easing }: SwitchThumbProps): JSX.Element => {
  const [position] = useState(() => new Animated.Value(on ? 1 : 0))
  useEffect(() => {
    if (reduceMotion) {
      position.setValue(on ? 1 : 0)
      return
    }
    const [x1, y1, x2, y2] = easing
    Animated.timing(position, {
      toValue: on ? 1 : 0,
      duration,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: true,
    }).start()
  }, [on, reduceMotion, position, duration, easing])

  return (
    <Animated.View
      style={[style, { transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }) }] }]}
    />
  )
}
