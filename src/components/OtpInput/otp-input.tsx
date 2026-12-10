import { useState, type JSX, type Ref } from 'react'
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY } from '../../styles/interaction'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { Caret } from './caret'
import type { OtpInputProps } from './otp-input.type'

/**
 * Only the characters a code can have, at most `length`: pasting "Code:
 * 123 456" gives "123456". Letters are shown in capitals.
 */
export const cleanCode = (text: string, type: 'numeric' | 'text', length: number): string =>
  (type === 'numeric' ? text.replace(/\D/g, '') : text.replace(/[^\da-z]/gi, '').toUpperCase()).slice(0, length)

/** The text in each cell size. */
const TEXT = { sm: 'base', md: 'lg', lg: 'xl', xl: '2xl' } as const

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
  ...commonProps
}: OtpInputProps): JSX.Element => {
  const theme = useTheme()
  const { colors } = theme
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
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

  const height = theme.controlHeight[size]
  const textSize = TEXT[size]
  // The cell being typed into, or the last one once the code is complete.
  const active = Math.min(code.length, length - 1)

  return (
    <View
      style={[styles.row, { gap: theme.space[2] }, disabled && { opacity: DISABLED_OPACITY }, commonStyles, style]}
    >
      {Array.from({ length }, (_, index) => {
        const char = code[index]
        const current = focused && index === active
        return (
          <View
            key={index}
            aria-hidden
            style={[
              styles.cell,
              {
                height,
                maxWidth: height,
                borderRadius: theme.radius.md,
                borderWidth: current ? 2 : theme.borderWidth.thin,
                borderColor: invalid ? colors.danger : current ? colors.primary : colors.input,
                backgroundColor: colors.surface,
              },
            ]}
          >
            {char ? (
              <Text
                style={{
                  color: colors.foreground,
                  fontSize: theme.fontSize[textSize],
                  lineHeight: theme.leading[textSize],
                  fontFamily: theme.fontFamily.medium,
                  fontWeight: theme.fontWeight.medium,
                }}
              >
                {secure ? '•' : char}
              </Text>
            ) : current ? (
              <Caret
                key={`caret-${index}`}
                blink={!reduceMotion}
                style={{ width: 2, height: theme.fontSize[textSize] * 1.2, backgroundColor: colors.foreground }}
              />
            ) : null}
          </View>
        )
      })}
      {/* One real text field over the cells: typing, deleting, pasting and
          the keyboard's one-time-code suggestion all work as in any field. Its
          own text and caret are invisible; the cells show the code. */}
      <TextInput
        ref={ref as Ref<TextInput>}
        testID={testID}
        value={code}
        onChangeText={change}
        editable={!disabled}
        autoFocus={autoFocus}
        aria-label={formField?.label ?? accessibilityLabel ?? 'Verification code'}
        {...formFieldProps(formField, 'text')}
        {...(invalid ? ({ 'aria-invalid': true } as object) : null)}
        // The keyboard and autofill for codes: iOS suggests the code from a
        // text message, Android reads it with the user's consent, browsers
        // offer it too.
        keyboardType={type === 'numeric' ? 'number-pad' : 'default'}
        inputMode={type === 'numeric' ? 'numeric' : 'text'}
        textContentType='oneTimeCode'
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        autoCapitalize={type === 'text' ? 'characters' : 'none'}
        autoCorrect={false}
        spellCheck={false}
        secureTextEntry={secure}
        // Typing always goes on at the end, wherever the field is tapped.
        selection={{ start: code.length, end: code.length }}
        caretHidden
        selectionColor='transparent'
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[StyleSheet.absoluteFill, styles.input]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 16px: smaller text in a focused field makes iOS Safari zoom in.
  // React Native's types don't list outlineStyle 'none', but react-native-web passes it to CSS.
  input: {
    color: 'transparent',
    backgroundColor: 'transparent',
    fontSize: 16,
    opacity: Platform.OS === 'web' ? 0 : 0.02,
    outlineStyle: 'none',
  } as unknown as TextStyle,
})

// Inside <Skeleton loading>: the cells.
const OtpInputSkeleton = (props: OtpInputProps): JSX.Element => {
  const theme = useTheme()
  const { length = 6, size = 'lg', style } = props
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  const height = theme.controlHeight[size]
  return (
    <View aria-hidden style={[styles.row, { gap: theme.space[2] }, commonStyles, style]}>
      {Array.from({ length }, (_, index) => (
        <SkeletonBox key={index} style={[styles.cell, { height, maxWidth: height, borderRadius: theme.radius.md }]} />
      ))}
    </View>
  )
}

/**
 * A one-time code or PIN, one character per cell. Behind the cells is one
 * ordinary text field, so typing, Backspace, pasting a whole code and the
 * keyboard's suggestion from a text message all work, and screen readers
 * hear one field.
 */
export const OtpInput: (props: OtpInputProps) => JSX.Element = withSkeleton(OtpInputBase, OtpInputSkeleton)
