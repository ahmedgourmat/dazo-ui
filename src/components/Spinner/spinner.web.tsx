'use client'

import type { JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { Spin } from '../../primitives/spin.web'
import { useTheme } from '../../providers'
import { BOX, BaseCss, colorVar, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SpinnerProps } from './spinner.type'

// iOS only draws 'small' (20) and 'large' (36), so sm is a scaled 'small': it
// looks 16 wide and takes 20 of layout, the same on every platform.
const SIZES = {
  sm: { diameter: 20, scale: 0.8 },
  md: { diameter: 20, scale: 1 },
  lg: { diameter: 36, scale: 1 },
} as const

// The placeholder's circle: the size the indicator looks.
const DIAMETERS = { sm: 16, md: 20, lg: 36 } as const

const CSS = `:where(.dz-spinner){${BOX}align-items:center;align-self:flex-start;justify-content:center}`

/**
 * A themed loading indicator. It keeps spinning when the user asks for less
 * motion: it is essential feedback, and it doesn't move across the screen.
 */
const SpinnerBase = ({
  ref,
  testID,
  size = 'md',
  color = 'foreground',
  label = 'Loading',
  style,
  className,
  ...commonProps
}: SpinnerProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-spinner', className)}
      // One element for screen readers, named by the label.
      role='progressbar'
      aria-label={label}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-spinner' css={CSS} />
      {/* A box of its own for the scale: the ring's own transform turns it. */}
      <span aria-hidden style={{ display: 'flex', transform: SIZES[size].scale !== 1 ? `scale(${SIZES[size].scale})` : undefined }}>
        <Spin diameter={SIZES[size].diameter} color={colorVar(color, theme)} />
      </span>
    </div>
  )
}

// Inside <Skeleton loading>: a circle the size of the indicator.
const SpinnerSkeleton = (props: SpinnerProps): JSX.Element => {
  const diameter = DIAMETERS[props.size ?? 'md']
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  return (
    <SkeletonBox
      style={[{ alignSelf: 'flex-start', width: diameter, height: diameter, borderRadius: diameter / 2 }, styleProps, toCss(props.style)]}
    />
  )
}

export const Spinner: (props: SpinnerProps) => JSX.Element = withSkeleton(SpinnerBase, SpinnerSkeleton)
