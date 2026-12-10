import type { Animated } from 'react-native'

/**
 * Web: placeholders pulse with a CSS animation (skeleton-box.web.tsx), so
 * there is no shared pulse, and no Animated in the web bundle (#105).
 */
export const usePulse: (enabled: boolean) => Animated.Value | null = () => null
