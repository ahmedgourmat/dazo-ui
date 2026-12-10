import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { ControlSize } from '../../styles/tokens'
import type { DazoStyleProp, DazoTextStyle, DazoViewStyle, HostHandle } from '../../styles/style.types'

export type ComboboxOption = {
  label: string
  value: string
  disabled?: boolean
}

export interface ComboboxProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The text field, so you can focus() it. */
  ref?: Ref<HostHandle>
  /** On the text field, like `ref`; the list gets `${testID}-list`. */
  testID?: string
  /** Shown in the field, above the text, and the name screen readers use. */
  label?: string
  placeholder?: string
  /** Any number: the list is virtualized (FlatList), so thousands of options stay fast. */
  options: ComboboxOption[]
  /** The chosen option's value, when you control it (with `onChange`). `null`: nothing chosen. */
  value?: string | null
  /** The value chosen at first when you don't control it. */
  defaultValue?: string | null
  /**
   * Called when an option is chosen, or the field is cleared (`null`). With
   * `allowCustomValue`, also with text that matches no option.
   */
  onChange?: (value: string | null) => void
  /** Called with the text as the user types: search a server here (debounced), with `filter={false}`. */
  onInputChange?: (text: string) => void
  /**
   * How typed text narrows the options. Default: options whose label contains
   * it, ignoring case and accents ("e" finds "É"), the ones that start with it
   * first. false: show `options` as they are, when your server filters them.
   */
  filter?: false | ((option: ComboboxOption, text: string) => boolean)
  /**
   * Keep text that matches no option as the value (a new tag, a free-form
   * city). Without it, leaving the field puts the chosen option's label back.
   */
  allowCustomValue?: boolean
  /** Options are being fetched: a spinner in the field, and `loadingText` while there are none. */
  loading?: boolean
  /** Shown when nothing matches. Default 'No results'. */
  emptyText?: string
  /** Shown while loading with no options yet. Default 'Loading…'. */
  loadingText?: string
  disabled?: boolean
  /** A danger-colored edge, and aria-invalid. A FormField's error sets it too. */
  invalid?: boolean
  /** Height 32 / 40 / 48 / 56 (it grows to fit a label). Default md. */
  size?: ControlSize
  /** The list scrolls past this height. Default 320. */
  maxHeight?: number
  leftIcon?: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
  labelStyle?: DazoStyleProp<DazoTextStyle>
}
