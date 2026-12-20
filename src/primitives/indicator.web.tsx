'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type JSX } from 'react'
import { BOX, Css, cx, mergeCss, toCss, type StyleInput } from '../styles/css.web'

/** The selected item's box: x from the container's left edge. */
export type IndicatorLayout = { x: number; width: number }

export type IndicatorProps = {
  /** Null until the selected item is measured (or when nothing is selected): nothing is drawn. */
  layout: IndicatorLayout | null
  /** Unused on the web: x is always from the left edge. */
  containerWidth?: number
  /** ms; 0 jumps (reduced motion). */
  duration: number
  easing: readonly number[]
  className?: string
  /** Its look and vertical position: height, top or bottom, color, radius. */
  style?: StyleInput
}

const CSS = `:where(.dz-indicator){${BOX}left:0;pointer-events:none;position:absolute}`

/**
 * The bar or thumb under the selected tab or segment, moved with a CSS
 * transition. `layout.x` is measured from the container's left edge, in
 * left-to-right and right-to-left pages alike, so it is applied from the left.
 */
export const Indicator = ({ layout, duration, easing, className, style }: IndicatorProps): JSX.Element | null => {
  if (!layout) return null
  const curve = `${duration}ms cubic-bezier(${easing.join(', ')})`
  return (
    <div
      aria-hidden
      className={cx('dz-indicator', className)}
      style={mergeCss(toCss(style), {
        width: layout.width,
        transform: `translateX(${layout.x}px)`,
        transition: duration > 0 ? `transform ${curve}, width ${curve}` : undefined,
      })}
    >
      <Css id='dz-indicator' css={CSS} />
    </div>
  )
}

/**
 * Where each item is inside its container, for the Indicator: measured after
 * every render and when the container changes size.
 */
export const useItemLayouts = (): {
  layouts: Record<string, IndicatorLayout>
  itemRef: (key: string) => (element: HTMLElement | null) => void
  containerRef: (element: HTMLElement | null) => void
} => {
  const items = useRef(new Map<string, HTMLElement>())
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const [layouts, setLayouts] = useState<Record<string, IndicatorLayout>>({})

  const measure = useCallback(() => {
    const next: Record<string, IndicatorLayout> = {}
    for (const [key, element] of items.current) next[key] = { x: element.offsetLeft, width: element.offsetWidth }
    setLayouts((current) => {
      const same =
        Object.keys(next).length === Object.keys(current).length &&
        Object.entries(next).every(([key, box]) => current[key]?.x === box.x && current[key]?.width === box.width)
      return same ? current : next
    })
  }, [])

  // After every render: a label or the set of items may have changed. Reading
  // the layout and storing it is what this effect is for; it settles at once.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- measuring the DOM
  useLayoutEffect(measure)

  useEffect(() => {
    if (!container || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [container, measure])

  const itemRef = useCallback(
    (key: string) => (element: HTMLElement | null) => {
      if (element) items.current.set(key, element)
      else items.current.delete(key)
    },
    [],
  )

  return { layouts, itemRef, containerRef: setContainer }
}
