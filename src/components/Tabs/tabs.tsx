import { useCallback, useEffect, useId, useMemo, useRef, useState, type JSX, type Ref } from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { spaceKeyActivates } from '../../hooks/keyboard'
import { useReducedMotion } from '../../hooks/motion'
import { useRovingFocus } from '../../hooks/roving-focus'
import { Indicator, type IndicatorLayout } from '../../primitives/indicator'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, focusRing, type InteractionState } from '../../styles/interaction'
import { Badge } from '../Badge'
import { TabsContext, useTabs, type TabEntry, type TabsState } from './tabs.context'
import type { TabsListProps, TabsPanelProps, TabsProps, TabsTabProps } from './tabs.type'

/** Values become part of element ids, which can't hold spaces. */
const idPart = (value: string) => value.replace(/[^\w-]/g, '_')

const TabsRoot = ({
  ref,
  testID,
  value,
  defaultValue,
  onChange,
  activation = 'automatic',
  children,
  style,
  ...commonProps
}: TabsProps): JSX.Element => {
  const commonStyles = useCommonStyles(commonProps)
  const [chosen, setChosen] = useControllableState<string | null>(value, defaultValue ?? null)
  const [tabs, setTabs] = useState<TabEntry[]>([])
  const [layouts, setLayouts] = useState<Record<string, IndicatorLayout>>({})
  const baseId = useId()

  // A selected value without a tab (or a disabled one) falls back to the first enabled tab.
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.value ?? null
  const valid = tabs.some((tab) => tab.value === chosen && !tab.disabled)
  const selected = valid ? chosen : (firstEnabled ?? chosen)

  const register = useCallback((tab: TabEntry) => {
    setTabs((current) => {
      const index = current.findIndex((item) => item.value === tab.value)
      if (index === -1) return [...current, tab]
      // Same place in the order when a tab changes (e.g. becomes disabled).
      return current.map((item, at) => (at === index ? tab : item))
    })
    return () => setTabs((current) => current.filter((item) => item.value !== tab.value))
  }, [])

  const reportLayout = useCallback((tabValue: string, layout: IndicatorLayout) => {
    setLayouts((current) =>
      current[tabValue]?.x === layout.x && current[tabValue]?.width === layout.width ? current : { ...current, [tabValue]: layout },
    )
  }, [])

  const select = useCallback(
    (next: string) => {
      if (next === selected) return
      setChosen(next)
      onChange?.(next)
    },
    [selected, setChosen, onChange],
  )

  const context = useMemo<TabsState>(
    () => ({
      selected,
      tabStop: selected !== null && tabs.some((tab) => tab.value === selected && !tab.disabled) ? selected : firstEnabled,
      select,
      activation,
      idOf: (tabValue, part) => `${baseId}-${part}-${idPart(tabValue)}`,
      register,
      layouts,
      reportLayout,
    }),
    [selected, tabs, firstEnabled, select, activation, baseId, register, layouts, reportLayout],
  )

  return (
    <TabsContext.Provider value={context}>
      <View ref={ref as Ref<View>} testID={testID} style={[commonStyles, style]}>
        {children}
      </View>
    </TabsContext.Provider>
  )
}

/** The row of tabs. It scrolls sideways when they don't fit, keeping the selected one in view. */
export const TabsList = ({ accessibilityLabel, fullWidth = false, children, style }: TabsListProps): JSX.Element => {
  const theme = useTheme()
  const tabs = useTabs('Tabs.List')
  const reduceMotion = useReducedMotion()
  const roving = useRovingFocus({ orientation: 'horizontal', typeahead: false })
  const scroll = useRef<ScrollView>(null)
  const view = useRef({ x: 0, width: 0 })
  const [contentWidth, setContentWidth] = useState(0)
  const selectedLayout = tabs.selected !== null ? (tabs.layouts[tabs.selected] ?? null) : null

  // Bring the selected tab into view when it is (partly) scrolled out.
  const selectedX = selectedLayout?.x
  const selectedWidth = selectedLayout?.width
  useEffect(() => {
    if (fullWidth || selectedX === undefined || selectedWidth === undefined || view.current.width === 0) return
    const { x, width } = view.current
    const margin = theme.space[4]
    if (selectedX < x) scroll.current?.scrollTo({ x: Math.max(0, selectedX - margin), animated: !reduceMotion })
    else if (selectedX + selectedWidth > x + width) {
      scroll.current?.scrollTo({ x: selectedX + selectedWidth - width + margin, animated: !reduceMotion })
    }
  }, [fullWidth, selectedX, selectedWidth, reduceMotion, theme.space])

  const row = (
    <View
      role='tablist'
      aria-label={accessibilityLabel}
      {...roving}
      onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
      style={[styles.row, fullWidth && styles.fill]}
    >
      {children}
      <Indicator
        layout={selectedLayout}
        containerWidth={contentWidth}
        duration={reduceMotion ? 0 : theme.motion.duration.normal}
        easing={theme.motion.easing.standard}
        style={{ bottom: 0, height: 2, backgroundColor: theme.colors.primary, borderRadius: 1 }}
      />
    </View>
  )

  return (
    <View style={[{ borderBottomWidth: theme.borderWidth.thin, borderBottomColor: theme.colors.border }, style]}>
      {fullWidth ? (
        row
      ) : (
        <ScrollView
          ref={scroll}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(event) => {
            view.current.x = event.nativeEvent.contentOffset.x
          }}
          onLayout={(event) => {
            view.current.width = event.nativeEvent.layout.width
          }}
          contentContainerStyle={styles.grow}
        >
          {row}
        </ScrollView>
      )}
    </View>
  )
}

