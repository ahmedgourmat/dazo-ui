import type { ReactNode } from 'react'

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
