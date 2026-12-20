'use client'

import type { JSX, Ref } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { activateKeys } from '../../hooks/press.web'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { CHECKBOX_CSS } from './checkbox.styles.web'
import type { CheckboxProps } from './checkbox.type'

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-checkbox' css={CHECKBOX_CSS} />
  </>
)

const CheckboxBase = ({
  ref,
  testID,
  label,
  checked: checkedProp,
  defaultChecked = false,
  onChange,
  disabled: disabledProp = false,
  value,
  checkedColor,
  uncheckedColor,
  checkmarkColor,
  textColor,
  icon,
  style,
  labelStyle,
  checkboxSize = 20,
  className,
  ...commonProps
}: CheckboxProps): JSX.Element => {
  // Spacing, size, border and color props go through the same path as every
  // other component, so tokens like padding="md" resolve to theme values.
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const [checked, setChecked] = useControllableState(checkedProp, defaultChecked, onChange)
  const toggle = () => {
    if (!disabled) setChecked(!checked)
  }
  // Colors given as props; the theme's come from the style sheet.
  const boxColor = checked ? checkedColor : uncheckedColor
  const boxStyle = {
    width: checkboxSize,
    height: checkboxSize,
    ...(boxColor && { backgroundColor: boxColor }),
    ...(checked && checkedColor && { borderColor: checkedColor }),
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-checkbox', className)}
      role='checkbox'
      tabIndex={disabled ? -1 : 0}
      aria-checked={checked}
      aria-disabled={disabled}
      aria-label={label || value}
      {...formFieldProps(formField, 'own', { requiredAllowed: true })}
      onClick={toggle}
      {...activateKeys(toggle, disabled)}
      style={mergeCss(styleProps, toCss(style))}
    >
      <Sheets />
      <div className='dz-checkbox-content'>
        <div className='dz-checkbox-box' style={boxStyle}>
          {checked && (
            <span
              className='dz-checkbox-mark'
              style={{ fontSize: checkboxSize * 0.65, lineHeight: `${checkboxSize * 0.8}px`, ...(checkmarkColor && { color: checkmarkColor }) }}
            >
              ✓
            </span>
          )}
        </div>
        <div className='dz-checkbox-label-row'>
          {icon && <div className='dz-checkbox-icon'>{icon}</div>}
          {label && (
            <span className='dz-checkbox-label' style={mergeCss(textColor ? { color: textColor } : null, toCss(labelStyle))}>
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// Inside <Skeleton loading>: the box and the label's width.
const CheckboxSkeleton = (props: CheckboxProps): JSX.Element => {
  const { label, checkboxSize = 20, style, labelStyle, textColor } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])

  return (
    <div aria-hidden className='dz-checkbox' style={mergeCss(styleProps, toCss(style))}>
      <Sheets />
      <div className='dz-checkbox-content'>
        <SkeletonBox style={{ width: checkboxSize, height: checkboxSize, borderRadius: 'var(--dz-radius-sm)', marginRight: 12, flexShrink: 0 }} />
        {label ? (
          <SkeletonBox style={{ borderRadius: 'var(--dz-radius-sm)', flexShrink: 1 }}>
            <span className='dz-checkbox-label' style={mergeCss(textColor ? { color: textColor } : null, toCss(labelStyle), HIDDEN_TEXT)}>
              {label}
            </span>
          </SkeletonBox>
        ) : null}
      </div>
    </div>
  )
}

export const Checkbox: (props: CheckboxProps) => JSX.Element = withSkeleton(CheckboxBase, CheckboxSkeleton)
