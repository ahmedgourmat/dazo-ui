import { useId, useRef, useState, type CSSProperties, type JSX } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { useFieldStyles, VALUE_SIZE } from '../../hooks/field.hooks'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useTheme } from '../../providers'
import { focusRing, type InteractionState } from '../../styles/interaction'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { DatePickerSkeleton } from './date-picker-skeleton'
import type { DatePickerProps } from './date-picker.type'
import { clampDate, fromInputValue, sameDate, toInputValue } from './dates'

const TYPES = { date: 'date', time: 'time', datetime: 'datetime-local' } as const

// The library is built without DOM types, since it also runs on iOS and Android.
type InputElement = { value: string; focus: () => void; showPicker?: () => void }
type ChangeEvent = { target: unknown }

/**
 * Web: the browser's own date and time input, in the field's box. It is
 * keyboard accessible, typed into segment by segment, shown in the user's
 * language, and opens the browser's calendar (also when the field is
 * clicked). No picker to install; `picker`, `locale` and `formatOptions` are
 * for iOS and Android.
 */
const DatePickerBase = ({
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
  // Also holds picker, locale and the other iOS and Android props, which
  // useCommonStyles ignores.
  ...commonProps
}: DatePickerProps): JSX.Element => {
  const theme = useTheme()
  const { colors } = theme
  const commonStyles = useCommonStyles(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const invalid = invalidProp || Boolean(formField?.invalid)
  const field = useFieldStyles({ size, disabled, invalid })
  const labelId = useId()
  const input = useRef<InputElement | null>(null)
  useFocusVisibleTracking()
  const [current, setCurrent] = useControllableState<Date | null>(value, defaultValue ?? null)
  // The input's text while it is being edited, which may be incomplete or out of range.
  const [draft, setDraft] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)

  const commit = (date: Date | null) => {
    if (sameDate(date, current, mode)) return
    setCurrent(date)
    onChange?.(date)
  }

  const inRange = (date: Date) => clampDate(date, mode, minimumDate, maximumDate) === date

  const onInput = (event: ChangeEvent) => {
    const text = (event.target as InputElement).value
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

  const valueSize = VALUE_SIZE[size]
  const inputStyle: CSSProperties = {
    border: 0,
    padding: 0,
    margin: 0,
    outline: 'none',
    width: '100%',
    minWidth: 0,
    background: 'transparent',
    color: colors.foreground,
    fontFamily: theme.fontFamily.regular,
    fontSize: theme.fontSize[valueSize],
    lineHeight: `${theme.leading[valueSize]}px`,
    // The browser's calendar and icons follow light or dark mode.
    colorScheme: theme.mode === 'dark' ? 'dark' : 'light',
    cursor: disabled ? 'default' : 'pointer',
  }

  return (
    <View
      // A click anywhere in the box opens the calendar.
      {...({ onClick: openPicker } as object)}
      style={[styles.container, field.box, commonStyles, style, focused && field.focused]}
    >
      {leftIcon ? <View style={{ marginStart: field.content.paddingHorizontal }}>{leftIcon}</View> : null}
      <View style={[styles.content, field.content]}>
        {label ? (
          <Text nativeID={labelId} style={[field.label, labelStyle]}>
            {label}
          </Text>
        ) : null}
        <input
          ref={(node) => {
            input.current = node as unknown as InputElement | null
            if (typeof ref === 'function') ref(node as never)
            else if (ref) (ref as { current: unknown }).current = node
          }}
          data-testid={testID}
          type={TYPES[mode]}
          value={draft ?? toInputValue(current, mode)}
          min={toInputValue(minimumDate, mode) || undefined}
          max={toInputValue(maximumDate, mode) || undefined}
          disabled={disabled}
          aria-labelledby={label && !formField ? labelId : undefined}
          {...(invalid ? { 'aria-invalid': true } : null)}
          {...(formFieldProps(formField, 'text') as object)}
          onChange={onInput}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            settle()
          }}
          style={inputStyle}
        />
      </View>
      {clearable && current && !disabled ? (
        <Pressable
          onPress={() => {
            setDraft(null)
            commit(null)
          }}
          role='button'
          aria-label='Clear'
          style={({ focused: ringed }: InteractionState) => [
            styles.icon,
            { marginEnd: field.content.paddingHorizontal, borderRadius: theme.radius.sm },
            isFocusVisible(ringed) && focusRing(theme),
          ]}
        >
          <Text aria-hidden style={{ color: field.iconColor, fontSize: theme.fontSize.sm }}>
            {'✕'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  icon: {
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

/** A date, time, or date and time field: the browser's own input on the web. */
export const DatePicker: (props: DatePickerProps) => JSX.Element = withSkeleton(DatePickerBase, DatePickerSkeleton)
