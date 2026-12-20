'use client'

import { createContext, useContext, type Context } from 'react'

export type SkeletonState = {
  /** True inside `<Skeleton loading>`: components draw their placeholder. */
  loading: boolean
  /** iOS and Android: the pulse every placeholder shares (an Animated.Value), or null when there is none. */
  pulse: object | null
}

export const SkeletonContext: Context<SkeletonState> = createContext<SkeletonState>({ loading: false, pulse: null })

/**
 * True inside `<Skeleton loading>`. Every dazo-ui component already reacts to
 * it; use it to give your own components a placeholder too.
 */
export const useSkeleton = (): boolean => useContext(SkeletonContext).loading

/** One pulse cycle in ms. */
export const PULSE = 1600
