import { useState, type JSX } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import type { CollapseProps } from './collapse.type'

export type { CollapseProps } from './collapse.type'

/**
 * Web: content that opens and closes by animating its height with CSS. The
 * content keeps its natural height inside (and stays measured while closed),
 * so the height is always known. Closed, it is `visibility: hidden`: out of
 * the Tab order and the accessibility tree, after the closing transition.
 */
export const Collapse = ({ open, duration, easing, nativeID, accessibility, children }: CollapseProps): JSX.Element => {
  const [height, setHeight] = useState<number | null>(null)
  const animate = duration > 0 && height !== null
  const curve = `cubic-bezier(${easing.join(', ')})`

  return (
    <View
      nativeID={nativeID}
      {...accessibility}
      aria-hidden={!open}
      style={[
        styles.outer,
        {
          // Unknown height (the first layout): no limit while open.
          height: open ? (height ?? undefined) : 0,
          visibility: open ? 'visible' : 'hidden',
        } as ViewStyle,
        animate &&
          ({
            transitionProperty: 'height, visibility',
            transitionDuration: `${duration}ms, 0s`,
            transitionTimingFunction: `${curve}, linear`,
            // Visible at once when opening; hidden only once it has closed.
            transitionDelay: `0s, ${open ? 0 : duration}ms`,
          } as ViewStyle),
      ]}
    >
      <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  outer: {
    overflow: 'hidden',
  },
})
