import { useEffect, useRef, useState, type JSX } from 'react'
import { Animated, Easing, I18nManager, StyleSheet } from 'react-native'
import type { IndicatorLayout, IndicatorProps } from './indicator.type'
export type { IndicatorLayout, IndicatorProps }

/**
 * iOS and Android: the bar or thumb under the selected tab or segment, slid
 * with Animated. Width can't run on the native thread, so both values use the
 * JS driver: the move is short. It is anchored at the start edge, which
 * React Native puts on the right in right-to-left layouts, while onLayout's x
 * counts from the left: the offset converts one to the other.
 */
export const Indicator = ({ layout, containerWidth, duration, easing, style }: IndicatorProps): JSX.Element | null => {
  const [offset] = useState(() => new Animated.Value(0))
  const [width] = useState(() => new Animated.Value(0))
  // Hidden until first placed, so it never shows at 0 for a frame.
  const [shown] = useState(() => new Animated.Value(0))
  const placed = useRef(false)
  const x = layout?.x ?? null
  const size = layout?.width ?? null

  useEffect(() => {
    if (x === null || size === null) return
    const target = I18nManager.isRTL ? x + size - containerWidth : x
    if (!placed.current || duration === 0) {
      offset.setValue(target)
      width.setValue(size)
      shown.setValue(1)
      placed.current = true
      return
    }
    const [x1, y1, x2, y2] = easing
    const curve = Easing.bezier(x1, y1, x2, y2)
    const animation = Animated.parallel([
      Animated.timing(offset, { toValue: target, duration, easing: curve, useNativeDriver: false }),
      Animated.timing(width, { toValue: size, duration, easing: curve, useNativeDriver: false }),
    ])
    animation.start()
    return () => animation.stop()
  }, [x, size, containerWidth, duration, easing, offset, width, shown])

  if (!layout) return null
  return (
    <Animated.View
      aria-hidden
      pointerEvents='none'
      style={[styles.base, style, { width, transform: [{ translateX: offset }], opacity: shown }]}
    />
  )
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    start: 0,
  },
})
