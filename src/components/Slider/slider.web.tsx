'use client'

import { useRef, type JSX, type Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { formFieldProps } from '../FormField/form-field.context'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { SCALE, SIZES, TOUCH, useSlider, type LooseProps } from './slider.logic'
import type { SliderProps } from './slider.type'

const SMALL = 'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);'

const CSS =
  `:where(.dz-slider){${BOX}align-self:stretch;gap:var(--dz-space-2)}` +
  ':where(.dz-slider[data-vertical]){align-items:center;align-self:flex-start;min-height:160px}' +
  ':where(.dz-slider[data-disabled]){opacity:.5}' +
  `:where(.dz-slider-header){${BOX}align-items:baseline;flex-direction:row;gap:8px;justify-content:space-between}` +
  `:where(.dz-slider-label){${TEXT}${SMALL}color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}` +
  `:where(.dz-slider-value){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);font-variant-numeric:tabular-nums}` +
  // Swipes across the track still scroll the page; along it, they drag.
  `:where(.dz-slider-area){${BOX}cursor:pointer;justify-content:center;touch-action:pan-y;user-select:none}` +
  ':where(.dz-slider[data-vertical] .dz-slider-area){align-items:center;flex:1 1 0%;justify-content:flex-start;touch-action:pan-x}' +
  ':where(.dz-slider[data-disabled] .dz-slider-area){cursor:default}' +
  `:where(.dz-slider-rail){${BOX}align-self:stretch;background-color:var(--dz-color-secondary);flex-direction:row}` +
  ':where(.dz-slider[data-vertical] .dz-slider-rail){align-self:auto;flex:1 1 0%;flex-direction:column-reverse}' +
  `:where(.dz-slider-segment){${BOX}flex-basis:0;transition:flex-grow var(--dz-duration-fast) var(--dz-easing-standard)}` +
  ':where(.dz-slider[data-dragging] .dz-slider-segment){transition:none}' +
  '@media (prefers-reduced-motion:reduce){:where(.dz-slider-segment){transition:none}}' +
  ':where(.dz-slider-segment[data-filled]){background-color:var(--dz-color-primary)}' +
  `:where(.dz-slider-slot){${BOX}align-self:stretch;width:0}:where(.dz-slider[data-vertical] .dz-slider-slot){height:0;width:auto}` +
  `:where(.dz-slider-thumb){${BOX}background-color:var(--dz-color-surface-elevated);border:2px solid var(--dz-color-primary);` +
  'box-shadow:var(--dz-shadow-sm);outline:none;position:absolute}' +
  `:where(.dz-slider-thumb:focus-visible){${FOCUS_RING}}`

const SliderBase = (props: SliderProps): JSX.Element => {
  const {
    ref,
    testID,
    range = false,
    orientation = 'horizontal',
    size = 'md',
    label,
    showValueLabel = false,
    formatValue,
    thumbLabels = ['Minimum', 'Maximum'],
    style,
    className,
    ...rest
  } = props as LooseProps
  const styleProps = useStyleProps(splitCommonProps(rest)[0])
  const area = useRef<HTMLDivElement>(null)
  const { values, fractions, min, top, disabled, dragging, setFocused, thumbs, onKeyDown, name, formField } = useSlider(props, area)

  const vertical = orientation === 'vertical'
  const { track, thumb } = SIZES[size]
  const radius = thumb / 2
  const format = formatValue ?? String

  // The track is a row of segments (column on a vertical slider, from the
  // bottom) with the thumbs between them, sized by flex-grow: the layout puts
  // the thumbs in place, mirrored right to left with the page.
  const segment = (fraction: number, filled: boolean) => (
    <div
      className='dz-slider-segment'
      data-filled={filled || undefined}
      style={{ flexGrow: Math.round(fraction * SCALE), ...(filled && { borderRadius: track / 2 }) }}
    />
  )

  const renderThumb = (index: number) => {
    const v = values[index]
    const thumbName = range ? [name, thumbLabels[index]].filter(Boolean).join(', ') : name
    return (
      <div key={`thumb-${index}`} className='dz-slider-slot'>
        <div
          ref={(node) => {
            thumbs.current[index] = node
          }}
          data-testid={testID ? `${testID}-thumb${range ? `-${index}` : ''}` : undefined}
          className='dz-slider-thumb'
          role='slider'
          aria-label={thumbName}
          aria-valuemin={range && index === 1 ? values[0] : min}
          aria-valuemax={range && index === 0 ? values[1] : top}
          aria-valuenow={v}
          aria-valuetext={formatValue ? formatValue(v) : undefined}
          aria-orientation={orientation}
          aria-disabled={disabled}
          {...formFieldProps(formField, 'own')}
          // Each thumb is in the Tab order; the arrow keys move it.
          tabIndex={disabled ? -1 : 0}
          onKeyDown={disabled ? undefined : onKeyDown(index)}
          onFocus={() => setFocused(index)}
          onBlur={() => setFocused(null)}
          style={{
            width: thumb,
            height: thumb,
            borderRadius: radius,
            ...(vertical ? { top: -radius, left: (track - thumb) / 2 } : { left: -radius, top: (track - thumb) / 2 }),
          }}
        />
      </div>
    )
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-slider', className)}
      data-vertical={vertical || undefined}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-slider' css={CSS} />
      {label || showValueLabel ? (
        <div className='dz-slider-header'>
          {label ? <span className='dz-slider-label'>{label}</span> : null}
          {/* Screen readers hear the value on the thumb. */}
          {showValueLabel ? <span aria-hidden className='dz-slider-value'>{values.map((v) => format(v)).join(' – ')}</span> : null}
        </div>
      ) : null}
      <div
        ref={area}
        data-testid={testID ? `${testID}-track` : undefined}
        className='dz-slider-area'
        style={vertical ? { width: Math.max(TOUCH, thumb), paddingTop: radius, paddingBottom: radius } : { height: Math.max(TOUCH, thumb), paddingLeft: radius, paddingRight: radius }}
      >
        <div className='dz-slider-rail' style={{ borderRadius: track / 2, ...(vertical ? { width: track } : { height: track }) }}>
          {range ? (
            <>
              {segment(fractions[0], false)}
              {renderThumb(0)}
              {segment(fractions[1] - fractions[0], true)}
              {renderThumb(1)}
              {segment(1 - fractions[1], false)}
            </>
          ) : (
            <>
              {segment(fractions[0], true)}
              {renderThumb(0)}
              {segment(1 - fractions[0], false)}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Inside <Skeleton loading>: the header and the track, where they will be.
const SliderSkeleton = (props: SliderProps): JSX.Element => {
  const theme = useTheme()
  const { size = 'md', orientation = 'horizontal', label, showValueLabel, style } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const { track, thumb } = SIZES[size]
  const vertical = orientation === 'vertical'
  return (
    <div aria-hidden className='dz-slider' data-vertical={vertical || undefined} style={mergeCss(styleProps, toCss(style))}>
      <BaseCss />
      <Css id='dz-slider' css={CSS} />
      {label || showValueLabel ? <SkeletonBox style={{ height: theme.leading.sm, width: 96, borderRadius: 'var(--dz-radius-sm)' }} /> : null}
      <div
        className='dz-box'
        style={vertical ? { width: Math.max(TOUCH, thumb), flex: '1 1 0%', alignItems: 'center' } : { height: Math.max(TOUCH, thumb), justifyContent: 'center' }}
      >
        <SkeletonBox style={[vertical ? { width: track, flex: 1 } : { height: track }, { borderRadius: track / 2 }]} />
      </div>
    </div>
  )
}

/**
 * Picks a number, or a range with two thumbs, by dragging along a track. A
 * press on the track moves the nearest thumb there. The arrow, Page Up /
 * Page Down, Home and End keys move the focused thumb.
 */
export const Slider: (props: SliderProps) => JSX.Element = withSkeleton(SliderBase, SliderSkeleton)
