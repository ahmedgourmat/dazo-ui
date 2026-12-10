import { useMemo, useState, type JSX } from 'react'
import { Animated, PanResponder, StyleSheet, View } from 'react-native'
import type { DragFrameProps } from './drag-frame.type'
export type { DragFrameProps }

/**
 * iOS and Android: the sheet's panel, which follows a drag on its handle. It
 * only moves toward closing while dragging; a drag the other way picks a
 * taller snap point when released. The web build uses drag-frame.web.tsx.
 */
export const DragFrame = ({ ref, side, draggable, onDragEnd, handleColor, frameProps, style, children }: DragFrameProps): JSX.Element => {
  const [offset] = useState(() => new Animated.Value(0))
  // +1 when dragging down closes (bottom sheet), -1 when dragging up closes (top sheet).
  const direction = side === 'top' ? -1 : 1
  const responder = useMemo(
    () =>
      PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 4,
      onPanResponderMove: (_, gesture) => offset.setValue(Math.max(0, gesture.dy * direction) * direction),
      onPanResponderRelease: (_, gesture) => {
        onDragEnd(gesture.dy * direction)
        Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start()
      },
      onPanResponderTerminate: () => Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start(),
    }),
    [direction, offset, onDragEnd],
  )

  const handle = draggable ? (
    <View {...responder.panHandlers} aria-hidden style={styles.handleArea}>
      <View style={[styles.handle, { backgroundColor: handleColor }]} />
    </View>
  ) : null

  return (
    <Animated.View ref={ref as never} {...frameProps} style={[style, { transform: [{ translateY: offset }] }]}>
      {side !== 'top' ? handle : null}
      {children}
      {side === 'top' ? handle : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  // A tall enough strip to grab, around a small bar.
  handleArea: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: -8,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
})
