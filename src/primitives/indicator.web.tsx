import type { JSX } from 'react'
import { StyleSheet, View } from 'react-native'
import { cssTransition } from '../styles/interaction'
import type { IndicatorProps } from './indicator.type'

export type { IndicatorLayout, IndicatorProps } from './indicator.type'

/**
 * Web: the bar or thumb under the selected tab or segment, moved with a CSS
 * transition (no Animated on the web). `layout.x` is measured from the
 * container's left edge (onLayout), in left-to-right and right-to-left pages
 * alike, so it is applied from the left.
 */
export const Indicator = ({ layout, duration, easing, style }: IndicatorProps): JSX.Element | null => {
  if (!layout) return null
  return (
    <View
      aria-hidden
      pointerEvents='none'
      style={[
        styles.base,
        style,
        { width: layout.width, transform: [{ translateX: layout.x }] },
        duration > 0 && cssTransition('transform, width', duration, easing),
      ]}
    />
  )
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    left: 0,
  },
})
