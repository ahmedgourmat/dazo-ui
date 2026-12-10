import type { ReactElement, ReactNode, Ref } from 'react'
import type { Placement } from './position'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface PopoverProps {
  /** The floating panel. */
  ref?: Ref<HostHandle>
  testID?: string
  /**
   * The element that opens it, e.g. `<Button label="Share" />`. It must pass
   * `ref`, `onPress` and aria-* props to its pressable, as dazo-ui controls do.
   */
  trigger: ReactElement
  /** The content of the panel. */
  children: ReactNode
  /** Whether it is open, when you control it (with `onOpenChange`). */
  open?: boolean
  /** Starts open, when you don't control it. */
  defaultOpen?: boolean
  /** Called with true when the trigger is pressed, false when it closes (Escape, Back, a press outside). */
  onOpenChange?: (open: boolean) => void
  /**
   * The trigger's side it opens on, aligned to the trigger's start, center or
   * end: 'bottom-start' (default), 'bottom', 'top-end', 'end', … It flips to
   * the other side when there's no room; start and end follow the reading direction.
   */
  placement?: Placement
  /** Gap between the trigger and the panel, px. Default 6. */
  offset?: number
  /** Makes the panel as wide as the trigger. */
  matchTriggerWidth?: boolean
  /** The panel scrolls past this height. */
  maxHeight?: number
  /** The panel's name for screen readers. */
  accessibilityLabel?: string
  style?: DazoStyleProp<DazoViewStyle>
}
