'use client'

import { useState, type JSX, type Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, mergeCss, TEXT, toCss } from '../../styles/css.web'
import type { Theme } from '../../styles/theme'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { initialsOf, SIZES } from './avatar.logic'
import type { AvatarProps } from './avatar.type'

export { initialsOf }

const CSS =
  `:where(.dz-avatar){${BOX}align-items:center;background-color:var(--dz-color-secondary);justify-content:center;overflow:hidden}` +
  `:where(.dz-avatar-initials){${TEXT}color:var(--dz-color-secondary-foreground);font-family:var(--dz-font-family-semibold);font-weight:var(--dz-font-weight-semibold)}` +
  ':where(.dz-avatar-image){height:100%;inset:0;object-fit:cover;position:absolute;width:100%}'

/** The box's size and corners: a circle, or a square with corners no rounder than a quarter of its side. */
const shapeOf = (size: NonNullable<AvatarProps['size']>, shape: AvatarProps['shape'], theme: Theme) => {
  const dimension = SIZES[size]
  return {
    width: dimension,
    height: dimension,
    borderRadius: shape === 'circle' ? dimension / 2 : Math.min(theme.radius.md, dimension / 4),
  }
}

const AvatarBase = ({
  ref,
  testID,
  name,
  src,
  size = 'md',
  shape = 'circle',
  style,
  labelStyle,
  className,
  ...commonProps
}: AvatarProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  // The URL that failed, so a new `src` gets its own chance to load.
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = Boolean(src) && failedSrc !== src
  const initials = name ? initialsOf(name) : ''

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-avatar', className)}
      // One element for screen readers, named by the person's name.
      {...(name ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })}
      style={mergeCss(shapeOf(size, shape, theme), styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-avatar' css={CSS} />
      {/* The initials sit under the image, so they show while it loads and if it fails. */}
      {initials ? (
        <span aria-hidden className='dz-avatar-initials' style={mergeCss({ fontSize: Math.round(SIZES[size] * 0.4) }, toCss(labelStyle))}>
          {initials}
        </span>
      ) : null}
      {showImage ? <img aria-hidden alt='' className='dz-avatar-image' src={src} onError={() => setFailedSrc(src)} /> : null}
    </div>
  )
}

// Inside <Skeleton loading>: the same circle or rounded square.
const AvatarSkeleton = (props: AvatarProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  return <SkeletonBox style={[shapeOf(props.size ?? 'md', props.shape ?? 'circle', theme), styleProps, toCss(props.style)]} />
}

export const Avatar: (props: AvatarProps) => JSX.Element = withSkeleton(AvatarBase, AvatarSkeleton)
