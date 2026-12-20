import { useState, type JSX, type ReactNode } from 'react'
import { Animated, PanResponder } from 'react-native'

/** How far a toast must be swiped to close it, in px. */
const DISTANCE = 80

/**
 * iOS and Android: swipe a toast sideways to close it. The web build uses
 * swipe.web.tsx (no swiping, no Animated in the web bundle); it has a dismiss
 * button and the keyboard instead.
 */
export const Swipeable = ({ onSwiped, children }: { onSwiped: () => void; children: ReactNode }): JSX.Element => {
  const [offset] = useState(() => new Animated.Value(0))
  const [responder] = useState(() =>
    PanResponder.create({
      // Only clearly sideways moves, so taps and scrolling still work.
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => offset.setValue(gesture.dx),
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dx) > DISTANCE) {
          Animated.timing(offset, { toValue: Math.sign(gesture.dx) * 500, duration: 150, useNativeDriver: true }).start(onSwiped)
        } else {
          Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start()
        }
      },
      onPanResponderTerminate: () => Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start(),
    }),
  )

  return (
    <Animated.View {...responder.panHandlers} style={{ transform: [{ translateX: offset }] }}>
      {children}
    </Animated.View>
  )
}
