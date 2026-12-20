import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoTextStyle, DazoViewStyle, HostHandle } from '../../styles/style.types'

export type TableAlign = 'left' | 'center' | 'right'

export type TableColumn<T extends Record<string, unknown>> = {
  key: keyof T & string
  title: string
  width?: number
  flex?: number
  align?: TableAlign
  render?: (value: unknown, row: T, rowIndex: number) => ReactNode
}

export interface TableProps<T extends Record<string, unknown>>
  extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The View that holds the whole table. */
  ref?: Ref<HostHandle>
  /** Finds the component in end-to-end tests (Detox, Maestro, Playwright). Set on the same element as `ref`; on the web it becomes `data-testid`. */
  testID?: string
  columns: TableColumn<T>[]
  data: T[]
  keyExtractor?: (row: T, index: number) => string
  emptyText?: string
  // Backward compatibility alias for stripedRow.
  striped?: boolean
  stripedRow?: boolean
  stripedColumn?: boolean
  rowColor?: string
  rowStripeOpacity?: number
  columnColor?: string
  columnStripeOpacity?: number
  horizontalScroll?: boolean
  style?: DazoStyleProp<DazoViewStyle>
  headerStyle?: DazoStyleProp<DazoViewStyle>
  rowStyle?: DazoStyleProp<DazoViewStyle>
  cellTextStyle?: DazoStyleProp<DazoTextStyle>
}