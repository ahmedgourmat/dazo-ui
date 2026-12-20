'use client'

import type { JSX, ReactNode, Ref } from 'react'
import { BaseCss, Css, cx, mergeCss, toCss, type StyleInput } from '../../styles/css.web'
import { PULSE } from './skeleton.context'

export { HIDDEN_TEXT } from './skeleton-color'

export type SkeletonBoxProps = {
  ref?: Ref<HTMLDivElement>
  /** The component's own class, which gives the box its size and shape. */
  className?: string
  /** The data-* attributes that class reads (size, variant, …). */
  data?: Record<`data-${string}`, string | number | boolean | undefined>
  style?: StyleInput
  /** Content that only gives the box its size, such as a label in a transparent color. */
  children?: ReactNode
  testID?: string
}

const CSS =
  `.dz-skeleton{animation:dz-pulse ${PULSE}ms ease-in-out infinite}` +
  '@media (prefers-reduced-motion:reduce){.dz-skeleton{animation:none}}'

// Painted over the component's own colors and borders, so they never show through.
const FILL = { backgroundColor: 'var(--dz-skeleton)', borderColor: 'transparent' } as const

/**
 * The shape every placeholder is drawn with: the component's box, filled with
 * the placeholder color and pulsing with a CSS animation. Hidden from screen
 * readers; the `<Skeleton>` around it announces that the content is loading.
 */
export const SkeletonBox = ({ ref, className, data, style, children, testID }: SkeletonBoxProps): JSX.Element => (
  <div
    ref={ref}
    data-testid={testID}
    aria-hidden
    className={cx(className ?? 'dz-box', 'dz-skeleton')}
    style={mergeCss(toCss(style), FILL)}
    {...data}
  >
    <BaseCss />
    <Css id='dz-skeleton' css={CSS} />
    {children}
  </div>
)
