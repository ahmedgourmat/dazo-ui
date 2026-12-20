import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { useFormField, type FormFieldState } from '../FormField/form-field.context'
import type { ComboboxOption, ComboboxProps } from './combobox.type'

/** Lowercase, without accents: "Évora" → "evora". */
export const fold = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** The default filter: labels that contain the text, the ones that start with it first. */
export const filterOptions = (options: ComboboxOption[], text: string): ComboboxOption[] => {
  const query = fold(text.trim())
  if (!query) return options
  const starts: ComboboxOption[] = []
  const contains: ComboboxOption[] = []
  for (const option of options) {
    const label = fold(option.label)
    if (label.startsWith(query)) starts.push(option)
    else if (label.includes(query)) contains.push(option)
  }
  return starts.concat(contains)
}

type KeyEvent = { key: string; preventDefault: () => void; nativeEvent?: { isComposing?: boolean } }

const firstEnabled = (rows: ComboboxOption[], from = 0, direction = 1): number => {
  for (let step = 0; step < rows.length; step++) {
    const index = (((from + step * direction) % rows.length) + rows.length) % rows.length
    if (!rows[index].disabled) return index
  }
  return -1
}

export type ComboboxState = {
  formField: FormFieldState | null
  disabled: boolean
  invalid: boolean
  /** The text in the field: what is being typed, or the chosen option's label. */
  text: string
  selected: string | null
  /** The options shown, narrowed by what is typed. */
  rows: ComboboxOption[]
  /** The highlighted row (where Enter goes), or -1. */
  activeIndex: number
  chosenIndex: number
  open: boolean
  close: () => void
  /** No options to show: the list shows the loading or empty text. */
  showStatus: boolean
  /** The list's full height (rows have one height, so it is known without measuring). */
  listHeight: number
  pick: (option: ComboboxOption) => void
  /** Leaving the field, or Enter with nothing highlighted: settle what was typed. */
  settle: () => void
  onChangeText: (next: string) => void
  onKeyDown: (event: KeyEvent) => void
  toggle: () => void
  clear: () => void
  /** The text field, focused again by the clear and chevron buttons. */
  inputRef: RefObject<{ focus: () => void } | null>
  /** The list scrolled to this offset (px). */
  onListScroll: (offset: number) => void
  /** The list shows this much height (px). */
  onListLayout: (viewport: number) => void
}

