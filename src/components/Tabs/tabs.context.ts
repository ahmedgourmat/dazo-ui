'use client'

import { createContext, useContext, type Context } from 'react'
import type { IndicatorLayout } from '../../primitives/indicator'

export type TabEntry = { value: string; disabled: boolean }

export type TabsState = {
  /** The selected tab (falls back to the first enabled one), or null before any tab has mounted. */
  selected: string | null
  /** The tab that Tab reaches in the tab list: the selected one, or the first enabled one. */
  tabStop: string | null
  select: (value: string) => void
  activation: 'automatic' | 'manual'
  /** The id of a tab or of its panel, which point to each other. */
  idOf: (value: string, part: 'tab' | 'panel') => string
  /** A tab adds itself (in order) and returns its removal. */
  register: (tab: TabEntry) => () => void
  /** Where each tab is in the list, for the indicator. */
  layouts: Record<string, IndicatorLayout>
  reportLayout: (value: string, layout: IndicatorLayout) => void
}

export const TabsContext: Context<TabsState | null> = createContext<TabsState | null>(null)

export const useTabs = (component: string): TabsState => {
  const tabs = useContext(TabsContext)
  if (!tabs) throw new Error(`dazo-ui: <${component}> must be inside a <Tabs>.`)
  return tabs
}
