import { useEffect, useState, type JSX } from 'react'
import { Animated } from 'react-native'
import type { CaretProps } from './caret.type'
export type { CaretProps }

/** Half a blink: on, then off. */
const BLINK = 500

/**
 * iOS and Android: the blinking caret in the cell being typed into, animated
 * on the native thread (Animated is part of React Native, so free here). It
 * starts visible each time it mounts: key it by the cell, so it restarts
 * after every key press, like a real caret. The web uses caret.web.tsx.
 */
export const Caret = ({ blink, style }: CaretProps): JSX.Element => {
  const [opacity] = useState(() => new Animated.Value(1))
  useEffect(() => {
    if (!blink) return
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 0, delay: BLINK, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 0, delay: BLINK, useNativeDriver: true }),
      ]),
    )
    loop.start()
    return () => {
      loop.stop()
      opacity.setValue(1)
    }
  }, [blink, opacity])

  return <Animated.View aria-hidden style={[style, { opacity }]} />
}
