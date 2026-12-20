'use client'

import { useEffect, useLayoutEffect, useRef, useState, type JSX, type Ref } from 'react'
import { useReducedMotion } from '../../hooks/motion'
import { activateKeys } from '../../hooks/press.web'
import { useRovingFocus } from '../../hooks/roving-focus'
import { useStyleProps } from '../../hooks/style-props.web'
import { Indicator } from '../../primitives/indicator'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { Badge } from '../Badge'
import { TabsContext, useTabs } from './tabs.context'
import { useTabsState } from './tabs.logic'
import type { TabsListProps, TabsPanelProps, TabsProps, TabsTabProps } from './tabs.type'

const CSS =
  `:where(.dz-tabs){${BOX}}` +
  `:where(.dz-tabs-list){${BOX}border-bottom:var(--dz-border-width-thin) solid var(--dz-color-border)}` +
  // Scrolls sideways when the tabs don't fit, without a scroll bar, as on iOS and Android.
  `:where(.dz-tabs-scroll){${BOX}flex-direction:row;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}` +
  ':where(.dz-tabs-scroll)::-webkit-scrollbar{display:none}' +
  `:where(.dz-tabs-row){${BOX}flex-direction:row;flex-grow:1}` +
  ':where(.dz-tabs-row[data-full-width]){width:100%}' +
  ':where(.dz-tabs-bar){background-color:var(--dz-color-primary);border-radius:1px;bottom:0;height:2px}' +
  `:where(.dz-tab){${BOX}align-items:center;cursor:pointer;flex-direction:row;flex-grow:0;gap:var(--dz-space-1-5);justify-content:center;` +
  'min-height:var(--dz-control-height-md);outline:none;padding:0 var(--dz-space-3)}' +
  ':where(.dz-tabs-row[data-full-width] .dz-tab){flex:1 1 0%}' +
  ':where(.dz-tab[aria-disabled="true"]){cursor:default;opacity:.5}' +
  // Inside the tab: the scrolling list clips anything outside it.
  `:where(.dz-tab:focus-visible){${FOCUS_RING}outline-offset:-2px}` +
  '@media (hover:hover){:where(.dz-tab[aria-selected="false"]:not([aria-disabled="true"]):hover){opacity:.8}}' +
  `:where(.dz-tab-icon){${BOX}}` +
  `:where(.dz-tab-label){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);font-size:var(--dz-font-size-sm);` +
  'font-weight:var(--dz-font-weight-regular);line-height:var(--dz-leading-sm);max-width:100%;overflow:hidden;overflow-wrap:normal;text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-tab[aria-selected="true"] .dz-tab-label){color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}' +
  `:where(.dz-tabs-panel){${BOX}}:where(.dz-tabs-panel[hidden]){display:none}`

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-tabs' css={CSS} />
  </>
)

const TabsRoot = ({
  ref,
  testID,
  value,
  defaultValue,
  onChange,
  activation,
  children,
  style,
  className,
  ...commonProps
}: TabsProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const context = useTabsState({ value, defaultValue, onChange, activation })

  return (
    <TabsContext.Provider value={context}>
      <div ref={ref as Ref<HTMLDivElement>} data-testid={testID} className={cx('dz-tabs', className)} style={mergeCss(styleProps, toCss(style))}>
        <Sheets />
        {children}
      </div>
    </TabsContext.Provider>
  )
}

