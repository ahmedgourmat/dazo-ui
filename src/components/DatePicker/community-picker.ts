import type { ComponentType } from 'react'

/** The props DatePicker gives @react-native-community/datetimepicker's component. */
export type NativePickerProps = {
  value: Date
  mode: 'date' | 'time' | 'datetime'
  /** Android: 'default' (the system dialog). iOS: 'inline' (calendar) or 'spinner' (wheels). */
  display: 'default' | 'inline' | 'spinner'
  onChange: (event: { type: string }, date?: Date) => void
  minimumDate?: Date
  maximumDate?: Date
  locale?: string
  themeVariant?: 'light' | 'dark'
  accentColor?: string
  textColor?: string
  testID?: string
}

/** What DatePicker opens on iOS and Android: made with `communityDateTimePicker`. */
export type NativeDatePicker = {
  component: ComponentType<NativePickerProps>
}

/**
 * The date and time picker for iOS and Android, from
 * @react-native-community/datetimepicker (dazo-ui doesn't depend on it):
 *
 *   import DateTimePicker from '@react-native-community/datetimepicker'
 *   <DatePicker picker={communityDateTimePicker(DateTimePicker)} />
 *
 * Android opens its system dialogs (the date, then the time); iOS shows the
 * inline calendar in a Dialog. The web ignores it and uses the browser's own
 * date input.
 */
export const communityDateTimePicker = (component: ComponentType<never>): NativeDatePicker => ({
  component: component as unknown as ComponentType<NativePickerProps>,
})
