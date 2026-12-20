import type { FocusEvent, InputHTMLAttributes, KeyboardEvent, Ref } from 'react'
import type { TextFieldHandle, TextFieldProps } from './text-field.type'

// The shared text field props as HTML attributes and handlers, for Input and Textarea.

const KEYBOARD: Record<string, { type?: string; inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'] }> = {
  'email-address': { type: 'email', inputMode: 'email' },
  'phone-pad': { type: 'tel', inputMode: 'tel' },
  url: { type: 'url', inputMode: 'url' },
  'web-search': { type: 'search', inputMode: 'search' },
  numeric: { inputMode: 'numeric' },
  'number-pad': { inputMode: 'numeric' },
  'decimal-pad': { inputMode: 'decimal' },
}

// React Native's autoComplete names whose HTML names differ.
const AUTOCOMPLETE: Record<string, string> = {
  'password-new': 'new-password',
  password: 'current-password',
  'sms-otp': 'one-time-code',
  'name-given': 'given-name',
  'name-family': 'family-name',
  'name-middle': 'additional-name',
  'name-prefix': 'honorific-prefix',
  'name-suffix': 'honorific-suffix',
  'birthdate-full': 'bday',
  'cc-exp': 'cc-exp',
  'postal-address': 'street-address',
}

type FieldElement = HTMLInputElement | HTMLTextAreaElement

/**
 * The element with React Native's TextInput methods added, so the same ref
 * code works everywhere: clear() empties it (and tells React), isFocused().
 */
export const withTextFieldMethods = <E extends FieldElement>(element: E, onClear: () => void): E & TextFieldHandle => {
  const field = element as E & TextFieldHandle
  field.clear = onClear
  field.isFocused = () => element.ownerDocument.activeElement === element
  return field
}

export const setRef = <T,>(ref: Ref<T> | undefined, value: T | null): void => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/** HTML attributes and handlers for the shared props. `multiline` fields don't submit on Enter. */
export const textFieldAttributes = (
  {
    testID,
    id,
    nativeID,
    placeholder,
    maxLength,
    autoFocus,
    secureTextEntry,
    keyboardType,
    inputMode,
    returnKeyType,
    enterKeyHint,
    autoCapitalize,
    autoCorrect,
    autoComplete,
    spellCheck,
    selectTextOnFocus,
    'aria-label': ariaLabel,
    accessibilityLabel,
    onFocus,
    onBlur,
    onSubmitEditing,
    onKeyPress,
  }: TextFieldProps,
  multiline = false,
): InputHTMLAttributes<FieldElement> & { 'data-testid'?: string; enterKeyHint?: string } => {
  const keyboard = (keyboardType && KEYBOARD[keyboardType]) ?? {}
  return {
    'data-testid': testID,
    id: id ?? nativeID,
    placeholder,
    maxLength,
    autoFocus,
    type: multiline ? undefined : secureTextEntry ? 'password' : (keyboard.type ?? 'text'),
    inputMode: inputMode ?? keyboard.inputMode,
    enterKeyHint: enterKeyHint ?? (returnKeyType && returnKeyType !== 'default' ? returnKeyType : undefined),
    autoCapitalize,
    // autocorrect is a Safari attribute; React passes it through as written.
    ...(autoCorrect !== undefined && ({ autoCorrect: autoCorrect ? 'on' : 'off' } as object)),
    autoComplete: autoComplete && (AUTOCOMPLETE[autoComplete] ?? autoComplete),
    spellCheck,
    'aria-label': ariaLabel ?? accessibilityLabel,
    onFocus: (event: FocusEvent<FieldElement>) => {
      if (selectTextOnFocus) event.currentTarget.select()
      onFocus?.(event)
    },
    onBlur: onBlur && ((event: FocusEvent<FieldElement>) => onBlur(event)),
    onKeyDown: (event: KeyboardEvent<FieldElement>) => {
      onKeyPress?.(event)
      // Enter while typing with an input method (Japanese, Chinese) picks a word instead.
      if (event.key !== 'Enter' || multiline || event.nativeEvent.isComposing) return
      if (onSubmitEditing) {
        onSubmitEditing({ nativeEvent: { text: event.currentTarget.value } })
        // As React Native does: submitting a single-line field ends editing.
        event.currentTarget.blur()
      }
    },
  }
}
