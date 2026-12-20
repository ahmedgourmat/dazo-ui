import type { JSX, Ref } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../providers'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { useSkeleton } from '../Skeleton/skeleton.context'
import { applyOpacityToColor, getCellSizing, SKELETON_ROWS, stripes, toRenderableNode } from './table.logic'
import type { TableAlign, TableProps } from './table.type'

const getAlignStyles = (align: TableAlign = 'left') => {
  if (align === 'center') {
    return { alignItems: 'center' as const }
  }

  if (align === 'right') {
    return { alignItems: 'flex-end' as const }
  }

  return { alignItems: 'flex-start' as const }
}

const TableBase = <T extends Record<string, unknown>>({
  ref,
  testID,
  columns,
  data,
  keyExtractor,
  emptyText = 'No data',
  striped = true,
  stripedRow,
  stripedColumn = false,
  rowColor,
  rowStripeOpacity = 0.14,
  columnColor,
  columnStripeOpacity = 0.1,
  horizontalScroll = true,
  style,
  headerStyle,
  rowStyle,
  cellTextStyle,
  ...commonProps
}: TableProps<T>): JSX.Element => {
  const theme = useTheme()
  const commonStyles = useCommonStyles(commonProps)

  const { rowBackground: getRowBackground, columnBackground: getColumnBackground } = stripes(
    { striped, stripedRow, stripedColumn, rowColor, rowStripeOpacity, columnColor, columnStripeOpacity },
    { row: theme.colors.surfaceMuted, column: applyOpacityToColor(theme.colors.secondary, 0.6) },
    applyOpacityToColor,
  )

  const tableContent = (
    <View
      ref={ref as Ref<View>}
      testID={testID}
      style={[
        styles.table,
        // A border rather than a shadow: the table sits on the page, not above it.
        {
          borderWidth: theme.borderWidth.thin,
          borderRadius: theme.radius.lg,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        commonStyles,
        style,
      ]}
    >
      <View
        style={[
          styles.header,
          {
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceMuted,
          },
          headerStyle,
        ]}
      >
        {columns.map((column) => (
          <View
            key={`header-${column.key}`}
            style={[styles.cell, getCellSizing(column), getAlignStyles(column.align)]}
          >
            <Text
              style={[
                {
                  fontSize: theme.fontSize.sm,
                  lineHeight: theme.leading.sm,
                  color: theme.colors.foregroundMuted,
                  fontFamily: theme.fontFamily.medium,
                  fontWeight: theme.fontWeight.medium,
                },
              ]}
            >
              {column.title}
            </Text>
          </View>
        ))}
      </View>

      {data.length === 0 ? (
        <View style={styles.emptyState}>
          <Text
            style={{
              color: theme.colors.foregroundMuted,
              fontFamily: theme.fontFamily.regular,
              fontSize: theme.fontSize.sm,
              lineHeight: theme.leading.sm,
            }}
          >
            {emptyText}
          </Text>
        </View>
      ) : (
        data.map((row, rowIndex) => {
          const rowKey = keyExtractor ? keyExtractor(row, rowIndex) : `${rowIndex}`
          const rowBackground = getRowBackground(rowIndex)

          return (
            <View
              key={rowKey}
              style={[
                styles.row,
                {
                  borderBottomColor: theme.colors.border,
                  backgroundColor: rowBackground,
                },
                // The table's own border closes the last row.
                rowIndex === data.length - 1 && styles.lastRow,
                rowStyle,
              ]}
            >
              {columns.map((column, columnIndex) => {
                const value = row[column.key]
                const content = column.render ? column.render(value, row, rowIndex) : value
                const renderableContent = toRenderableNode(content)
                const isPrimitiveText = typeof renderableContent === 'string' || typeof renderableContent === 'number'
                const columnBackground = getColumnBackground(columnIndex)

                return (
                  <View
                    key={`${rowKey}-${column.key}`}
                    style={[
                      styles.cell,
                      getCellSizing(column),
                      getAlignStyles(column.align),
                      columnBackground ? { backgroundColor: columnBackground } : null,
                    ]}
                  >
                    {isPrimitiveText ? (
                      <Text
                        style={[
                          {
                            fontSize: theme.fontSize.sm,
                            lineHeight: theme.leading.sm,
                            color: theme.colors.foreground,
                            fontFamily: theme.fontFamily.regular,
                          },
                          cellTextStyle,
                        ]}
                      >
                        {String(renderableContent)}
                      </Text>
                    ) : (
                      renderableContent
                    )}
                  </View>
                )
              })}
            </View>
          )
        })
      )}
    </View>
  )

  if (!horizontalScroll) {
    return tableContent
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View style={{ minWidth: '100%' }}>{tableContent}</View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  table: {
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    minHeight: 48,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    minHeight: 48,
    borderBottomWidth: 1,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  cell: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  emptyState: {
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
})

// Inside <Skeleton loading>: the table's frame and header, with a bar in each
// cell. As many rows as `data` has (when refreshing), or three while it's empty.
const TableSkeleton = <T extends Record<string, unknown>>(props: TableProps<T>): JSX.Element => {
  const theme = useTheme()
  const { columns, data, style, headerStyle, rowStyle } = props
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  const rows = data.length > 0 ? data.length : SKELETON_ROWS
  const bar = (width: `${number}%`) => <SkeletonBox style={{ width, height: 12, borderRadius: theme.radius.sm }} />

  return (
    <View
      aria-hidden
      style={[
        styles.table,
        {
          borderWidth: theme.borderWidth.thin,
          borderRadius: theme.radius.lg,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        commonStyles,
        style,
      ]}
    >
      <View style={[styles.header, { borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surfaceMuted }, headerStyle]}>
        {columns.map((column) => (
          <View key={`header-${column.key}`} style={[styles.cell, getCellSizing(column), getAlignStyles(column.align)]}>
            {bar('50%')}
          </View>
        ))}
      </View>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <View
          key={rowIndex}
          style={[styles.row, { borderBottomColor: theme.colors.border }, rowIndex === rows - 1 && styles.lastRow, rowStyle]}
        >
          {columns.map((column) => (
            <View key={`${rowIndex}-${column.key}`} style={[styles.cell, getCellSizing(column), getAlignStyles(column.align)]}>
              {bar('70%')}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

export const Table = <T extends Record<string, unknown>>(props: TableProps<T>): JSX.Element =>
  useSkeleton() ? <TableSkeleton {...props} /> : <TableBase {...props} />
