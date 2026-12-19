import { isValidElement, type ReactNode } from 'react'
import type { TableColumn, TableProps } from './table.type'

/** Rows shown while loading when there is no data yet. */
export const SKELETON_ROWS = 3

/** `color` (#rgb, #rrggbb, rgb(), rgba()) at `opacity`; other colors are kept as they are. */
export const applyOpacityToColor = (color: string, opacity: number): string => {
  const normalizedOpacity = Math.max(0, Math.min(1, opacity))

  if (color.startsWith('#')) {
    let hex = color.slice(1)

    if (hex.length === 3) {
      hex = hex.split('').map((char) => char + char).join('')
    }

    if (hex.length === 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16)
      const g = Number.parseInt(hex.slice(2, 4), 16)
      const b = Number.parseInt(hex.slice(4, 6), 16)
      return `rgba(${r}, ${g}, ${b}, ${normalizedOpacity})`
    }
  }

  if (color.startsWith('rgba(')) {
    return color.replace(/rgba\(([^)]+),\s*([0-9.]+)\)/, (_match, channels) => {
      return `rgba(${channels}, ${normalizedOpacity})`
    })
  }

  if (color.startsWith('rgb(')) {
    return color.replace(/rgb\(([^)]+)\)/, (_match, channels) => {
      return `rgba(${channels}, ${normalizedOpacity})`
    })
  }

  return color
}

/** A fixed width, or a share of the free width (flex, default 1). */
export const getCellSizing = <T extends Record<string, unknown>>(column: TableColumn<T>): { width: number } | { flex: number } => {
  if (column.width !== undefined) {
    return { width: column.width }
  }

  return { flex: column.flex ?? 1 }
}

/** A cell's value as something React can render: objects become text. */
export const toRenderableNode = (content: unknown): ReactNode => {
  if (content === null || content === undefined) {
    return null
  }

  if (typeof content === 'string' || typeof content === 'number' || typeof content === 'boolean') {
    return content
  }

  if (isValidElement(content) || Array.isArray(content)) {
    return content as ReactNode
  }

  return String(content)
}

type StripeProps = Pick<
  TableProps<Record<string, unknown>>,
  'striped' | 'stripedRow' | 'stripedColumn' | 'rowColor' | 'rowStripeOpacity' | 'columnColor' | 'columnStripeOpacity'
>

/**
 * The background of each row and column. `base` holds the default stripes
 * (the theme's colors, or their CSS variables on the web), and `tint` lightens
 * a color to an opacity.
 */
export const stripes = (
  { striped = true, stripedRow, stripedColumn = false, rowColor, rowStripeOpacity = 0.14, columnColor, columnStripeOpacity = 0.1 }: StripeProps,
  base: { row: string; column: string },
  tint: (color: string, opacity: number) => string,
): { rowBackground: (rowIndex: number) => string; columnBackground: (columnIndex: number) => string | undefined } => ({
  rowBackground: (rowIndex) => {
    if (!(stripedRow ?? striped)) return 'transparent'
    if (!rowColor) return rowIndex % 2 === 1 ? base.row : 'transparent'
    if (rowIndex % 2 === 1) return tint(rowColor, rowStripeOpacity)
    // Give even rows a lighter tint only when a custom rowColor is provided.
    return tint(rowColor, rowStripeOpacity * 0.35)
  },
  columnBackground: (columnIndex) => {
    if (!stripedColumn) return undefined
    if (!columnColor) return columnIndex % 2 === 1 ? base.column : undefined
    return columnIndex % 2 === 1 ? tint(columnColor, columnStripeOpacity) : tint(columnColor, columnStripeOpacity * 0.45)
  },
})
