'use client'

import { useState, type JSX, type Ref, type SyntheticEvent } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BOX, BaseCss, Css, cx, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { CELL_TEXT, cleanCode } from './otp-input.logic'
import type { OtpInputProps } from './otp-input.type'

export { cleanCode }

const CSS =
  `:where(.dz-otp){${BOX}align-self:stretch;flex-direction:row;gap:var(--dz-space-2)}` +
  ':where(.dz-otp[data-disabled]){opacity:.5}' +
  `:where(.dz-otp-cell){${BOX}align-items:center;background-color:var(--dz-color-surface);border-color:var(--dz-color-input);` +
  'border-radius:var(--dz-radius-md);border-width:var(--dz-border-width-thin);flex:1 1 0%;justify-content:center}' +
  ':where(.dz-otp-cell[data-current]){border-color:var(--dz-color-primary);border-width:2px}' +
  ':where(.dz-otp[data-invalid] .dz-otp-cell){border-color:var(--dz-color-danger)}' +
  `:where(.dz-otp-char){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}` +
  // The caret blinks: on, then off, once a second. It stays on with reduced motion.
  '@keyframes dz-blink{50%{opacity:0}}' +
  `:where(.dz-otp-caret){${BOX}animation:dz-blink 1s steps(1,end) infinite;background-color:var(--dz-color-foreground);width:2px}` +
  '@media (prefers-reduced-motion:reduce){:where(.dz-otp-caret){animation:none}}' +
  // 16px: smaller text in a focused field makes iOS Safari zoom in.
  ':where(.dz-otp-input){background:transparent;border:0;caret-color:transparent;color:transparent;font-size:16px;inset:0;' +
  'margin:0;opacity:0;outline-style:none;padding:0;position:absolute;width:100%}'

/** Typing always goes on at the end, wherever the field is clicked. */
const toEnd = (event: SyntheticEvent<HTMLInputElement>) => {
  const input = event.currentTarget
  const end = input.value.length
  if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end)
}

const OtpInputBase = ({
  ref,
  testID,
  length = 6,
  value,
  defaultValue,
  onChange,
  onComplete,
  type = 'numeric',
  secure = false,
  invalid: invalidProp = false,
  disabled: disabledProp = false,
  autoFocus,
  size = 'lg',
  accessibilityLabel,
  style,
  className,
  ...commonProps
}: OtpInputProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const invalid = invalidProp || Boolean(formField?.invalid)
  const disabled = disabledProp || Boolean(formField?.disabled)
  const [raw, setCode] = useControllableState(value, defaultValue ?? '', onChange)
  const code = cleanCode(raw, type, length)
  const [focused, setFocused] = useState(false)

  // Every change, typed or pasted or filled in, comes through here; the
  // code is complete when it reaches its length, once.
  const change = (text: string) => {
    const next = cleanCode(text, type, length)
    if (next === code) return
    setCode(next)
    if (next.length === length) onComplete?.(next)
  }

  const textSize = CELL_TEXT[size]
  const height = `var(--dz-control-height-${size})`
  // The cell being typed into, or the last one once the code is complete.
  const active = Math.min(code.length, length - 1)

  return (
    <div
      className={cx('dz-otp', className)}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-otp' css={CSS} />
      {Array.from({ length }, (_, index) => {
        const char = code[index]
        const current = focused && index === active
        return (
          <div key={index} aria-hidden className='dz-otp-cell' data-current={current || undefined} style={{ height, maxWidth: height }}>
            {char ? (
              <span className='dz-otp-char' style={{ fontSize: `var(--dz-font-size-${textSize})`, lineHeight: `var(--dz-leading-${textSize})` }}>
                {secure ? '•' : char}
              </span>
            ) : current ? (
              // Keyed by the cell, so it starts visible again after every key press, like a real caret.
              <div key={`caret-${index}`} className='dz-otp-caret' style={{ height: `calc(var(--dz-font-size-${textSize}) * 1.2)` }} />
            ) : null}
          </div>
        )
      })}
      {/* One real text field over the cells: typing, deleting, pasting and
          the browser's one-time-code suggestion all work as in any field. Its
          own text and caret are invisible; the cells show the code. */}
      <input
        ref={ref as Ref<HTMLInputElement>}
        data-testid={testID}
        className='dz-otp-input'
        value={code}
        onChange={(event) => change(event.target.value)}
        readOnly={disabled}
        autoFocus={autoFocus}
        aria-label={formField?.label ?? accessibilityLabel ?? 'Verification code'}
        {...formFieldProps(formField, 'text')}
        {...(invalid && { 'aria-invalid': true })}
        type={secure ? 'password' : 'text'}
        inputMode={type === 'numeric' ? 'numeric' : 'text'}
        autoComplete='one-time-code'
        autoCapitalize={type === 'text' ? 'characters' : 'none'}
        {...({ autoCorrect: 'off' } as object)}
        spellCheck={false}
        onSelect={toEnd}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  )
}

// Inside <Skeleton loading>: the cells.
const OtpInputSkeleton = (props: OtpInputProps): JSX.Element => {
  const { length = 6, size = 'lg', style } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const height = `var(--dz-control-height-${size})`
  return (
    <div aria-hidden className='dz-otp' style={mergeCss(styleProps, toCss(style))}>
      <BaseCss />
      <Css id='dz-otp' css={CSS} />
      {Array.from({ length }, (_, index) => (
        <SkeletonBox key={index} style={{ flex: 1, height, maxWidth: height, borderRadius: 'var(--dz-radius-md)' }} />
      ))}
    </div>
  )
}

/**
 * A one-time code or PIN, one character per cell. Behind the cells is one
 * ordinary text field, so typing, Backspace, pasting a whole code and the
 * browser's suggestion from a text message all work, and screen readers
 * hear one field.
 */
export const OtpInput: (props: OtpInputProps) => JSX.Element = withSkeleton(OtpInputBase, OtpInputSkeleton)
