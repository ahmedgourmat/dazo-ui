import type { ReactNode, Ref } from 'react'
import type { StyleProp, View, ViewStyle } from 'react-native'
import type { CommonProps } from '../../styles/commonStyling.type'

export type SegmentedOption = {
  label: string
  value: string
  /** Shown before the label. Decoration: hidden from screen readers. */
  icon?: ReactNode
  disabled?: boolean
}

export interface SegmentedControlProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The group around the segments. */
  ref?: Ref<View>
  testID?: string
  /** Two to five short options work best. */
  options: SegmentedOption[]
  /** The selected value, when you control it (with `onChange`). `null`: nothing selected. */
  value?: string | null
  /** The value selected at first when you don't control it. */
  defaultValue?: string
  onChange?: (value: string) => void
  /** Height 32 / 40 / 48. Default md. */
  size?: 'sm' | 'md' | 'lg'
  /** Stretch to the container's width, with equal segments. */
  fullWidth?: boolean
  disabled?: boolean
  /** Names the group for screen readers ("View"). */
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}
