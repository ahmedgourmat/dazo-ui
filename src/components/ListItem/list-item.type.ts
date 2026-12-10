import type { ReactNode, Ref } from 'react'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface ListItemProps {
  ref?: Ref<HostHandle>
  testID?: string
  title: string
  /** A secondary line under the title (two lines at most). */
  description?: string
  /** Before the text: an Avatar, an icon… Decoration unless it is a control. */
  leading?: ReactNode
  /** After the text: 'chevron' (it leads somewhere), a Badge, a Switch, a value… */
  trailing?: ReactNode | 'chevron'
  /** Makes the row pressable. Don't combine with a control in `trailing`: the row would contain a control. */
  onPress?: () => void
  onLongPress?: () => void
  /**
   * Makes the row a link. Web: a real `<a>` (middle-click and "open in a new tab" work).
   * iOS and Android: a full URL ("https://…", "mailto:…") opens with Linking, unless
   * `onPress` is set: then `onPress` handles it, as Expo Router's `<Link asChild>` does.
   */
  href?: string
  /** Web: target and rel of the link, e.g. `{ target: '_blank', rel: 'noopener' }`. */
  hrefAttrs?: { target?: string; rel?: string }
  disabled?: boolean
  /** The current item, e.g. the open page in a navigation list. */
  selected?: boolean
  /** Replaces the name read by screen readers (title and description by default). */
  accessibilityLabel?: string
  style?: DazoStyleProp<DazoViewStyle>
}

export interface ListGroupProps {
  testID?: string
  /** A heading above the group; it also names the group for screen readers. */
  title?: string
  /** A note under the group. */
  footer?: string
  /** ListItem elements; lines are drawn between them. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}
