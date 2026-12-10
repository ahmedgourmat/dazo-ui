import { useContext, type JSX } from 'react'
import { Animated } from 'react-native'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { usePulse } from './pulse'
import { skeletonColor } from './skeleton-color'
import { SkeletonContext } from './skeleton.context'
import type { SkeletonBoxProps } from './skeleton-box.type'
export type { SkeletonBoxProps }

export { HIDDEN_TEXT, skeletonColor } from './skeleton-color'

/**
 * The shape every placeholder is drawn with: the component's own layout
 * styles, filled with the skeleton color, pulsing gently. Hidden from screen
 * readers; the `<Skeleton>` around it announces that the content is loading.
 *
 * iOS and Android: the pulse is an Animated opacity, shared by every
 * placeholder in a `<Skeleton>`. The web uses skeleton-box.web.tsx, a CSS
 * animation, so web bundles don't load Animated (#105).
 */
export const SkeletonBox = ({ ref, style, children, testID }: SkeletonBoxProps): JSX.Element => {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const shared = useContext(SkeletonContext).pulse
  // A placeholder outside a <Skeleton> wrapper (or a standalone block) pulses on its own.
  const own = usePulse(!reduceMotion && !shared)
  const pulse = shared ?? own

  return (
    <Animated.View
      ref={ref}
      testID={testID}
      aria-hidden
      style={[
        style,
        // After `style`, so the component's own colors and borders never show through.
        { backgroundColor: skeletonColor(theme), borderColor: 'transparent' },
        !reduceMotion && pulse && { opacity: pulse },
      ]}
    >
      {children}
    </Animated.View>
  )
}
