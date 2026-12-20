'use client'

import type { JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { useSkeleton } from '../Skeleton/skeleton.context'
import { applyOpacityToColor, getCellSizing, SKELETON_ROWS, stripes, toRenderableNode } from './table.logic'
import { TABLE_CSS } from './table.styles.web'
import type { TableColumn, TableProps } from './table.type'

/** A color at an opacity; theme variables are mixed with transparent. */
const tint = (color: string, opacity: number): string =>
  color.startsWith('var(') ? `color-mix(in srgb, ${color} ${Math.round(Math.max(0, Math.min(1, opacity)) * 100)}%, transparent)` : applyOpacityToColor(color, opacity)

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-table' css={TABLE_CSS} />
  </>
)

const cellProps = <T extends Record<string, unknown>>(column: TableColumn<T>) => ({
  className: 'dz-table-cell',
  'data-align': column.align ?? 'left',
})

const TableBase = <T extends Record<string, unknown>>({
  ref,
  testID,
  columns,
  data,
  keyExtractor,
  emptyText = 'No data',
  striped,
  stripedRow,
  stripedColumn,
  rowColor,
  rowStripeOpacity,
  columnColor,
  columnStripeOpacity,
  horizontalScroll = true,
  style,
  headerStyle,
  rowStyle,
  cellTextStyle,
  className,
  ...commonProps
}: TableProps<T>): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const { rowBackground, columnBackground } = stripes(
    { striped, stripedRow, stripedColumn, rowColor, rowStripeOpacity, columnColor, columnStripeOpacity },
    { row: 'var(--dz-color-surface-muted)', column: tint('var(--dz-color-secondary)', 0.6) },
    tint,
  )

  const table = (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      role='table'
      className={cx('dz-table', className)}
      style={mergeCss(styleProps, toCss(style))}
    >
      <Sheets />
      <div role='row' className='dz-table-header' style={toCss(headerStyle)}>
        {columns.map((column) => (
          <div key={`header-${column.key}`} role='columnheader' {...cellProps(column)} style={toCss(getCellSizing(column))}>
            <span className='dz-table-heading'>{column.title}</span>
          </div>
        ))}
      </div>

      {data.length === 0 ? (
        <div role='row' className='dz-table-empty'>
          <span role='cell' className='dz-table-empty-text'>{emptyText}</span>
        </div>
      ) : (
        data.map((row, rowIndex) => {
          const rowKey = keyExtractor ? keyExtractor(row, rowIndex) : `${rowIndex}`
          return (
            <div key={rowKey} role='row' className='dz-table-row' style={mergeCss({ backgroundColor: rowBackground(rowIndex) }, toCss(rowStyle))}>
              {columns.map((column, columnIndex) => {
                const value = row[column.key]
                const content = toRenderableNode(column.render ? column.render(value, row, rowIndex) : value)
                const background = columnBackground(columnIndex)
                return (
                  <div
                    key={`${rowKey}-${column.key}`}
                    role='cell'
                    {...cellProps(column)}
                    style={mergeCss(toCss(getCellSizing(column)), background ? { backgroundColor: background } : null)}
                  >
                    {typeof content === 'string' || typeof content === 'number' ? (
                      <span className='dz-table-text' style={toCss(cellTextStyle)}>{String(content)}</span>
                    ) : (
                      content
                    )}
                  </div>
                )
              })}
            </div>
          )
        })
      )}
    </div>
  )

  if (!horizontalScroll) return table

  return (
    <div className='dz-table-scroll'>
      <div className='dz-table-scroll-content'>
        <div className='dz-table-scroll-inner'>{table}</div>
      </div>
    </div>
  )
}

// Inside <Skeleton loading>: the table's frame and header, with a bar in each
// cell. As many rows as `data` has (when refreshing), or three while it's empty.
const TableSkeleton = <T extends Record<string, unknown>>(props: TableProps<T>): JSX.Element => {
  const { columns, data, style, headerStyle, rowStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const rows = data.length > 0 ? data.length : SKELETON_ROWS
  const bar = (width: `${number}%`) => <SkeletonBox style={{ width, height: 12, borderRadius: 'var(--dz-radius-sm)' }} />

  return (
    <div aria-hidden className='dz-table' style={mergeCss(styleProps, toCss(style))}>
      <Sheets />
      <div className='dz-table-header' style={toCss(headerStyle)}>
        {columns.map((column) => (
          <div key={`header-${column.key}`} {...cellProps(column)} style={toCss(getCellSizing(column))}>
            {bar('50%')}
          </div>
        ))}
      </div>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={rowIndex} className='dz-table-row' style={toCss(rowStyle)}>
          {columns.map((column) => (
            <div key={`${rowIndex}-${column.key}`} {...cellProps(column)} style={toCss(getCellSizing(column))}>
              {bar('70%')}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export const Table = <T extends Record<string, unknown>>(props: TableProps<T>): JSX.Element =>
  useSkeleton() ? <TableSkeleton {...props} /> : <TableBase {...props} />