/** Typing, filtering, highlighting and picking of a Combobox, shared by both platforms. */
export const useCombobox = (
  {
    options,
    value,
    defaultValue,
    onChange,
    onInputChange,
    filter,
    allowCustomValue = false,
    loading = false,
    disabled: disabledProp = false,
    invalid: invalidProp = false,
    maxHeight = 320,
  }: ComboboxProps,
  layout: {
    rowHeight: number
    padding: number
    border: number
    /** Scroll the list to this offset (px). */
    scrollTo: (offset: number) => void
  },
): ComboboxState => {
  const { rowHeight, padding, border, scrollTo } = layout
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const invalid = invalidProp || Boolean(formField?.invalid)
  const inputRef = useRef<{ focus: () => void } | null>(null)
  const scroll = useRef({ offset: 0, viewport: maxHeight })

  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue ?? null)
  // The option last chosen, so its label still shows when a server search
  // replaces `options`.
  const [picked, setPicked] = useState<ComboboxOption | null>(null)
  // What the user typed since the field last showed a value; null: not typing.
  const [query, setQuery] = useState<string | null>(null)
  const [openState, setOpen] = useState(false)
  // The highlighted option (by value): where Enter goes. Focus stays in the field.
  const [active, setActive] = useState<string | null>(null)

  const selectedLabel =
    selected === null
      ? ''
      : (options.find((option) => option.value === selected)?.label ?? (picked?.value === selected ? picked.label : selected))
  const text = query ?? selectedLabel

  const narrow = useCallback(
    (typed: string | null): ComboboxOption[] => {
      if (typed === null || filter === false) return options
      if (typeof filter === 'function') return options.filter((option) => filter(option, typed))
      return filterOptions(options, typed)
    },
    [options, filter],
  )
  const rows = useMemo(() => narrow(query), [narrow, query])
  const activeIndex = active === null ? -1 : rows.findIndex((option) => option.value === active)

  const showStatus = rows.length === 0 && (loading || (query ?? '').trim() !== '' || options.length === 0)
  const open = openState && !disabled && (rows.length > 0 || showStatus)
  const close = useCallback(() => setOpen(false), [])
  const listHeight = 2 * border + 2 * padding + Math.max(rows.length, 1) * rowHeight

  const change = (next: string | null) => {
    if (next === selected) return
    setSelected(next)
    onChange?.(next)
  }

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return
    setPicked(option)
    change(option.value)
    setQuery(null)
    setActive(null)
    setOpen(false)
  }

  const settle = () => {
    if (query === null) return
    const typed = query.trim()
    const match = typed ? options.find((option) => fold(option.label) === fold(typed) && !option.disabled) : undefined
    if (!typed) change(null)
    else if (match) {
      setPicked(match)
      change(match.value)
    } else if (allowCustomValue) change(typed)
    // Otherwise the chosen option's label comes back.
    setQuery(null)
    setActive(null)
  }

  const show = (from: 'start' | 'end' | 'selected') => {
    const all = query === null ? options : rows
    const chosen = all.findIndex((option) => option.value === selected)
    const index = from === 'selected' && chosen >= 0 ? chosen : firstEnabled(all, from === 'end' ? all.length - 1 : 0, from === 'end' ? -1 : 1)
    setActive(index >= 0 ? all[index].value : null)
    setOpen(true)
  }

  const reveal = (index: number) => {
    const top = padding + index * rowHeight
    const { offset, viewport } = scroll.current
    const visible = viewport - 2 * padding
    if (top < offset) scrollTo(Math.max(0, top - padding))
    else if (top + rowHeight > offset + visible) scrollTo(top + rowHeight - visible + padding)
  }

  const moveActive = (direction: 1 | -1) => {
    if (rows.length === 0) return
    const from = activeIndex < 0 ? (direction === 1 ? 0 : rows.length - 1) : activeIndex + direction
    const index = firstEnabled(rows, from, direction)
    if (index < 0) return
    setActive(rows[index].value)
    reveal(index)
  }

  const onChangeText = (next: string) => {
    setQuery(next)
    onInputChange?.(next)
    // The first match is highlighted, so Enter takes it.
    const matches = narrow(next)
    const first = next.trim() ? firstEnabled(matches) : -1
    setActive(first >= 0 ? matches[first].value : null)
    setOpen(true)
  }

  const onKeyDown = (event: KeyEvent) => {
    // Japanese, Chinese and other input methods use Enter and the arrows while composing.
    if (event.nativeEvent?.isComposing) return
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (open) moveActive(1)
        else show('selected')
        break
      case 'ArrowUp':
        event.preventDefault()
        if (open) moveActive(-1)
        else show('end')
        break
      case 'Enter':
        // Handled here, not by onSubmitEditing, so the field keeps focus.
        event.preventDefault()
        if (open && activeIndex >= 0) pick(rows[activeIndex])
        else {
          settle()
          close()
        }
        break
      // While the list is open, Escape closes it (the floating layer handles that);
      // with it closed, Escape clears the field.
      case 'Escape':
        if (!open && text !== '') {
          event.preventDefault()
          setQuery('')
          onInputChange?.('')
        }
        break
    }
  }

  const toggle = () => {
    if (disabled) return
    if (open) close()
    else {
      setQuery(null)
      show('selected')
    }
    inputRef.current?.focus()
  }

  const clear = () => {
    setQuery(null)
    setActive(null)
    change(null)
    onInputChange?.('')
    inputRef.current?.focus()
  }

  return {
    formField,
    disabled,
    invalid,
    text,
    selected,
    rows,
    activeIndex,
    chosenIndex: rows.findIndex((option) => option.value === selected),
    open,
    close,
    showStatus,
    listHeight,
    pick,
    settle,
    onChangeText,
    onKeyDown,
    toggle,
    clear,
    inputRef,
    onListScroll: (offset) => {
      scroll.current.offset = offset
    },
    onListLayout: (viewport) => {
      scroll.current.viewport = viewport
    },
  }
}
