import { useEffect, useState, type JSX } from 'react'
import { Animated, Easing } from 'react-native'
import type { MotionFrom, MotionProps } from './motion.type'
export type { MotionFrom, MotionProps }

const pixels = (value: number | string | undefined): number => (typeof value === 'number' ? value : 0)

/**
 * iOS and Android: animates between `from` and the resting state with
 * Animated, on the native thread. The web build uses motion.web.tsx (a CSS
 * transition), so the web bundle never includes Animated.
 */
export const Motion = ({ ref, visible, from, duration, easing, style, children, ...rest }: MotionProps): JSX.Element => {
  const [progress] = useState(() => new Animated.Value(visible ? 1 : 0))

  useEffect(() => {
    const [x1, y1, x2, y2] = easing
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: true,
    })
    animation.start()
    return () => animation.stop()
  }, [visible, duration, easing, progress])

  const between = (start: number, end: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [start, end] })
  const transform = [
    ...(from.translateX !== undefined ? [{ translateX: between(pixels(from.translateX), 0) }] : []),
    ...(from.translateY !== undefined ? [{ translateY: between(pixels(from.translateY), 0) }] : []),
    ...(from.scale !== undefined ? [{ scale: between(from.scale, 1) }] : []),
  ]

  return (
    <Animated.View
      ref={ref as never}
      {...rest}
      style={[style, { opacity: from.opacity !== undefined ? between(from.opacity, 1) : 1, transform }]}
    >
      {children}
    </Animated.View>
  )
}
