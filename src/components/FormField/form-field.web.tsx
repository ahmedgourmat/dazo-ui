'use client'

import { useId, useMemo, type JSX, type Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BOX, BaseCss, Css, cx, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { FormFieldContext } from './form-field.context'
import type { FormFieldProps } from './form-field.type'

const SMALL = 'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);'

const CSS =
  `:where(.dz-form-field){${BOX}align-self:stretch;gap:var(--dz-space-1-5)}` +
  `:where(.dz-form-field-label){${TEXT}${SMALL}color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}` +
  ':where(.dz-form-field-star){color:var(--dz-color-danger)}' +
  `:where(.dz-form-field-description){${BOX}}` +
  `:where(.dz-form-field-text){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular)}` +
  ':where(.dz-form-field-text[data-error]){color:var(--dz-color-danger)}'

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-form-field' css={CSS} />
  </>
)

/**
 * A label, helper text and error around one control, wired for screen
 * readers: the control is named by the label, described by the helper text
 * or error, and marked invalid, required or disabled. Works with any form
 * library; with react-hook-form, pass `fieldState.error?.message` as `error`.
 */
const FormFieldBase = ({
  ref,
  testID,
  label,
  children,
  helperText,
  error,
  required = false,
  disabled = false,
  style,
  labelStyle,
  helperTextStyle,
  className,
  ...commonProps
}: FormFieldProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const id = useId()
  const description = error || helperText
  const field = useMemo(
    () => ({
      labelId: `${id}-label`,
      descriptionId: `${id}-description`,
      label,
      description,
      invalid: Boolean(error),
      required,
      disabled,
    }),
    [id, label, description, error, required, disabled],
  )

  return (
    <div ref={ref as Ref<HTMLDivElement>} data-testid={testID} className={cx('dz-form-field', className)} style={mergeCss(styleProps, toCss(style))}>
      <Sheets />
      <span id={field.labelId} className='dz-form-field-label' style={toCss(labelStyle)}>
        {label}
        {/* aria-required already tells screen readers; the star is for the eye. */}
        {required ? <span aria-hidden className='dz-form-field-star'> *</span> : null}
      </span>

      <FormFieldContext.Provider value={field}>{children}</FormFieldContext.Provider>

      {/* Always rendered, so screen readers announce an error as soon as it appears. */}
      <div id={field.descriptionId} className='dz-form-field-description' aria-live='polite'>
        {description ? (
          <span className='dz-form-field-text' data-error={error ? true : undefined} style={toCss(helperTextStyle)}>
            {description}
          </span>
        ) : null}
      </div>
    </div>
  )
}

const SMALL_TEXT = { fontSize: 'var(--dz-font-size-sm)', lineHeight: 'var(--dz-leading-sm)' }

// Inside <Skeleton loading>: the label's and the description's width around the
// control, which draws its own placeholder.
const FormFieldSkeleton = (props: FormFieldProps): JSX.Element => {
  const { label, children, helperText, error, style, labelStyle, helperTextStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const description = error || helperText
  const line = (text: string, textStyle: FormFieldProps['labelStyle']) => (
    <SkeletonBox style={{ alignSelf: 'flex-start', borderRadius: 'var(--dz-radius-sm)' }}>
      <span className='dz-text' style={mergeCss(SMALL_TEXT, toCss(textStyle), HIDDEN_TEXT)}>{text}</span>
    </SkeletonBox>
  )

  return (
    <div className='dz-form-field' style={mergeCss(styleProps, toCss(style))}>
      <Sheets />
      {line(label, labelStyle)}
      {children}
      {description ? line(description, helperTextStyle) : null}
    </div>
  )
}

export const FormField: (props: FormFieldProps) => JSX.Element = withSkeleton(FormFieldBase, FormFieldSkeleton)
