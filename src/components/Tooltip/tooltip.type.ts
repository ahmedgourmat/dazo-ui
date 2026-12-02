import type { ReactElement, Ref } from 'react'
import type { StyleProp, View, ViewStyle } from 'react-native'
import type { Placement } from '../Popover/position'

export interface TooltipProps {
  /** The tooltip's bubble (while it shows). */
  ref?: Ref<View>
  testID?: string
  /** The element it describes, usually an icon button. It must pass `ref`, `onLongPress`, `aria-describedby` and `accessibilityHint` to its pressable, as dazo-ui's Button does. */
  children: ReactElement
  /** A short text that describes the trigger. Screen readers read it as its description (web) or hint (iOS, Android). */
  content: string
  /** Where it shows, relative to the trigger; it flips when there's no room. Default 'top'. */
  placement?: Placement
  /** Web: how long the pointer rests on the trigger before it shows, ms. Default 500. Keyboard focus shows it at once. */
  delay?: number
  /** Shown or hidden, when you control it (with `onOpenChange`). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Never show it (the trigger keeps working). */
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}
