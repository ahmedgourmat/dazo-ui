'use client'

import type { JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { BADGE_CSS } from './badge.styles.web'
import type { BadgeProps } from './badge.type'

// The placeholder's text: only the label's size, so the pill is as wide as before.
const SKELETON_TEXT = {
  sm: { fontSize: 'var(--dz-font-size-xs)', lineHeight: 'var(--dz-leading-xs)', whiteSpace: 'nowrap' },
  md: { fontSize: 'var(--dz-font-size-sm)', lineHeight: 'var(--dz-leading-sm)', whiteSpace: 'nowrap' },
} as const

const isLabel = (children: unknown): children is string | number => typeof children === 'string' || typeof children === 'number'

/**
 * A short status label. The text carries the meaning; color adds to it.
 * Solid badges put the tone's foreground color on the tone, which reaches
 * 4.5:1 in both modes. Subtle and outline badges keep the text neutral and
 * show the tone as a dot, because status colors are too light for small text.
 */
const BadgeBase = ({
  ref,
  testID,
  children,
  tone = 'neutral',
  variant = 'solid',
  size = 'md',
  icon,
  style,
  labelStyle,
  className,
  ...commonProps
}: BadgeProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  // Neutral badges need no dot: there is no status to show.
  const dot = variant !== 'solid' && tone !== 'neutral'

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-badge', className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-badge' css={BADGE_CSS} />
      {icon ? <div aria-hidden className='dz-badge-icon'>{icon}</div> : dot ? <div aria-hidden className='dz-badge-dot' /> : null}
      {isLabel(children) ? <span className='dz-badge-label' style={toCss(labelStyle)}>{children}</span> : children}
    </div>
  )
}

// Inside <Skeleton loading>: a pill as wide as the label.
const BadgeSkeleton = (props: BadgeProps): JSX.Element => {
  const { children, size = 'md', style, labelStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])

  return (
    // No border: the placeholder is as wide as the label and its padding.
    <SkeletonBox className='dz-badge' data={{ 'data-size': size }} style={[{ borderWidth: 0 }, styleProps, toCss(style)]}>
      <Css id='dz-badge' css={BADGE_CSS} />
      <span className='dz-text' style={mergeCss(SKELETON_TEXT[size], toCss(labelStyle), HIDDEN_TEXT)}>
        {isLabel(children) ? children : ' '}
      </span>
    </SkeletonBox>
  )
}

export const Badge: (props: BadgeProps) => JSX.Element = withSkeleton(BadgeBase, BadgeSkeleton)
