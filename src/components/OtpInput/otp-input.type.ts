import type { Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { ControlSize } from '../../styles/tokens'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface OtpInputProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The text field behind the cells, so you can focus() it. */
  ref?: Ref<HostHandle>
  /** On the text field, like `ref`. */
  testID?: string
  /** How many characters the code has. Default 6. */
  length?: number
  /** The code typed so far, when you control it (with `onChange`). */
  value?: string
  /** The starting code when you don't control it. */
  defaultValue?: string
  /** Called with the code after each change (only allowed characters, at most `length`). */
  onChange?: (code: string) => void
  /** Called once each time the code becomes complete: typed, pasted or filled in from a text message. */
  onComplete?: (code: string) => void
  /**
   * numeric (default): digits, with the number pad.
   * text: letters and digits, shown in capitals.
   */
  type?: 'numeric' | 'text'
  /** Show dots instead of the characters, as for a PIN. */
  secure?: boolean
  /** Marks every cell as wrong: a danger-colored edge, and aria-invalid. */
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
  /** Cell height 32 / 40 / 48 / 56. Default lg. */
  size?: ControlSize
  /** The name screen readers use. Default 'Verification code'; a FormField's label replaces it. */
  accessibilityLabel?: string
  style?: DazoStyleProp<DazoViewStyle>
}
