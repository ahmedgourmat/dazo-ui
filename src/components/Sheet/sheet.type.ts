import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoTextStyle, HostHandle } from '../../styles/style.types'

export interface SheetProps extends Omit<CommonProps, 'children' | 'scrollable'> {
  /** The sheet's panel. */
  ref?: Ref<HostHandle>
  testID?: string
  /** Whether the sheet is shown. */
  open: boolean
  /** Called with false when the user closes it: Escape, Back (Android), the backdrop, or dragging it away. */
  onOpenChange: (open: boolean) => void
  /** The edge it slides in from: bottom (default) · top · left · right. */
  side?: 'bottom' | 'top' | 'left' | 'right'
  /** A heading at the top, and the sheet's name for screen readers. */
  title?: string
  /** The sheet's name for screen readers when it has no title. */
  accessibilityLabel?: string
  /** A sentence under the title, read by screen readers when it opens. */
  description?: string
  /** The content. It scrolls when it is taller than the sheet. */
  children?: ReactNode
  /**
   * Bottom and top sheets: the heights it can take, as fractions of the
   * OverlayHost's height, e.g. [0.5, 0.9]. It opens at the first one; drag the
   * handle (iOS, Android) to move between them. Without them it fits its
   * content, up to 90% of the host.
   */
  snapPoints?: number[]
  /** Left and right sheets: the width in px. Default 320 (at most 90% of the host). */
  size?: number
  /** Whether the backdrop and dragging close it. Escape and Back always do. Default true. */
  dismissible?: boolean
  titleStyle?: DazoStyleProp<DazoTextStyle>
  descriptionStyle?: DazoStyleProp<DazoTextStyle>
}
