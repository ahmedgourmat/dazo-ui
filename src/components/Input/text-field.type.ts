import type { HostHandle } from '../../styles/style.types'

/**
 * What a text field's ref points to: the <input> or <textarea> on the web,
 * the TextInput on iOS and Android. Both can do these.
 */
export interface TextFieldHandle extends HostHandle {
  /** Empties the field. */
  clear(): void
  /** Whether the field has focus. */
  isFocused(): boolean
}

/** Which keyboard to show. On the web it sets the input's type or inputmode. */
export type KeyboardType = 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'number-pad' | 'decimal-pad' | 'url' | 'web-search'

/** The label of the keyboard's return key. On the web it sets enterkeyhint. */
export type ReturnKeyType = 'default' | 'done' | 'go' | 'next' | 'search' | 'send'

/** onFocus and onBlur: React Native's event on iOS and Android, React's on the web. */
export type TextFieldFocusEvent = { nativeEvent: object }
/** onSubmitEditing: the text in the field. */
export type TextFieldSubmitEvent = { nativeEvent: { text: string } }
/** onKeyPress: the key, as KeyboardEvent.key names it ('Enter', 'a', 'Backspace'). */
export type TextFieldKeyEvent = { nativeEvent: { key: string } }

/**
 * The text field props that work the same on iOS, Android and the web. The
 * web maps them to HTML: keyboardType to type and inputmode, returnKeyType to
 * enterkeyhint, autoCorrect to autocorrect, Enter to onSubmitEditing.
 */
export interface TextFieldProps {
  /** Finds the field in end-to-end tests (Detox, Maestro, Playwright). On the web it becomes `data-testid`. */
  testID?: string
  id?: string
  nativeID?: string
  placeholder?: string
  /** The text when you don't control it (no `value`). */
  defaultValue?: string
  /** Any color. Default: the theme's `foregroundMuted`. */
  placeholderTextColor?: string
  /** False: the text can't be changed. Default true. */
  editable?: boolean
  /** True: the text can't be changed (the same as editable={false}). */
  readOnly?: boolean
  maxLength?: number
  autoFocus?: boolean
  /** Hides the text, for passwords. */
  secureTextEntry?: boolean
  keyboardType?: KeyboardType
  inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
  returnKeyType?: ReturnKeyType
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  autoCorrect?: boolean
  /**
   * What the browser or the system may fill in: React Native's names ('email',
   * 'password', 'password-new', 'sms-otp', 'tel', 'postal-code', …). The web
   * gets the matching HTML names (new-password, one-time-code, …).
   */
  autoComplete?: string
  spellCheck?: boolean
  /** Selects all the text when the field gets focus. */
  selectTextOnFocus?: boolean
  /** The name screen readers say when there is no FormField label. */
  'aria-label'?: string
  /** @deprecated Use `aria-label`. */
  accessibilityLabel?: string
  /** iOS and Android: read after the name, like a hint. */
  accessibilityHint?: string
  onFocus?(event: TextFieldFocusEvent): void
  onBlur?(event: TextFieldFocusEvent): void
  /** The return key (Enter on the web) was pressed in a single-line field. */
  onSubmitEditing?(event: TextFieldSubmitEvent): void
  onKeyPress?(event: TextFieldKeyEvent): void
}
