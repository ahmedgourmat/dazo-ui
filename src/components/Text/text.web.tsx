'use client'

import type { CSSProperties, JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BaseCss, colorVar, Css, cx, mergeCss, sizeStep, toCss } from '../../styles/css.web'
import type { Theme } from '../../styles/theme'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { useTextContent } from './text.logic'
import { TEXT_CSS } from './text.styles.web'
import type { TextProps } from './text.type'

const px = (value: number): string => `${value}px`

/** The text props as inline CSS, in the order native applies them. */
const textCss = (props: TextProps, theme: Theme): CSSProperties => {
  const { size, color, fontSize, fontWeight, fontFamily, fontStyle, lineHeight, textAlign, textTransform, textDecorationLine, letterSpacing } = props
  const step = size && sizeStep(size)
  return {
    // A size from the scale brings its own line height.
    ...(step && { fontSize: `var(--dz-font-size-${step})`, lineHeight: `var(--dz-leading-${step})` }),
    ...(color && { color: colorVar(color, theme) }),
    // A custom size without a custom line height: one that fits it,
    // so large text isn't clipped by the variant's smaller one.
    ...(fontSize !== undefined && { fontSize: px(fontSize), lineHeight: px(Math.round(fontSize * 1.4)) }),
    ...(fontWeight && { fontWeight }),
    ...(fontFamily && { fontFamily }),
    ...(fontStyle && { fontStyle }),
    ...(lineHeight !== undefined && { lineHeight: px(lineHeight) }),
    ...(textAlign && { textAlign }),
    ...(textTransform && { textTransform }),
    ...(textDecorationLine && { textDecorationLine }),
    ...(letterSpacing !== undefined && { letterSpacing: px(letterSpacing) }),
  } as CSSProperties
}

/** data-lines and the clamp variable for `lines`. */
const clamp = (lines: number | undefined): { 'data-lines'?: string; style?: CSSProperties } =>
  lines === undefined ? {}
    : lines === 1 ? { 'data-lines': '1' }
      : { 'data-lines': 'many', style: { '--dz-lines': lines } as CSSProperties }

const TextBase = (props: TextProps): JSX.Element => {
  const { ref, testID, children, variant = 'default', lines, letters, style, className, ...rest } = props
  const theme = useTheme()
  const [commonProps] = splitCommonProps(rest)
  const styleProps = useStyleProps(commonProps)
  const { displayText, numberOfLines } = useTextContent({ children, lines, letters })
  const lineClamp = clamp(numberOfLines)

  return (
    <span
      ref={ref as Ref<HTMLSpanElement>}
      data-testid={testID}
      className={cx('dz-text', className)}
      data-variant={variant}
      data-lines={lineClamp['data-lines']}
      style={mergeCss(lineClamp.style, styleProps, textCss(props, theme), toCss(style))}
    >
      <BaseCss />
      <Css id='dz-text' css={TEXT_CSS} />
      {displayText}
    </span>
  )
}

// Inside <Skeleton loading>: a block as big as the text, which stays invisible
// inside it. Pass placeholder text while the real text loads.
const TextSkeleton = (props: TextProps): JSX.Element => {
  const theme = useTheme()
  const { displayText, numberOfLines } = useTextContent(props)
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const lineClamp = clamp(numberOfLines)

  return (
    <SkeletonBox style={[{ alignSelf: 'flex-start', borderRadius: 'var(--dz-radius-sm)' }, styleProps]}>
      <span
        className='dz-text'
        data-variant={props.variant ?? 'default'}
        data-lines={lineClamp['data-lines']}
        style={mergeCss(lineClamp.style, textCss(props, theme), toCss(props.style), HIDDEN_TEXT)}
      >
        <Css id='dz-text' css={TEXT_CSS} />
        {displayText}
      </span>
    </SkeletonBox>
  )
}

export const Text: (props: TextProps) => JSX.Element = withSkeleton(TextBase, TextSkeleton)
