import type { ReactElement, ReactNode, Ref } from 'react'
import type { Placement } from '../Popover/position'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface MenuProps {
  /** The menu's panel (while it is open). */
  ref?: Ref<HostHandle>
  /** Finds the panel in end-to-end tests; on iOS and Android the outside-tap layer gets `${testID}-backdrop`. */
  testID?: string
  /** The element that opens the menu, usually a Button. It must pass `ref`, `onPress` and the aria-* props to its pressable, as dazo-ui controls do. */
  trigger: ReactElement
  /** Menu.Item and Menu.Separator. */
  children: ReactNode
  /** Open or closed, when you control it (with `onOpenChange`). */
  open?: boolean
  /** Open at first, when you don't control it. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Where it opens, relative to the trigger; it flips when there's no room. Default 'bottom-start'. */
  placement?: Placement
  /** Gap between the trigger and the menu, px. Default 4. */
  offset?: number
  /** Names the menu for screen readers ("Project actions"). */
  accessibilityLabel?: string
  style?: DazoStyleProp<DazoViewStyle>
}

export interface MenuItemProps {
  testID?: string
  label: string
  /** Called when the item is chosen (press, Enter or Space). */
  onSelect?: () => void
  /** Shown before the label. Decoration: hidden from screen readers. */
  icon?: ReactNode
  /** A hint at the end, like a keyboard shortcut ("⌘D"). Decoration only: it doesn't add the shortcut. */
  shortcut?: string
  /** 'danger' for destructive actions (Delete). */
  tone?: 'default' | 'danger'
  disabled?: boolean
  /** Close the menu after choosing it. Default true. */
  closeOnSelect?: boolean
}
