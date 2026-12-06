import { useCallback, useId, useMemo, useRef, useState, type JSX } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { useFieldStyles, VALUE_SIZE } from '../../hooks/field.hooks'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, type InteractionState } from '../../styles/interaction'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { mergeRefs } from '../Overlay/merge-refs'
import { FloatingContent } from '../Popover/floating-content'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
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
type ListHandle = { scrollToOffset: (params: { offset: number; animated?: boolean }) => void }

const firstEnabled = (rows: ComboboxOption[], from = 0, direction = 1): number => {
  for (let step = 0; step < rows.length; step++) {
    const index = (((from + step * direction) % rows.length) + rows.length) % rows.length
    if (!rows[index].disabled) return index
  }
  return -1
}

const ComboboxBase = ({
  ref,
  testID,
  label,
  placeholder,
  options,
  value,
  defaultValue,
  onChange,
  onInputChange,
  filter,
  allowCustomValue = false,
  loading = false,
  emptyText = 'No results',
  loadingText = 'Loading…',
  disabled: disabledProp = false,
  invalid: invalidProp = false,
  size = 'md',
  maxHeight = 320,
  leftIcon,
  style,
  labelStyle,
  ...commonProps
}: ComboboxProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const invalid = invalidProp || Boolean(formField?.invalid)
  const field = useFieldStyles({ size, disabled, invalid })
  const labelId = useId()
  const listId = useId()
  const triggerRef = useRef<View>(null)
  const inputRef = useRef<TextInput>(null)
  const listRef = useRef<ListHandle>(null)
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
  const [focused, setFocused] = useState(false)

  const selectedLabel =
    selected === null
      ? ''
      : (options.find((option) => option.value === selected)?.label ??
        (picked?.value === selected ? picked.label : selected))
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

  // Rows have one height, so the list knows its size and offsets without measuring.
  const rowHeight = Platform.OS === 'web' ? theme.controlHeight.md : theme.controlHeight.lg
  const padding = space[1]
  const border = theme.borderWidth.thin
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

  /** Leaving the field, or Enter with nothing highlighted: settle what was typed. */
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
    if (top < offset) listRef.current?.scrollToOffset({ offset: Math.max(0, top - padding), animated: false })
    else if (top + rowHeight > offset + visible) {
      listRef.current?.scrollToOffset({ offset: top + rowHeight - visible + padding, animated: false })
    }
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

  const web = Platform.OS === 'web'
  const optionId = (index: number) => `${listId}-${index}`
  const valueSize = VALUE_SIZE[size]

  const renderRow = ({ item, index }: { item: ComboboxOption; index: number }) => {
    const isActive = index === activeIndex
    const isChosen = item.value === selected
    return (
      <Pressable
        nativeID={optionId(index)}
        onPress={() => pick(item)}
        disabled={item.disabled}
        // Web: a listbox option, highlighted with aria-selected while the
        // field keeps focus. iOS and Android: a button screen readers swipe to.
        role={web ? 'option' : 'button'}
        aria-selected={web ? isActive : isChosen}
        aria-disabled={Boolean(item.disabled)}
        {...(web ? { tabIndex: -1 } : null)}
        style={({ hovered, pressed }: InteractionState) => [
          styles.row,
          { height: rowHeight, paddingHorizontal: space[3], borderRadius: theme.radius.sm },
          (isActive || hovered || pressed) && !item.disabled && { backgroundColor: colors.secondary },
          item.disabled && { opacity: DISABLED_OPACITY },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.rowLabel,
            {
              color: colors.foreground,
              fontSize: theme.fontSize.base,
              lineHeight: theme.leading.base,
              fontFamily: isChosen ? theme.fontFamily.medium : theme.fontFamily.regular,
              fontWeight: isChosen ? theme.fontWeight.medium : theme.fontWeight.regular,
            },
          ]}
        >
          {item.label}
        </Text>
        {/* The chosen option is marked by more than its color. */}
        {isChosen ? (
          <Text aria-hidden style={{ color: colors.foreground, fontSize: theme.fontSize.sm, marginStart: space[2] }}>
            {'✓'}
          </Text>
        ) : null}
      </Pressable>
    )
  }

  const chosenIndex = rows.findIndex((option) => option.value === selected)
  const iconText = { color: field.iconColor, fontSize: theme.fontSize.sm }

  return (
    <>
      <View
        ref={triggerRef}
        style={[styles.container, field.box, commonStyles, style, focused && field.focused]}
      >
        {leftIcon ? <View style={{ marginStart: field.content.paddingHorizontal }}>{leftIcon}</View> : null}
        <View style={[styles.content, field.content]}>
          {label ? (
            <Text nativeID={labelId} style={[field.label, labelStyle]}>
              {label}
            </Text>
          ) : null}
          <TextInput
            ref={mergeRefs(ref, inputRef)}
            testID={testID}
            value={text}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={field.placeholderColor}
            editable={!disabled}
            autoCorrect={false}
            autoCapitalize='none'
            spellCheck={false}
            // iOS and Android: the Return key takes the highlighted option, as Enter does on the web.
            onSubmitEditing={() => {
              if (open && activeIndex >= 0) pick(rows[activeIndex])
              else settle()
            }}
            submitBehavior='submit'
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false)
              settle()
              close()
            }}
            role='combobox'
            aria-expanded={open}
            aria-label={label ? undefined : formField ? undefined : placeholder}
            {...(web
              ? ({
                  'aria-controls': open ? listId : undefined,
                  'aria-activedescendant': open && activeIndex >= 0 ? optionId(activeIndex) : undefined,
                  'aria-autocomplete': 'list',
                  'aria-labelledby': label && !formField ? labelId : undefined,
                  // react-native-web calls onKeyPress with every keydown.
                  onKeyPress: disabled ? undefined : onKeyDown,
                } as object)
              : { accessibilityLabel: formField ? undefined : label })}
            {...(invalid ? ({ 'aria-invalid': true } as object) : null)}
            {...formFieldProps(formField, 'text')}
            style={[styles.input, field.value, { fontSize: theme.fontSize[valueSize] }]}
          />
        </View>
        <View style={[styles.actions, { marginEnd: space[2], gap: space[1] }]}>
          {loading ? <ActivityIndicator size='small' color={field.iconColor} /> : null}
          {text !== '' && !disabled ? (
            <Pressable
              onPress={clear}
              role='button'
              aria-label='Clear'
              // Web: Escape clears too; the button is for the pointer.
              {...(web ? { tabIndex: -1, onMouseDown: (event: KeyEvent) => event.preventDefault() } : null)}
              hitSlop={8}
              style={styles.icon}
            >
              <Text aria-hidden style={iconText}>
                {'✕'}
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={toggle}
            disabled={disabled}
            role='button'
            aria-label='Show options'
            aria-expanded={open}
            // Web: the arrow keys open the list; the button is for the pointer.
            {...(web ? { tabIndex: -1, 'aria-hidden': true, onMouseDown: (event: KeyEvent) => event.preventDefault() } : null)}
            hitSlop={8}
            style={styles.icon}
          >
            <Text aria-hidden style={iconText}>
              {'▾'}
            </Text>
          </Pressable>
        </View>
      </View>

      <FloatingContent
        component='Combobox'
        testID={testID ? `${testID}-list` : undefined}
        open={open}
        onClose={close}
        triggerRef={triggerRef}
        placement='bottom-start'
        offset={4}
        matchTriggerWidth
        maxHeight={maxHeight}
        listHeight={listHeight}
        avoidKeyboard
        role={rows.length > 0 ? 'listbox' : 'status'}
        accessibilityLabel={label ?? formField?.label ?? placeholder}
        nativeID={listId}
        // Focus stays in the field, so typing goes on.
        initialFocus='none'
      >
        <View
          style={styles.list}
          // Web: pressing an option doesn't take focus from the field.
          {...(web ? { onMouseDown: (event: KeyEvent) => event.preventDefault() } : null)}
        >
          {rows.length > 0 ? (
            <FlatList
              ref={listRef as never}
              data={rows}
              keyExtractor={(option) => option.value}
              renderItem={renderRow}
              getItemLayout={(_, index) => ({ length: rowHeight, offset: padding + index * rowHeight, index })}
              initialScrollIndex={chosenIndex > 2 ? chosenIndex - 2 : undefined}
              initialNumToRender={Math.ceil(maxHeight / rowHeight) + 2}
              contentContainerStyle={{ padding }}
              keyboardShouldPersistTaps='handled'
              bounces={false}
              scrollEventThrottle={16}
              onScroll={(event) => {
                scroll.current.offset = event.nativeEvent.contentOffset.y
              }}
              onLayout={(event) => {
                scroll.current.viewport = event.nativeEvent.layout.height
              }}
            />
          ) : (
            <View style={[styles.status, { height: rowHeight, margin: padding, paddingHorizontal: space[3], gap: space[2] }]}>
              {loading ? <ActivityIndicator size='small' color={field.iconColor} /> : null}
              <Text style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm, fontFamily: theme.fontFamily.regular }}>
                {loading ? loadingText : emptyText}
              </Text>
            </View>
          )}
        </View>
      </FloatingContent>
    </>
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
  // The field's box draws the edge and the focus ring; the text field itself is bare.
  // React Native's types don't list outlineStyle 'none', but react-native-web passes it to CSS.
  input: {
    padding: 0,
    margin: 0,
    borderWidth: 0,
    outlineStyle: 'none',
  } as unknown as TextStyle,
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexShrink: 1,
    minHeight: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLabel: {
    flex: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
  },
})

// Inside <Skeleton loading>: the field's box, as high as with its label.
const ComboboxSkeleton = (props: ComboboxProps): JSX.Element => {
  const theme = useTheme()
  const size = props.size ?? 'md'
  const withLabel = props.label
    ? 2 * theme.space[1.5] + theme.leading.xs + theme.leading[VALUE_SIZE[size]] + 2 * theme.borderWidth.thin
    : 0
  return <FieldSkeleton props={props} height={Math.max(theme.controlHeight[size], withLabel)} />
}

/**
 * A text field with a list of options that narrows as you type. Arrow keys
 * move through the list while focus stays in the field (web); Enter or a
 * press picks. Long lists are virtualized. Needs an OverlayHost, like Popover.
 */
export const Combobox: (props: ComboboxProps) => JSX.Element = withSkeleton(ComboboxBase, ComboboxSkeleton)
