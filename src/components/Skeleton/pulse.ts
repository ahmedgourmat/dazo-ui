import { useEffect, useState } from 'react'
import { Animated } from 'react-native'
import { PULSE } from './skeleton.context'

/**
 * An opacity that pulses between 1 and 0.5 while `enabled`, or null.
 * iOS and Android only: the web pulses with CSS, in pulse.web.ts and
 * skeleton-box.web.tsx, so web bundles don't load Animated.
 */
export const usePulse = (enabled: boolean): Animated.Value | null => {
  const [value] = useState(() => new Animated.Value(1))

  useEffect(() => {
    if (!enabled) return
    const half = { duration: PULSE / 2, useNativeDriver: true }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: 0.5, ...half }),
        Animated.timing(value, { toValue: 1, ...half }),
      ]),
    )
    loop.start()
    return () => {
      loop.stop()
      value.setValue(1)
    }
  }, [enabled, value])

  return enabled ? value : null
}
