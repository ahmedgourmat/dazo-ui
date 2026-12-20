'use client'

import type { JSX, Ref } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { activateKeys } from '../../hooks/press.web'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BOX, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SwitchProps } from './switch.type'

const SIZES = {
  sm: { width: 32, height: 18, thumb: 14 },
  md: { width: 44, height: 24, thumb: 20 },
} as const

const size = (name: keyof typeof SIZES): string => {
  const { width, height, thumb } = SIZES[name]
  const inset = (height - thumb) / 2
  return (
    `:where(.dz-switch[data-size="${name}"] .dz-switch-track){border-radius:${height / 2}px;height:${height}px;padding:${inset}px;width:${width}px}` +
    `:where(.dz-switch[data-size="${name}"] .dz-switch-thumb){border-radius:${thumb / 2}px;height:${thumb}px;width:${thumb}px}` +
    `:where(.dz-switch[data-size="${name}"][aria-checked="true"] .dz-switch-thumb){transform:translateX(${width - thumb - 2 * inset}px)}`
  )
}

const ROW = `${BOX}align-items:center;flex-direction:row;gap:var(--dz-space-3);min-height:24px;`

// On and off differ by the thumb's side as well as the color. `input` and
// `primary` both reach 3:1 against the page. The thumb slides, or jumps with
// reduced motion.
const CSS =
  `:where(.dz-switch){${ROW}border-radius:var(--dz-radius-sm);cursor:pointer;justify-content:flex-start;outline:none}` +
  ':where(.dz-switch[data-spread]){justify-content:space-between}' +
  ':where(.dz-switch[aria-disabled="true"]){cursor:default;opacity:.5}' +
  `:where(.dz-switch:focus-visible){${FOCUS_RING}}` +
  // A 44px touch target even without a label, as hitSlop gives it on iOS and Android.
  ':where(.dz-switch)::after{content:"";inset:-10px 0;position:absolute}' +
  `:where(.dz-switch-track){${BOX}background-color:var(--dz-color-input)}` +
  ':where(.dz-switch[aria-checked="true"] .dz-switch-track){background-color:var(--dz-color-primary)}' +
  '@media (hover:hover){:where(.dz-switch:not([aria-disabled="true"]):hover .dz-switch-track){opacity:.9}}' +
  `:where(.dz-switch-thumb){${BOX}background-color:var(--dz-color-surface);transition:transform var(--dz-duration-fast) var(--dz-easing-standard)}` +
  ':where(.dz-switch[aria-checked="true"] .dz-switch-thumb){background-color:var(--dz-color-primary-foreground)}' +
  '@media (prefers-reduced-motion:reduce){:where(.dz-switch-thumb){transition:none}}' +
  size('sm') + size('md') +
  `:where(.dz-switch-label){${TEXT}color:var(--dz-color-foreground);flex-shrink:1;font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);line-height:var(--dz-leading-base)}' +
  `:where(.dz-switch-skeleton){${ROW}justify-content:flex-start}:where(.dz-switch-skeleton[data-spread]){justify-content:space-between}`

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-switch' css={CSS} />
  </>
)

const SwitchBase = ({
  ref,
  testID,
  checked,
  defaultChecked = false,
  onChange,
  disabled: disabledProp = false,
  label,
  labelPosition = 'start',
  size: sizeName = 'md',
  accessibilityLabel,
  style,
  labelStyle,
  className,
  ...commonProps
}: SwitchProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const [on, setOn] = useControllableState(checked, defaultChecked, onChange)
  const toggle = () => {
    if (!disabled) setOn(!on)
  }

  const text = label ? <span className='dz-switch-label' style={toCss(labelStyle)}>{label}</span> : null
  const control = (
    <div className='dz-switch-track'>
      <div className='dz-switch-thumb' />
    </div>
  )

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-switch', className)}
      data-size={sizeName}
      data-spread={(label && labelPosition === 'start') || undefined}
      role='switch'
      tabIndex={disabled ? -1 : 0}
      aria-checked={on}
      aria-disabled={disabled}
      aria-label={label ?? accessibilityLabel}
      {...formFieldProps(formField, 'own')}
      onClick={toggle}
      {...activateKeys(toggle, disabled)}
      style={mergeCss(styleProps, toCss(style))}
    >
      <Sheets />
      {/* In reading order, so screen readers and the layout agree. */}
      {labelPosition === 'start' ? <>{text}{control}</> : <>{control}{text}</>}
    </div>
  )
}

// Inside <Skeleton loading>: the label's width and the track, laid out as the switch is.
const SwitchSkeleton = (props: SwitchProps): JSX.Element => {
  const { label, labelPosition = 'start', size: sizeName = 'md', style, labelStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const track = SIZES[sizeName]
  const text = label ? (
    <SkeletonBox style={{ flexShrink: 1, borderRadius: 'var(--dz-radius-sm)' }}>
      <span className='dz-switch-label' style={mergeCss(toCss(labelStyle), HIDDEN_TEXT)}>{label}</span>
    </SkeletonBox>
  ) : null
  const control = <SkeletonBox style={{ width: track.width, height: track.height, borderRadius: track.height / 2 }} />

  return (
    <div
      aria-hidden
      className='dz-switch-skeleton'
      data-spread={(label && labelPosition === 'start') || undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <Sheets />
      {labelPosition === 'start' ? <>{text}{control}</> : <>{control}{text}</>}
    </div>
  )
}

export const Switch: (props: SwitchProps) => JSX.Element = withSkeleton(SwitchBase, SwitchSkeleton)
