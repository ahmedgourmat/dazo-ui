'use client'

import { useId, useRef, useState, type ChangeEvent, type JSX, type Ref } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { VALUE_SIZE } from '../../hooks/field-size'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BOX, BUTTON, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { PICKER_FIELD_CSS } from '../../styles/picker-field.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { mergeRefs } from '../Overlay/merge-refs'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { DatePickerSkeleton } from './date-picker-skeleton'
import type { DatePickerProps } from './date-picker.type'
import { clampDate, fromInputValue, sameDate, toInputValue } from './dates'

const TYPES = { date: 'date', time: 'time', datetime: 'datetime-local' } as const
const SIZES = ['sm', 'md', 'lg', 'xl'] as const

const CSS =
  `:where(.dz-date-picker){${BOX}align-items:center;background-color:var(--dz-color-surface);border:var(--dz-border-width-thin) solid var(--dz-color-input);` +
  'border-radius:var(--dz-radius-md);cursor:pointer;flex-direction:row}' +
  SIZES.map(
    (size) =>
      `:where(.dz-date-picker[data-size="${size}"]){min-height:var(--dz-control-height-${size})}` +
      `:where(.dz-date-picker[data-size="${size}"] .dz-date-picker-input){font-size:var(--dz-font-size-${VALUE_SIZE[size]});line-height:var(--dz-leading-${VALUE_SIZE[size]})}`,
  ).join('') +
  ':where(.dz-date-picker[data-invalid]){border-color:var(--dz-color-danger)}' +
  ':where(.dz-date-picker[data-disabled]){cursor:default;opacity:.5}' +
  `:where(.dz-date-picker:focus-within){${FOCUS_RING}}` +
  `:where(.dz-date-picker-left){${BOX}margin-inline-start:var(--dz-space-3)}` +
  `:where(.dz-date-picker-content){${BOX}flex:1 1 0%;justify-content:center;padding:var(--dz-space-1-5) var(--dz-space-3)}` +
  ':where(.dz-date-picker[data-size="lg"] .dz-date-picker-content,.dz-date-picker[data-size="xl"] .dz-date-picker-content){padding-left:var(--dz-space-4);padding-right:var(--dz-space-4)}' +
  // The browser's calendar and icons follow the theme's color-scheme, inherited from its scope.
  ':where(.dz-date-picker-input){background:transparent;border:0;color:var(--dz-color-foreground);cursor:inherit;' +
  'font-family:var(--dz-font-family-regular);margin:0;min-width:0;outline-style:none;padding:0;width:100%}' +
  `:where(.dz-date-picker-clear){${BUTTON}align-items:center;border-radius:var(--dz-radius-sm);justify-content:center;` +
  'margin-inline-end:var(--dz-space-3);min-width:20px}' +
  `:where(.dz-date-picker-clear:focus-visible){${FOCUS_RING}}` +
  `:where(.dz-date-picker-glyph){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}`

/**
 * The browser's own date and time input, in the field's box. It is keyboard
 * accessible, typed into segment by segment, shown in the user's language,
 * and opens the browser's calendar (also when the field is clicked). No
 * picker to install; `picker`, `locale` and `formatOptions` are for iOS and
 * Android.
 */
const DatePickerBase = (props: DatePickerProps): JSX.Element => {
  const {
    ref,
    testID,
    label,
    mode = 'date',
    value,
    defaultValue,
    onChange,
    minimumDate,
    maximumDate,
    clearable = false,
    disabled: disabledProp = false,
    invalid: invalidProp = false,
    size = 'md',
    leftIcon,
    style,
    labelStyle,
    className,
    // Also holds picker, locale and the other iOS and Android props, which
    // the style props ignore.
    ...rest
  } = props
  const styleProps = useStyleProps(splitCommonProps(rest)[0])
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const invalid = invalidProp || Boolean(formField?.invalid)
  const labelId = useId()
  const input = useRef<HTMLInputElement | null>(null)
  const [current, setCurrent] = useControllableState<Date | null>(value, defaultValue ?? null)
  // The input's text while it is being edited, which may be incomplete or out of range.
  const [draft, setDraft] = useState<string | null>(null)

  const commit = (date: Date | null) => {
    if (sameDate(date, current, mode)) return
    setCurrent(date)
    onChange?.(date)
  }

  const inRange = (date: Date) => clampDate(date, mode, minimumDate, maximumDate) === date

  const onInput = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value
    setDraft(text)
    const date = fromInputValue(text, mode, current)
    // A year is typed digit by digit (0002, 0020, 0202, 2026): wait for all four.
    if (date && (mode === 'time' || date.getFullYear() >= 1000) && inRange(date)) commit(date)
  }

  // Leaving the field settles the text: cleared, or moved inside the range.
  const settle = () => {
    if (draft === null) return
    if (draft === '') commit(null)
    else {
      const date = fromInputValue(draft, mode, current)
      if (date) commit(clampDate(date, mode, minimumDate, maximumDate))
    }
    setDraft(null)
  }

  const openPicker = () => {
    if (disabled) return
    input.current?.focus()
    try {
      // Throws without a user gesture or in a cross-origin frame; the input still works.
      input.current?.showPicker?.()
    } catch {
      // The browser's own button opens it then.
    }
  }

  return (
    <div
      className={cx('dz-date-picker', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      // A click anywhere in the box opens the calendar.
      onClick={openPicker}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-picker' css={PICKER_FIELD_CSS} />
      <Css id='dz-date-picker' css={CSS} />
      {leftIcon ? <div className='dz-date-picker-left'>{leftIcon}</div> : null}
      <div className='dz-date-picker-content'>
        {label ? <span id={labelId} className='dz-picker-label' style={toCss(labelStyle)}>{label}</span> : null}
        <input
          ref={mergeRefs(input, ref as Ref<HTMLInputElement>)}
          data-testid={testID}
          className='dz-date-picker-input'
          type={TYPES[mode]}
          value={draft ?? toInputValue(current, mode)}
          min={toInputValue(minimumDate, mode) || undefined}
          max={toInputValue(maximumDate, mode) || undefined}
          disabled={disabled}
          aria-labelledby={label && !formField ? labelId : undefined}
          {...(invalid && { 'aria-invalid': true })}
          {...formFieldProps(formField, 'text')}
          onChange={onInput}
          onBlur={settle}
        />
      </div>
      {clearable && current && !disabled ? (
        <button
          type='button'
          className='dz-date-picker-clear'
          aria-label='Clear'
          onClick={(event) => {
            // Clearing doesn't open the calendar.
            event.stopPropagation()
            setDraft(null)
            commit(null)
          }}
        >
          <span aria-hidden className='dz-date-picker-glyph'>{'✕'}</span>
        </button>
      ) : null}
    </div>
  )
}

/** A date, time, or date and time field: the browser's own input. */
export const DatePicker: (props: DatePickerProps) => JSX.Element = withSkeleton(DatePickerBase, DatePickerSkeleton)
