'use client'

import { useCallback, useRef, type ChangeEvent, type CSSProperties, type JSX } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { FIELD_CSS } from './input.styles.web'
import type { InputProps } from './input.type'
import { setRef, textFieldAttributes, withTextFieldMethods } from './text-field.web'

const InputBase = ({
  ref,
  value,
  defaultValue,
  textColor,
  onChangeText,
  variant = 'outline',
  size = 'md',
  invalid: invalidProp = false,
  leftIcon,
  rightIcon,
  style,
  inputStyle,
  placeholderTextColor,
  editable: editableProp = true,
  readOnly,
  className,
  ...rest
}: InputProps): JSX.Element => {
  // Style props (padding, width, backgroundColor, …) style the field's box;
  // the text field props go to the <input>.
  const [commonProps, fieldProps] = splitCommonProps(rest)
  const styleProps = useStyleProps(commonProps)
  // A FormField around the input can mark it invalid or disabled too.
  const formField = useFormField()
  const invalid = invalidProp || Boolean(formField?.invalid)
  const editable = editableProp && !readOnly && !formField?.disabled
  const element = useRef<HTMLInputElement | null>(null)
  const inputRef = useCallback(
    (input: HTMLInputElement | null) => {
      element.current = input
      setRef(ref, input && withTextFieldMethods(input, () => {
        input.value = ''
        onChangeText?.('')
      }))
    },
    [ref, onChangeText],
  )

  return (
    <div
      className={cx('dz-field', className)}
      data-variant={variant}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={!editable || undefined}
      style={mergeCss(styleProps, toCss(style))}
      // A click on the padding or an icon still focuses the text.
      onMouseDown={(event) => {
        if (event.target !== element.current && element.current) {
          event.preventDefault()
          element.current.focus()
        }
      }}
    >
      <BaseCss />
      <Css id='dz-field' css={FIELD_CSS} />
      {leftIcon ? <div className='dz-field-icon' data-side='left'>{leftIcon}</div> : null}
      <input
        {...textFieldAttributes(fieldProps)}
        ref={inputRef}
        className='dz-field-text'
        {...(invalid && { 'aria-invalid': true })}
        {...formFieldProps(formField, 'text')}
        value={value}
        defaultValue={defaultValue}
        readOnly={!editable}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChangeText?.(event.target.value)}
        style={mergeCss(
          placeholderTextColor ? ({ '--dz-placeholder': placeholderTextColor } as CSSProperties) : null,
          textColor ? { color: textColor } : null,
          toCss(inputStyle),
        )}
      />
      {rightIcon ? <div className='dz-field-icon' data-side='right'>{rightIcon}</div> : null}
    </div>
  )
}

// Inside <Skeleton loading>: the field's box at its height.
const InputSkeleton = (props: InputProps): JSX.Element => {
  const theme = useTheme()
  return <FieldSkeleton props={props} height={theme.controlHeight[props.size ?? 'md']} />
}

export const Input: (props: InputProps) => JSX.Element = withSkeleton(InputBase, InputSkeleton)
