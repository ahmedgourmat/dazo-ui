import { useId, useRef, useState, type JSX, type Ref } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { useFieldStyles, VALUE_SIZE } from '../../hooks/field.hooks'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, type InteractionState } from '../../styles/interaction'
import { formFieldProps } from '../FormField/form-field.context'
import { mergeRefs } from '../Overlay/merge-refs'
import { FloatingContent } from '../Popover/floating-content'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { filterOptions, fold, useCombobox } from './combobox.logic'
import type { ComboboxOption, ComboboxProps } from './combobox.type'

export { filterOptions, fold }

type ListHandle = { scrollToOffset: (params: { offset: number; animated?: boolean }) => void }

const ComboboxBase = (props: ComboboxProps): JSX.Element => {
  const {
    ref,
    testID,
    label,
    placeholder,
    loading = false,
    emptyText = 'No results',
    loadingText = 'Loading…',
    size = 'md',
    maxHeight = 320,
    leftIcon,
    style,
    labelStyle,
    ...rest
  } = props

  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(splitCommonProps(rest)[0])
  const labelId = useId()
  const listId = useId()
  const triggerRef = useRef<View>(null)
  const listRef = useRef<ListHandle>(null)
  const [focused, setFocused] = useState(false)

  // Rows have one height, so the list knows its size and offsets without measuring.
  const rowHeight = theme.controlHeight.lg
  const padding = space[1]
  const combobox = useCombobox(props, {
    rowHeight,
    padding,
    border: theme.borderWidth.thin,
    scrollTo: (offset) => listRef.current?.scrollToOffset({ offset, animated: false }),
  })
  const { formField, disabled, invalid, text, selected, rows, activeIndex, chosenIndex, open, close, listHeight, pick, settle, onChangeText, toggle, clear, inputRef, onListScroll, onListLayout } = combobox
  const field = useFieldStyles({ size, disabled, invalid })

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
        // A button screen readers swipe to (the web uses a listbox option).
        role='button'
        aria-selected={isChosen}
        aria-disabled={Boolean(item.disabled)}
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
            ref={mergeRefs(ref as Ref<TextInput>, inputRef as Ref<TextInput>)}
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
            accessibilityLabel={formField ? undefined : label}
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
        <View style={styles.list}>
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
              onScroll={(event) => onListScroll(event.nativeEvent.contentOffset.y)}
              onLayout={(event) => onListLayout(event.nativeEvent.layout.height)}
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
