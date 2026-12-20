'use client'

import type { JSX, Ref } from 'react'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BaseCss, colorVar, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { DIVIDER_CSS } from './divider.styles.web'
import type { DividerProps } from './divider.type'

export const Divider = ({
  ref,
  testID,
  orientation = 'horizontal',
  label,
  decorative = false,
  color = 'border',
  style,
  labelStyle,
  className,
  ...commonProps
}: DividerProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  const lineColor = color === 'border' ? undefined : { backgroundColor: colorVar(color, theme) }
  const sheets = (
    <>
      <BaseCss />
      <Css id='dz-divider' css={DIVIDER_CSS} />
    </>
  )

  if (label && orientation === 'horizontal') {
    // The text is what screen readers read; the lines around it only decorate.
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        data-testid={testID}
        className={cx('dz-divider-labelled', className)}
        style={mergeCss(styleProps, toCss(style))}
      >
        {sheets}
        <div aria-hidden className='dz-divider' style={lineColor} />
        <span className='dz-divider-label' style={toCss(labelStyle)}>
          {label}
        </span>
        <div aria-hidden className='dz-divider' style={lineColor} />
      </div>
    )
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-divider', className)}
      data-orientation={orientation}
      {...(decorative ? { 'aria-hidden': true } : { role: 'separator', 'aria-orientation': orientation })}
      style={mergeCss(lineColor, styleProps, toCss(style))}
    >
      {sheets}
    </div>
  )
}
