'use client'

import type { CSSProperties, JSX, Ref } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { activateKeys } from '../../hooks/press.web'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { RADIO_CSS } from './radio.styles.web'
import type { RadioGroupProps } from './radio.type'

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-radio' css={RADIO_CSS} />
  </>
)

const RadioGroupBase = ({
  ref,
  testID,
  options,
  value,
  defaultValue,
  onChange,
  disabled: disabledProp = false,
  direction = 'column',
  style,
  textColor,
  circleColor,
  labelStyle,
  accessibilityLabel,
  className,
  ...commonProps
}: RadioGroupProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  // null is a controlled "nothing selected", so a form can clear the group.
  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue ?? null)

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-radio-group', className)}
      data-direction={direction}
      role='radiogroup'
      aria-label={accessibilityLabel}
      {...formFieldProps(formField, 'group', { hasOwnName: Boolean(accessibilityLabel) })}
      aria-disabled={disabled || undefined}
      style={mergeCss({ flexDirection: direction }, circleColor ? ({ '--dz-radio-color': circleColor } as CSSProperties) : null, styleProps, toCss(style))}
    >
      <Sheets />
      {options.map((option) => {
        const checked = option.value === selected
        const optionDisabled = disabled || Boolean(option.disabled)
        const select = () => {
          if (optionDisabled) return
          setSelected(option.value)
          onChange?.(option.value)
        }

        return (
          <div
            key={option.value}
            className='dz-radio'
            role='radio'
            tabIndex={optionDisabled ? -1 : 0}
            aria-checked={checked}
            aria-disabled={optionDisabled}
            onClick={select}
            {...activateKeys(select, optionDisabled)}
          >
            <div className='dz-radio-circle'>{checked ? <div className='dz-radio-dot' /> : null}</div>
            {option.icon ? <div className='dz-radio-icon'>{option.icon}</div> : null}
            <span className='dz-radio-label' style={mergeCss(textColor ? { color: textColor } : null, toCss(labelStyle))}>
              {option.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// Inside <Skeleton loading>: a circle and a label width for each option.
const RadioGroupSkeleton = (props: RadioGroupProps): JSX.Element => {
  const { options, direction = 'column', style, labelStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])

  return (
    <div aria-hidden className='dz-radio-group' data-direction={direction} style={mergeCss({ flexDirection: direction }, styleProps, toCss(style))}>
      <Sheets />
      {options.map((option) => (
        <div key={option.value} className='dz-radio-skeleton'>
          <SkeletonBox style={{ width: 20, height: 20, borderRadius: 10, marginRight: 12 }} />
          <SkeletonBox style={{ borderRadius: 'var(--dz-radius-sm)' }}>
            <span className='dz-radio-label' style={mergeCss(toCss(labelStyle), HIDDEN_TEXT)}>{option.label}</span>
          </SkeletonBox>
        </div>
      ))}
    </div>
  )
}

export const RadioGroup: (props: RadioGroupProps) => JSX.Element = withSkeleton(RadioGroupBase, RadioGroupSkeleton)
