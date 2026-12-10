// A type only: the web build must not load Animated (#105).
import { createContext, useContext, type Context } from 'react'
import type { Animated } from 'react-native'

export type SkeletonState = {
  /** True inside `<Skeleton loading>`: components draw their placeholder. */
  loading: boolean
  /** iOS and Android: the pulse every placeholder shares, or null when there is none. */
  pulse: Animated.Value | null
}

export const SkeletonContext: Context<SkeletonState> = createContext<SkeletonState>({ loading: false, pulse: null })

/**
 * True inside `<Skeleton loading>`. Every dazo-ui component already reacts to
 * it; use it to give your own components a placeholder too.
 */
export const useSkeleton = (): boolean => useContext(SkeletonContext).loading

/** One pulse cycle in ms. */
export const PULSE = 1600
