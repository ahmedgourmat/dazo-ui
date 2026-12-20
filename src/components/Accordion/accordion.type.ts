import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

interface AccordionBaseProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  ref?: Ref<HostHandle>
  testID?: string
  /** The level of the headings around the item headers (h3 by default), to fit the page's outline. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** Accordion.Item elements. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}

export interface AccordionSingleProps extends AccordionBaseProps {
  /** 'single' (default): one item open at a time. */
  type?: 'single'
  /** The open item, when you control it (with `onChange`). `null`: all closed. */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null) => void
  /** Let the open item close, leaving all closed. Default false: one item always stays open once opened. */
  collapsible?: boolean
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  /** 'multiple': any number of items open. */
  type: 'multiple'
  /** The open items, when you control them (with `onChange`). */
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps

export interface AccordionItemProps {
  testID?: string
  value: string
  title: string
  /** A line under the title. */
  description?: string
  /** Shown before the title. Decoration: hidden from screen readers. */
  icon?: ReactNode
  disabled?: boolean
  /** The content shown when it is open. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
}