/** One tab. */
export const TabsTab = ({ testID, value, label, icon, badge, disabled = false }: TabsTabProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const tabs = useTabs('Tabs.Tab')
  const { register, reportLayout, select } = tabs
  useFocusVisibleTracking()
  useEffect(() => register({ value, disabled }), [register, value, disabled])

  const isSelected = tabs.selected === value
  const choose = () => {
    if (!disabled) select(value)
  }

  return (
    <Pressable
      testID={testID}
      role='tab'
      nativeID={tabs.idOf(value, 'tab')}
      aria-selected={isSelected}
      aria-disabled={disabled}
      disabled={disabled}
      // Only one tab is in the Tab order; the arrow keys move between them.
      tabIndex={value === tabs.tabStop ? 0 : -1}
      {...({ 'aria-controls': tabs.idOf(value, 'panel') } as object)}
      onPress={choose}
      onFocus={() => {
        // Automatic activation: arrows select as they move (keyboard focus only).
        if (tabs.activation === 'automatic' && isFocusVisible(true)) choose()
      }}
      {...spaceKeyActivates(choose, disabled)}
      onLayout={(event) => {
        const { x, width } = event.nativeEvent.layout
        reportLayout(value, { x, width })
      }}
      style={({ hovered, focused }: InteractionState) => [
        styles.tab,
        {
          minHeight: Platform.OS === 'web' ? theme.controlHeight.md : theme.controlHeight.lg,
          paddingHorizontal: space[3],
          gap: space[1.5],
        },
        disabled && { opacity: DISABLED_OPACITY },
        // Inside the tab: the scrolling list clips anything outside it.
        isFocusVisible(focused) && [focusRing(theme), { outlineOffset: -2 }],
        hovered && !disabled && !isSelected && { opacity: 0.8 },
      ]}
    >
      {icon ? <View aria-hidden>{icon}</View> : null}
      <Text
        numberOfLines={1}
        style={{
          color: isSelected ? colors.foreground : colors.foregroundMuted,
          fontFamily: isSelected ? theme.fontFamily.medium : theme.fontFamily.regular,
          fontWeight: isSelected ? theme.fontWeight.medium : theme.fontWeight.regular,
          fontSize: theme.fontSize.sm,
          lineHeight: theme.leading.sm,
        }}
      >
        {label}
      </Text>
      {typeof badge === 'string' || typeof badge === 'number' ? (
        <Badge size='sm' variant='subtle'>
          {badge}
        </Badge>
      ) : (
        (badge ?? null)
      )}
    </Pressable>
  )
}

/** The content of one tab. */
export const TabsPanel = ({ testID, value, unmountOnHide = false, children, style }: TabsPanelProps): JSX.Element | null => {
  const tabs = useTabs('Tabs.Panel')
  const isSelected = tabs.selected === value
  // Mounted the first time its tab is selected, then kept (hidden) with its state.
  const [visited, setVisited] = useState(isSelected)
  if (isSelected && !visited) setVisited(true)

  if (!isSelected && (unmountOnHide || !visited)) return null
  return (
    <View
      testID={testID}
      role='tabpanel'
      nativeID={tabs.idOf(value, 'panel')}
      aria-labelledby={tabs.idOf(value, 'tab')}
      // Web: the panel itself is reachable with Tab, for panels without controls.
      {...(Platform.OS === 'web' ? { tabIndex: 0 } : null)}
      style={[!isSelected && styles.hidden, style]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  fill: {
    width: '100%',
  },
  grow: {
    flexGrow: 1,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 0,
  },
  hidden: {
    display: 'none',
  },
})

/**
 * Switches between views of the same screen. Tabs.Tab and Tabs.Panel are
 * matched by `value`. On the web, the arrow keys move between tabs (and select
 * them, unless `activation="manual"`); only the selected tab is in the Tab order.
 *
 * ```tsx
 * <Tabs defaultValue='overview'>
 *   <Tabs.List accessibilityLabel='Project'>
 *     <Tabs.Tab value='overview' label='Overview' />
 *     <Tabs.Tab value='billing' label='Billing' badge={3} />
 *   </Tabs.List>
 *   <Tabs.Panel value='overview'>…</Tabs.Panel>
 *   <Tabs.Panel value='billing'>…</Tabs.Panel>
 * </Tabs>
 * ```
 */
export const Tabs: ((props: TabsProps) => JSX.Element) & {
  List: (props: TabsListProps) => JSX.Element
  Tab: (props: TabsTabProps) => JSX.Element
  Panel: (props: TabsPanelProps) => JSX.Element | null
} = Object.assign(TabsRoot, { List: TabsList, Tab: TabsTab, Panel: TabsPanel })
