import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoTextStyle, HostHandle } from '../../styles/style.types'

export interface FormFieldProps extends Omit<CommonProps, 'children' | 'scrollable'> {
  /** The field's View. */
  ref?: Ref<HostHandle>
  testID?: string
  /** Shown above the control, and the control's name for screen readers. */
  label: string
  /** The control: Input, Textarea, Select, Checkbox, RadioGroup, Switch, FileInput, or your own (see useFormField). */
  children: ReactNode
  /** A hint under the control. Replaced by `error` when there is one. */
  helperText?: string
  /** The error message. When set, the control is marked invalid and the message is announced. */
  error?: string
  /** Marks the label with * and tells screen readers the field is required. */
  required?: boolean
  /** Disables the control inside. */
  disabled?: boolean
  labelStyle?: DazoStyleProp<DazoTextStyle>
  helperTextStyle?: DazoStyleProp<DazoTextStyle>
}
