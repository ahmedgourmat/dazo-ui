import type { RefObject } from 'react'

export type FloatingOptions = {
  open: boolean
  /** Placed and shown: focus can move in (web). */
  ready: boolean
  onClose: () => void
  content: RefObject<unknown>
  trigger: RefObject<unknown>
  /** Web: where focus goes when it opens. */
  initialFocus: 'content' | 'first' | 'none'
  /** Web: close when focus leaves both the trigger and the content (menus: Tab). */
  closeOnFocusOut: boolean
  /** False for tooltips: they don't block presses or Tab for the overlay under them. */
  interactive: boolean
  /** Measure again: the window changed size or the page scrolled. */
  onReposition: () => void
}
