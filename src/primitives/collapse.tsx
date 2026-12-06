import { useEffect, useState, type JSX, type ReactNode } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

export type CollapseProps = {
  open: boolean
  /** ms; 0 jumps (reduced motion). */
  duration: number
  easing: readonly number[]
  /** The id of the content (what the header's aria-controls points to). */
  nativeID?: string
  /** Role and label of the content, e.g. a region labelled by its header. */
  accessibility?: object
  children: ReactNode
}

/**
 * iOS and Android: content that opens and closes by animating its height with
 * Animated. Height can't run on the native thread, so this uses the JS driver.
 * The content keeps its natural height inside (and stays measured while
 * closed), so the height follows it when it grows. Closed, screen readers skip it.
 */
export const Collapse = ({ open, duration, easing, nativeID, accessibility, children }: CollapseProps): JSX.Element => {
  const [height, setHeight] = useState<number | null>(null)
  const [progress] = useState(() => new Animated.Value(open ? 1 : 0))

  useEffect(() => {
    const [x1, y1, x2, y2] = easing
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: false,
    })
    animation.start()
    return () => animation.stop()
  }, [open, duration, easing, progress])

  // Unknown height (the first layout): no limit while open.
  const animatedHeight = height === null ? (open ? undefined : 0) : progress.interpolate({ inputRange: [0, 1], outputRange: [0, height] })

  return (
    <Animated.View
      nativeID={nativeID}
      {...accessibility}
      // Closed: VoiceOver (accessibilityElementsHidden) and TalkBack (no-hide-descendants) skip
      // it. aria-hidden says the same for React Native versions and renderers that read it.
      aria-hidden={!open}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={[styles.outer, { height: animatedHeight }]}
    >
      <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>{children}</View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  outer: {
    overflow: 'hidden',
  },
})
