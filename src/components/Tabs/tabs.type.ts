import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

export interface TabsProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  ref?: Ref<HostHandle>
  testID?: string
  /** The selected tab's value, when you control it (with `onChange`). */
  value?: string
  /** The tab selected at first when you don't control it. Default: the first enabled tab. */
  defaultValue?: string
  onChange?: (value: string) => void
  /**
   * Web keyboard: 'automatic' (default) selects a tab as the arrow keys reach it;
   * 'manual' only moves focus, and Enter or Space selects (for panels that are slow to show).
   */
  activation?: 'automatic' | 'manual'
  /** Tabs.List and Tabs.Panel. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}

export interface TabsListProps {
  /** Names the tab list for screen readers ("Project sections"). */
  accessibilityLabel?: string
  /** Tabs share the width equally instead of scrolling. */
  fullWidth?: boolean
  /** Tabs.Tab elements. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}

export interface TabsTabProps {
  testID?: string
  /** Matches the Tabs.Panel it shows. */
  value: string
  label: string
  /** Shown before the label. Decoration: hidden from screen readers. */
  icon?: ReactNode
  /** A count or short text after the label ("3"); a string or number becomes a small Badge. */
  badge?: ReactNode
  disabled?: boolean
}

export interface TabsPanelProps {
  testID?: string
  /** Matches its Tabs.Tab. */
  value: string
  /**
   * By default a panel mounts the first time its tab is selected and then stays
   * mounted while hidden, so it keeps its state and scroll position. true
   * unmounts it whenever another tab is selected.
   */
  unmountOnHide?: boolean
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}
