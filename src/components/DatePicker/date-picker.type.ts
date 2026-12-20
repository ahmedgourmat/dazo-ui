import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { ControlSize } from '../../styles/tokens'
import type { NativeDatePicker } from './community-picker'
import type { DatePickerMode } from './dates'
import type { DazoStyleProp, DazoTextStyle, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface DatePickerProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The field, so you can focus() it: the pressable field on iOS and Android, the `<input>` on the web. */
  ref?: Ref<HostHandle>
  /** On the same element as `ref`. */
  testID?: string
  label?: string
  /** Shown while there is no date (iOS and Android; browsers show the date format). */
  placeholder?: string
  /** date (default), time, or datetime: both. */
  mode?: DatePickerMode
  /** The date, when you control it (with `onChange`). `null`: no date. */
  value?: Date | null
  /** The starting date when you don't control it. */
  defaultValue?: Date | null
  /**
   * Called with the new date, in local time. A date alone is at midnight; a
   * time alone is on the current value's day (or today's). `null` when cleared.
   */
  onChange?: (date: Date | null) => void
  /** The earliest date that can be picked. For `mode='date'` it counts by the day: `new Date()` allows today. */
  minimumDate?: Date
  maximumDate?: Date
  /**
   * iOS and Android: the picker to open, required there. With
   * @react-native-community/datetimepicker installed:
   * `picker={communityDateTimePicker(DateTimePicker)}`.
   */
  picker?: NativeDatePicker
  /** iOS and Android: the language of the shown date and the picker. Default: the device's. */
  locale?: string
  /** iOS and Android: how the date is shown in the field (Intl.DateTimeFormat options). */
  formatOptions?: Intl.DateTimeFormatOptions
  /** A button that clears the date. */
  clearable?: boolean
  /** iOS: the dialog's buttons. Default 'Cancel' and 'Done'. */
  cancelLabel?: string
  doneLabel?: string
  disabled?: boolean
  /** A danger-colored edge, and aria-invalid. A FormField's error sets it too. */
  invalid?: boolean
  /** Height 32 / 40 / 48 / 56 (it grows to fit a label). Default md. */
  size?: ControlSize
  leftIcon?: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
  labelStyle?: DazoStyleProp<DazoTextStyle>
}
