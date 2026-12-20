'use client'

import type { JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BOX, BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { SWEEP, UNKNOWN_SHARE } from './progress.constants'
import type { ProgressProps } from './progress.type'

const TONES = ['danger', 'success', 'warning', 'info'] as const

const CSS =
  `:where(.dz-progress){${BOX}align-self:stretch;background-color:var(--dz-color-secondary);border-radius:var(--dz-radius-full);height:8px;overflow:hidden}` +
  ':where(.dz-progress[data-size="sm"]){height:4px}' +
  `:where(.dz-progress-bar){${BOX}background-color:var(--dz-color-primary);border-radius:var(--dz-radius-full);height:100%}` +
  TONES.map((tone) => `:where(.dz-progress[data-tone="${tone}"]>.dz-progress-bar){background-color:var(--dz-color-${tone})}`).join('') +
  // Unknown progress: a bar 40% of the track sweeps from just off the left edge
  // (-100% of itself) to just off the right edge (250% of itself). With reduced
  // motion it stays still in the middle of the track.
  '@keyframes dz-sweep{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}' +
  `:where(.dz-progress-bar[data-unknown]){animation:dz-sweep ${SWEEP}ms ease-in-out infinite}` +
  `@media (prefers-reduced-motion:reduce){:where(.dz-progress-bar[data-unknown]){animation:none;margin-left:${((1 - UNKNOWN_SHARE) / 2) * 100}%}}`

const ProgressBase = ({
  ref,
  testID,
  value,
  max = 100,
  label,
  tone = 'neutral',
  size = 'md',
  style,
  className,
  ...commonProps
}: ProgressProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const known = value !== undefined
  const share = known ? Math.min(1, Math.max(0, value / (max || 1))) : UNKNOWN_SHARE

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-progress', className)}
      data-tone={tone}
      data-size={size}
      role='progressbar'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={known ? max : undefined}
      aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-progress' css={CSS} />
      <div className='dz-progress-bar' data-unknown={known ? undefined : true} style={{ width: `${share * 100}%` }} />
    </div>
  )
}

// Inside <Skeleton loading>: the empty track.
const ProgressSkeleton = (props: ProgressProps): JSX.Element => {
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  return (
    <SkeletonBox className='dz-progress' data={{ 'data-size': props.size ?? 'md' }} style={[styleProps, toCss(props.style)]}>
      <Css id='dz-progress' css={CSS} />
    </SkeletonBox>
  )
}

export const Progress: (props: ProgressProps) => JSX.Element = withSkeleton(ProgressBase, ProgressSkeleton)
