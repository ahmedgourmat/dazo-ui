'use client'

import { useCallback, type JSX, type Ref } from 'react'
import { useStyleProps } from '../../hooks/style-props.web'
import { BOX, BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import type { ScrollHandle } from '../../styles/style.types'
import type { ContainerProps } from './container.type'

// Scrollable: an element that scrolls vertically, around one that holds the
// children and takes the styles, like React Native's ScrollView and its
// contentContainerStyle.
const CSS =
  `:where(.dz-container){${BOX}}` +
  `:where(.dz-scroll){${BOX}flex-grow:1;flex-shrink:1;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}`

type ScrollOptions = { x?: number; y?: number; animated?: boolean }

/**
 * Gives the scrolling element React Native's ScrollView methods, so the same
 * ref code works on every platform: scrollTo({ x, y, animated }) and
 * scrollToEnd({ animated }). DOM calls (scrollTo({ top }), scrollTo(0, 100)) still work.
 */
const withScrollMethods = (element: HTMLDivElement): HTMLDivElement & ScrollHandle => {
  const scroller = element as HTMLDivElement & ScrollHandle
  // jsdom has no Element.scrollTo.
  const domScrollTo = (...args: unknown[]): void => (Element.prototype.scrollTo as ((...a: unknown[]) => void) | undefined)?.apply(element, args)
  scroller.scrollTo = ((...args: unknown[]) => {
    const options = args[0]
    if (typeof options === 'object' && options !== null && ('x' in options || 'y' in options || 'animated' in options)) {
      const { x, y, animated = true } = options as ScrollOptions
      domScrollTo({ left: x, top: y, behavior: animated ? 'smooth' : 'auto' })
    } else {
      domScrollTo(...args)
    }
  }) as ScrollHandle['scrollTo'] & HTMLElement['scrollTo']
  scroller.scrollToEnd = ({ animated = true } = {}) =>
    domScrollTo({ top: element.scrollHeight, behavior: animated ? 'smooth' : 'auto' })
  return scroller
}

const setRef = <T,>(ref: Ref<T> | undefined, value: T | null): void => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

export const Container = ({ ref, testID, children, scrollable = false, style, css, className, ...commonProps }: ContainerProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const boxStyle = mergeCss(styleProps, toCss(css), toCss(style))
  const scrollRef = useCallback(
    (element: HTMLDivElement | null) => setRef(ref as Ref<HTMLDivElement> | undefined, element && withScrollMethods(element)),
    [ref],
  )
  const sheets = (
    <>
      <BaseCss />
      <Css id='dz-container' css={CSS} />
    </>
  )

  if (scrollable) {
    return (
      <div ref={scrollRef} data-testid={testID} className={cx('dz-scroll', className)}>
        {sheets}
        <div className='dz-container' style={boxStyle}>
          {children}
        </div>
      </div>
    )
  }

  return (
    <div ref={ref as Ref<HTMLDivElement>} data-testid={testID} className={cx('dz-container', className)} style={boxStyle}>
      {sheets}
      {children}
    </div>
  )
}
