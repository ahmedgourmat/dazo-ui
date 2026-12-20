'use client'

import { useMemo, type JSX, type Ref } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { useReducedMotion } from '../../hooks/motion'
import { activateKeys } from '../../hooks/press.web'
import { useRovingFocus } from '../../hooks/roving-focus'
import { useStyleProps } from '../../hooks/style-props.web'
import { Indicator, useItemLayouts } from '../../primitives/indicator'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { mergeRefs } from '../Overlay/merge-refs'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SegmentedControlProps } from './segmented-control.type'

/** Space between the track's edge and the thumb. */
const INSET = 2

const THUMB = `background-color:var(--dz-color-surface-elevated);border-radius:calc(var(--dz-radius-md) - ${INSET}px);box-shadow:var(--dz-shadow-sm);`

const CSS =
  `:where(.dz-segmented){${BOX}align-items:stretch;align-self:flex-start;background-color:var(--dz-color-secondary);` +
  `border-radius:var(--dz-radius-md);flex-direction:row;height:var(--dz-control-height-md);padding:${INSET}px}` +
  ':where(.dz-segmented[data-size="sm"]){height:var(--dz-control-height-sm)}:where(.dz-segmented[data-size="lg"]){height:var(--dz-control-height-lg)}' +
  ':where(.dz-segmented[data-full-width]){align-self:stretch}' +
  ':where(.dz-segmented[aria-disabled="true"]){opacity:.5}' +
  `:where(.dz-segmented-thumb){${THUMB}bottom:${INSET}px;top:${INSET}px}` +
  `:where(.dz-segment){${BOX}align-items:center;border-radius:calc(var(--dz-radius-md) - ${INSET}px);cursor:pointer;flex-direction:row;` +
  'gap:var(--dz-space-1-5);justify-content:center;outline:none;padding:0 var(--dz-space-3)}' +
  ':where(.dz-segmented[data-full-width] .dz-segment){flex:1 1 0%}' +
  // Before the thumb is measured (server rendering), the selected segment draws it.
  `:where(.dz-segment[data-thumb]){${THUMB}}` +
  ':where(.dz-segment[aria-disabled="true"]){cursor:default}' +
  ':where(.dz-segmented:not([aria-disabled="true"]) .dz-segment[aria-disabled="true"]){opacity:.5}' +
  `:where(.dz-segment:focus-visible){${FOCUS_RING}}` +
  '@media (hover:hover){:where(.dz-segment[aria-checked="false"]:not([aria-disabled="true"]):hover){opacity:.8}}' +
  `:where(.dz-segment-icon){${BOX}}` +
  `:where(.dz-segment-label){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);font-weight:var(--dz-font-weight-regular);line-height:var(--dz-leading-sm);' +
  'max-width:100%;overflow:hidden;overflow-wrap:normal;position:relative;text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-segmented[data-size="lg"] .dz-segment-label){font-size:var(--dz-font-size-base);line-height:var(--dz-leading-base)}' +
  ':where(.dz-segment[aria-checked="true"] .dz-segment-label){color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}'

const SegmentedControlBase = ({
  ref,
  testID,
  options,
  value,
  defaultValue,
  onChange,
  size = 'md',
  fullWidth = false,
  disabled = false,
  accessibilityLabel,
  style,
  className,
  ...commonProps
}: SegmentedControlProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  const reduceMotion = useReducedMotion()
  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue ?? null)
  const { layouts, itemRef, containerRef } = useItemLayouts()
  const rootRef = useMemo(() => mergeRefs(ref as Ref<HTMLDivElement> | undefined, containerRef), [ref, containerRef])

  const pick = (next: string) => {
    if (next === selected) return
    setSelected(next)
    onChange?.(next)
  }
  // A radio group selects as the arrow keys move focus.
  const roving = useRovingFocus({
    orientation: 'both',
    typeahead: false,
    onMove: (item) => {
      const next = (item as Element).getAttribute('data-value')
      if (next !== null && !disabled) pick(next)
    },
  })

  const selectedOption = options.find((option) => option.value === selected)
  // The one segment Tab reaches: the selected one, or the first that can be picked.
  const tabStop = selectedOption && !selectedOption.disabled ? selectedOption.value : options.find((option) => !option.disabled)?.value
  const thumb = selectedOption ? (layouts[selectedOption.value] ?? null) : null

  return (
    <div
      ref={rootRef}
      data-testid={testID}
      className={cx('dz-segmented', className)}
      data-size={size}
      data-full-width={fullWidth || undefined}
      role='radiogroup'
      aria-label={accessibilityLabel}
      aria-disabled={disabled}
      {...roving}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-segmented' css={CSS} />
      <Indicator
        className='dz-segmented-thumb'
        layout={thumb}
        duration={reduceMotion ? 0 : theme.motion.duration.normal}
        easing={theme.motion.easing.standard}
      />
      {options.map((option) => {
        const isSelected = option.value === selected
        const off = disabled || Boolean(option.disabled)
        const choose = () => {
          if (!off) pick(option.value)
        }
        return (
          <div
            key={option.value}
            ref={itemRef(option.value)}
            className='dz-segment'
            data-value={option.value}
            data-thumb={(isSelected && !thumb) || undefined}
            role='radio'
            aria-checked={isSelected}
            aria-disabled={off}
            // Only one segment is in the Tab order; the arrow keys move between them.
            tabIndex={option.value === tabStop ? 0 : -1}
            onClick={choose}
            {...activateKeys(choose, off)}
          >
            {option.icon ? <div aria-hidden className='dz-segment-icon'>{option.icon}</div> : null}
            <span className='dz-segment-label'>{option.label}</span>
          </div>
        )
      })}
    </div>
  )
}

// Inside <Skeleton loading>: the track's size.
const SegmentedControlSkeleton = ({ size = 'md', fullWidth, options, style }: SegmentedControlProps): JSX.Element => (
  <SkeletonBox
    style={[
      {
        height: `var(--dz-control-height-${size})`,
        borderRadius: 'var(--dz-radius-md)',
        width: fullWidth ? '100%' : Math.max(2, options.length) * 72,
      },
      toCss(style),
    ]}
  />
)

/**
 * A row of two to five mutually exclusive options, the selected one marked by
 * a sliding thumb: switching views or filters in place. The arrow keys move
 * and select (only the selected segment is in the Tab order).
 */
export const SegmentedControl: (props: SegmentedControlProps) => JSX.Element = withSkeleton(
  SegmentedControlBase,
  SegmentedControlSkeleton,
)