/** The row of tabs. It scrolls sideways when they don't fit, keeping the selected one in view. */
export const TabsList = ({ accessibilityLabel, fullWidth = false, children, style }: TabsListProps): JSX.Element => {
  const theme = useTheme()
  const tabs = useTabs('Tabs.List')
  const { reportLayout, select, activation } = tabs
  const reduceMotion = useReducedMotion()
  const row = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  // Automatic activation: the arrow keys select as they move.
  const roving = useRovingFocus({
    orientation: 'horizontal',
    typeahead: false,
    onMove: (item) => {
      const next = (item as Element).getAttribute('data-value')
      if (activation === 'automatic' && next !== null) select(next)
    },
  })
  const selectedLayout = tabs.selected !== null ? (tabs.layouts[tabs.selected] ?? null) : null

  // Where each tab is in the row, for the indicator: after each render and when it resizes.
  useLayoutEffect(() => {
    const measure = () => {
      row.current?.querySelectorAll<HTMLElement>('[role="tab"]').forEach((tab) => {
        const tabValue = tab.getAttribute('data-value')
        if (tabValue !== null) reportLayout(tabValue, { x: tab.offsetLeft, width: tab.offsetWidth })
      })
    }
    measure()
    if (!row.current || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(row.current)
    row.current.querySelectorAll('[role="tab"]').forEach((tab) => observer.observe(tab))
    return () => observer.disconnect()
  })

  // Bring the selected tab into view when it is (partly) scrolled out.
  const selectedX = selectedLayout?.x
  const selectedWidth = selectedLayout?.width
  useEffect(() => {
    const view = scroller.current
    if (fullWidth || !view || selectedX === undefined || selectedWidth === undefined || view.clientWidth === 0) return
    const { scrollLeft: x, clientWidth: width } = view
    const margin = theme.space[4]
    const behavior = reduceMotion ? 'auto' : 'smooth'
    if (selectedX < x) view.scrollTo?.({ left: Math.max(0, selectedX - margin), behavior })
    else if (selectedX + selectedWidth > x + width) view.scrollTo?.({ left: selectedX + selectedWidth - width + margin, behavior })
  }, [fullWidth, selectedX, selectedWidth, reduceMotion, theme.space])

  const content = (
    <div ref={row} className='dz-tabs-row' data-full-width={fullWidth || undefined} role='tablist' aria-label={accessibilityLabel} {...roving}>
      {children}
      <Indicator
        className='dz-tabs-bar'
        layout={selectedLayout}
        duration={reduceMotion ? 0 : theme.motion.duration.normal}
        easing={theme.motion.easing.standard}
      />
    </div>
  )

  return (
    <div className='dz-tabs-list' style={toCss(style)}>
      {fullWidth ? content : <div ref={scroller} className='dz-tabs-scroll'>{content}</div>}
    </div>
  )
}

/** One tab. */
export const TabsTab = ({ testID, value, label, icon, badge, disabled = false }: TabsTabProps): JSX.Element => {
  const tabs = useTabs('Tabs.Tab')
  const { register, select } = tabs
  useEffect(() => register({ value, disabled }), [register, value, disabled])

  const isSelected = tabs.selected === value
  const choose = () => {
    if (!disabled) select(value)
  }

  return (
    <div
      data-testid={testID}
      className='dz-tab'
      data-value={value}
      role='tab'
      id={tabs.idOf(value, 'tab')}
      aria-selected={isSelected}
      aria-disabled={disabled}
      aria-controls={tabs.idOf(value, 'panel')}
      // Only one tab is in the Tab order; the arrow keys move between them.
      tabIndex={value === tabs.tabStop ? 0 : -1}
      onClick={choose}
      {...activateKeys(choose, disabled)}
    >
      {icon ? <div aria-hidden className='dz-tab-icon'>{icon}</div> : null}
      <span className='dz-tab-label'>{label}</span>
      {typeof badge === 'string' || typeof badge === 'number' ? (
        <Badge size='sm' variant='subtle'>
          {badge}
        </Badge>
      ) : (
        (badge ?? null)
      )}
    </div>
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
    <div
      data-testid={testID}
      className='dz-tabs-panel'
      role='tabpanel'
      id={tabs.idOf(value, 'panel')}
      aria-labelledby={tabs.idOf(value, 'tab')}
      // The panel itself is reachable with Tab, for panels without controls.
      tabIndex={0}
      hidden={!isSelected}
      style={toCss(style)}
    >
      {children}
    </div>
  )
}

/**
 * Switches between views of the same screen. Tabs.Tab and Tabs.Panel are
 * matched by `value`. The arrow keys move between tabs (and select them,
 * unless `activation="manual"`); only the selected tab is in the Tab order.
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
