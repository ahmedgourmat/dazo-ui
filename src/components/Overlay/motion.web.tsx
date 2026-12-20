'use client'

import type { HTMLAttributes, JSX, ReactNode, Ref } from 'react'
import { BOX, Css, mergeCss, toCss, type StyleInput } from '../../styles/css.web'
import type { MotionFrom } from './motion.type'

export type { MotionFrom }

export interface MotionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
  ref?: Ref<HTMLDivElement>
  testID?: string
  /** The element's id (React Native's name for it; `id` works too). */
  nativeID?: string
  /** none: clicks go through it. box-none: through it but not its children. */
  pointerEvents?: 'auto' | 'none' | 'box-none'
  /** Drawn in its resting state when true, in `from` when false. */
  visible: boolean
  from: MotionFrom
  /** ms; 0 jumps without animating (reduced motion). */
  duration: number
  /** Cubic bézier points, e.g. theme.motion.easing.standard. */
  easing: readonly number[]
  style?: StyleInput
  children?: ReactNode
}

const length = (value: number | string): string => (typeof value === 'number' ? `${value}px` : value)

// The same transform functions at rest and in `from`, so CSS can animate between them.
const transformOf = (from: MotionFrom, rest: boolean): string | undefined =>
  [
    from.translateX !== undefined ? `translateX(${rest ? '0px' : length(from.translateX)})` : '',
    from.translateY !== undefined ? `translateY(${rest ? '0px' : length(from.translateY)})` : '',
    from.scale !== undefined ? `scale(${rest ? 1 : from.scale})` : '',
  ]
    .filter(Boolean)
    .join(' ') || undefined

// A caller's class replaces dz-motion and brings the box defaults itself, so
// no two sheets compete over one element.
const CSS =
  `:where(.dz-motion){${BOX}}:where([data-pointer-events="none"],[data-pointer-events="box-none"]){pointer-events:none}` +
  ':where([data-pointer-events="box-none"]>*){pointer-events:auto}'

/** Animates between `from` and the resting state with a CSS transition. */
export const Motion = ({
  ref,
  testID,
  nativeID,
  pointerEvents,
  visible,
  from,
  duration,
  easing,
  style,
  className,
  children,
  ...rest
}: MotionProps): JSX.Element => (
  <div
    ref={ref}
    id={nativeID}
    data-testid={testID}
    data-pointer-events={pointerEvents}
    {...rest}
    className={className ?? 'dz-motion'}
    style={mergeCss(toCss(style), {
      opacity: visible ? 1 : (from.opacity ?? 1),
      transform: transformOf(from, visible),
      transition: duration > 0 ? `opacity ${duration}ms cubic-bezier(${easing.join(', ')}), transform ${duration}ms cubic-bezier(${easing.join(', ')})` : undefined,
    })}
  >
    <Css id='dz-motion' css={CSS} />
    {children}
  </div>
)
