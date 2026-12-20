'use client'

import { useEffect, useRef, useState, type JSX } from 'react'
import { BOX, Css } from '../styles/css.web'
import type { CollapseProps } from './collapse.type'

export type { CollapseProps } from './collapse.type'

const CSS = `:where(.dz-collapse){${BOX}overflow:hidden}:where(.dz-collapse-content){${BOX}}`

/**
 * Content that opens and closes by animating its height with CSS. The
 * content keeps its natural height inside (and stays measured while closed),
 * so the height is always known. Closed, it is `visibility: hidden`: out of
 * the Tab order and the accessibility tree, after the closing transition.
 */
export const Collapse = ({ open, duration, easing, nativeID, accessibility, children }: CollapseProps): JSX.Element => {
  const content = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  const animate = duration > 0 && height !== null
  const curve = `cubic-bezier(${easing.join(', ')})`

  useEffect(() => {
    const element = content.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      id={nativeID}
      {...accessibility}
      aria-hidden={!open}
      className='dz-collapse'
      style={{
        // Unknown height (before the first measure): no limit while open.
        height: open ? (height ?? undefined) : 0,
        visibility: open ? 'visible' : 'hidden',
        ...(animate && {
          transitionProperty: 'height, visibility',
          transitionDuration: `${duration}ms, 0s`,
          transitionTimingFunction: `${curve}, linear`,
          // Visible at once when opening; hidden only once it has closed.
          transitionDelay: `0s, ${open ? 0 : duration}ms`,
        }),
      }}
    >
      <Css id='dz-collapse' css={CSS} />
      <div ref={content} className='dz-collapse-content'>
        {children}
      </div>
    </div>
  )
}
