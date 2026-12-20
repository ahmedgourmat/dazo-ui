import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoTextStyle, HostHandle } from '../../styles/style.types'

export interface DialogProps extends Omit<CommonProps, 'children' | 'scrollable'> {
  /** The dialog's panel. */
  ref?: Ref<HostHandle>
  testID?: string
  /** Whether the dialog is shown. */
  open: boolean
  /** Called with false when the user closes it: Escape, Back (Android), or the backdrop (unless `alert`). */
  onOpenChange: (open: boolean) => void
  /** The dialog's heading, and its name for screen readers. */
  title: string
  /** A sentence under the title, read by screen readers when the dialog opens. */
  description?: string
  /** The body. It scrolls when it is taller than the screen. */
  children?: ReactNode
  /** Buttons at the bottom, aligned to the end. */
  actions?: ReactNode
  /** Maximum width: sm 400 · md 560 · lg 720. Default md. */
  size?: 'sm' | 'md' | 'lg'
  /**
   * An alert dialog (role="alertdialog"): for confirmations that need an
   * answer, like deleting something. Pressing the backdrop doesn't close it.
   */
  alert?: boolean
  titleStyle?: DazoStyleProp<DazoTextStyle>
  descriptionStyle?: DazoStyleProp<DazoTextStyle>
}
