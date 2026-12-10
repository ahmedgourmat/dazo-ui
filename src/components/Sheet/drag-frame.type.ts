import type { ReactNode, Ref } from 'react'
import type { StyleProp, View, ViewStyle } from 'react-native'
// Internal props, still typed with React Native's types while the components
// that pass them are shared. They switch to the Dazo types when those split.

export interface DragFrameProps {
  ref?: Ref<View>
  /** The edge the sheet is attached to; dragging away from the content's side closes it. */
  side: 'bottom' | 'top' | 'left' | 'right'
  /** Shows the handle and lets it be dragged (bottom and top sheets). */
  draggable: boolean
  /**
   * Called when a drag ends, with how far it went toward closing (px; negative
   * = away from closing). Keep it stable (useCallback): the gesture is rebuilt
   * when it changes.
   */
  onDragEnd: (distance: number) => void
  /** The handle's color. */
  handleColor: string
  /** Accessibility and test props for the panel (role, aria-*, testID, …). */
  frameProps?: object
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}
