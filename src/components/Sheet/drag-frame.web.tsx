import type { JSX } from 'react'
import { View } from 'react-native'
import type { DragFrameProps } from './drag-frame.type'

export type { DragFrameProps }

/**
 * Web: the sheet's panel without dragging (Escape, the keyboard and the
 * backdrop close it), so the web bundle doesn't include Animated.
 */
export const DragFrame = ({ ref, frameProps, style, children }: DragFrameProps): JSX.Element => (
  <View ref={ref} {...frameProps} style={style}>
    {children}
  </View>
)
