import { useCallback, useId, useMemo, useState } from 'react'
import type { IndicatorLayout } from '../../primitives/indicator'
import { useControllableState } from '../../hooks/controllable'
import type { TabEntry, TabsState } from './tabs.context'
import type { TabsProps } from './tabs.type'

/** Values become part of element ids, which can't hold spaces. */
const idPart = (value: string) => value.replace(/[^\w-]/g, '_')

/** The state a <Tabs> shares with its list, tabs and panels, on every platform. */
export const useTabsState = ({
  value,
  defaultValue,
  onChange,
  activation = 'automatic',
}: Pick<TabsProps, 'value' | 'defaultValue' | 'onChange' | 'activation'>): TabsState => {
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

  return useMemo<TabsState>(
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
}
