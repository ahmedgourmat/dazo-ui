'use client'

import { useId, useLayoutEffect, useRef, useState, type JSX, type MouseEvent, type Ref } from 'react'
import { VALUE_SIZE } from '../../hooks/field-size'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { Spin } from '../../primitives/spin.web'
import { useTheme } from '../../providers'
import { BOX, BUTTON, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { PICKER_FIELD_CSS } from '../../styles/picker-field.web'
import { formFieldProps } from '../FormField/form-field.context'
import { mergeRefs } from '../Overlay/merge-refs'
import { FloatingContent } from '../Popover/floating-content'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { filterOptions, fold, useCombobox } from './combobox.logic'
import type { ComboboxProps } from './combobox.type'

export { filterOptions, fold }

/** Rows rendered above and below the visible ones, so a quick scroll shows no gap. */
const OVERSCAN = 5

const SIZES = ['sm', 'md', 'lg', 'xl'] as const

const CSS =
  `:where(.dz-combobox){${BOX}align-items:center;background-color:var(--dz-color-surface);border:var(--dz-border-width-thin) solid var(--dz-color-input);` +
  'border-radius:var(--dz-radius-md);flex-direction:row}' +
  SIZES.map(
    (size) =>
      `:where(.dz-combobox[data-size="${size}"]){min-height:var(--dz-control-height-${size})}` +
      `:where(.dz-combobox[data-size="${size}"] .dz-combobox-input){font-size:var(--dz-font-size-${VALUE_SIZE[size]});line-height:var(--dz-leading-${VALUE_SIZE[size]})}`,
  ).join('') +
  ':where(.dz-combobox[data-invalid]){border-color:var(--dz-color-danger)}' +
  ':where(.dz-combobox[data-disabled]){opacity:.5}' +
  // The field's box draws the ring while the text field has focus.
  `:where(.dz-combobox:focus-within){${FOCUS_RING}}` +
  `:where(.dz-combobox-left){${BOX}margin-inline-start:var(--dz-space-3)}` +
  `:where(.dz-combobox-content){${BOX}flex:1 1 0%;justify-content:center;padding:var(--dz-space-1-5) var(--dz-space-3)}` +
  ':where(.dz-combobox[data-size="lg"] .dz-combobox-content,.dz-combobox[data-size="xl"] .dz-combobox-content){padding-left:var(--dz-space-4);padding-right:var(--dz-space-4)}' +
  ':where(.dz-combobox-input){background:transparent;border:0;color:var(--dz-color-foreground);font-family:var(--dz-font-family-regular);' +
  'margin:0;min-width:0;outline-style:none;padding:0;width:100%}' +
  ':where(.dz-combobox-input)::placeholder{color:var(--dz-color-foreground-muted);opacity:1}' +
  `:where(.dz-combobox-actions){${BOX}align-items:center;flex-direction:row;gap:var(--dz-space-1);margin-inline-end:var(--dz-space-2)}` +
  `:where(.dz-combobox-icon){${BUTTON}align-items:center;justify-content:center;min-width:20px}` +
  ':where(.dz-combobox-icon:disabled){cursor:default}' +
  `:where(.dz-combobox-glyph){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}` +
  // The list: a fixed row height, so only the rows in view are rendered.
  `:where(.dz-combobox-list){${BOX}flex-shrink:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}` +
  `:where(.dz-combobox-row){${BOX}align-items:center;border-radius:var(--dz-radius-sm);cursor:pointer;flex-direction:row;` +
  'height:var(--dz-control-height-md);left:var(--dz-space-1);padding:0 var(--dz-space-3);position:absolute;right:var(--dz-space-1)}' +
  ':where(.dz-combobox-row[aria-selected="true"]:not([aria-disabled="true"]),.dz-combobox-row:not([aria-disabled="true"]):hover,' +
  '.dz-combobox-row:not([aria-disabled="true"]):active){background-color:var(--dz-color-secondary)}' +
  ':where(.dz-combobox-row[aria-disabled="true"]){cursor:default;opacity:.5}' +
  `:where(.dz-combobox-label){${TEXT}color:var(--dz-color-foreground);flex:1 1 0%;font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);font-weight:var(--dz-font-weight-regular);line-height:var(--dz-leading-base);' +
  'max-width:100%;overflow:hidden;overflow-wrap:normal;text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-combobox-row[data-chosen] .dz-combobox-label){font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}' +
  `:where(.dz-combobox-check){${TEXT}color:var(--dz-color-foreground);font-size:var(--dz-font-size-sm);margin-inline-start:var(--dz-space-2)}` +
  `:where(.dz-combobox-status){${BOX}align-items:center;flex-direction:row;gap:var(--dz-space-2);height:var(--dz-control-height-md);` +
  'margin:var(--dz-space-1);padding:0 var(--dz-space-3)}' +
  `:where(.dz-combobox-status-text){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);font-size:var(--dz-font-size-sm)}`

// Pressing these doesn't take focus from the text field.
const keepFocus = (event: MouseEvent) => event.preventDefault()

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
    className,
    ...rest
  } = props
  const theme = useTheme()
  const styleProps = useStyleProps(splitCommonProps(rest)[0])
  const labelId = useId()
  const listId = useId()
  const triggerRef = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)

  // Rows have one height, so the list knows its size and offsets without measuring.
  const rowHeight = theme.controlHeight.md
  const padding = theme.space[1]
  const combobox = useCombobox(props, {
    rowHeight,
    padding,
    border: theme.borderWidth.thin,
    scrollTo: (offset) => {
      if (list.current) list.current.scrollTop = offset
      setOffset(offset)
    },
  })
  const { formField, disabled, invalid, text, selected, rows, activeIndex, chosenIndex, open, close, listHeight, pick, settle, onChangeText, onKeyDown, toggle, clear, inputRef, onListScroll, onListLayout } = combobox
  const [offset, setOffset] = useState(0)
  const optionId = (index: number) => `${listId}-${index}`

  // When it opens: the chosen option a little below the top, as on iOS and Android.
  const startAt = chosenIndex > 2 ? (chosenIndex - 2) * rowHeight : 0
  useLayoutEffect(() => {
    if (!open || !list.current) return
    list.current.scrollTop = startAt
    onListLayout(list.current.clientHeight || maxHeight)
    onListScroll(startAt)
    setOffset(startAt)
    // Only when it opens, not while it is scrolled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Only the rows in view, and a few around them.
  const viewport = Math.min(maxHeight, listHeight)
  const first = Math.max(0, Math.floor((offset - padding) / rowHeight) - OVERSCAN)
  const last = Math.min(rows.length, Math.ceil((offset + viewport) / rowHeight) + OVERSCAN)

  return (
    <>
      <BaseCss />
      <Css id='dz-picker' css={PICKER_FIELD_CSS} />
      <Css id='dz-combobox' css={CSS} />
      <div
        ref={triggerRef}
        className={cx('dz-combobox', className)}
        data-size={size}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        style={mergeCss(styleProps, toCss(style))}
      >
        {leftIcon ? <div className='dz-combobox-left'>{leftIcon}</div> : null}
        <div className='dz-combobox-content'>
          {label ? <span id={labelId} className='dz-picker-label' style={toCss(labelStyle)}>{label}</span> : null}
          <input
            ref={mergeRefs(ref as Ref<HTMLInputElement>, inputRef as Ref<HTMLInputElement>)}
            data-testid={testID}
            className='dz-combobox-input'
            value={text}
            onChange={(event) => onChangeText(event.target.value)}
            placeholder={placeholder}
            readOnly={disabled}
            autoComplete='off'
            {...({ autoCorrect: 'off' } as object)}
            autoCapitalize='none'
            spellCheck={false}
            onBlur={() => {
              settle()
              close()
            }}
            onKeyDown={disabled ? undefined : (event) => onKeyDown(event)}
            role='combobox'
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
            aria-autocomplete='list'
            aria-label={label ? undefined : formField ? undefined : placeholder}
            aria-labelledby={label && !formField ? labelId : undefined}
            {...(invalid && { 'aria-invalid': true })}
            {...formFieldProps(formField, 'text')}
          />
        </div>
        <div className='dz-combobox-actions'>
          {loading ? <Spin diameter={20} color='var(--dz-color-foreground-muted)' /> : null}
          {text !== '' && !disabled ? (
            // Escape clears too; the button is for the pointer.
            <button type='button' className='dz-combobox-icon' aria-label='Clear' tabIndex={-1} onMouseDown={keepFocus} onClick={clear}>
              <span aria-hidden className='dz-combobox-glyph'>{'✕'}</span>
            </button>
          ) : null}
          {/* The arrow keys open the list; the button is for the pointer. */}
          <button
            type='button'
            className='dz-combobox-icon'
            aria-label='Show options'
            aria-expanded={open}
            aria-hidden
            tabIndex={-1}
            disabled={disabled}
            onMouseDown={keepFocus}
            onClick={toggle}
          >
            <span aria-hidden className='dz-combobox-glyph'>{'▾'}</span>
          </button>
        </div>
      </div>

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
        role={rows.length > 0 ? 'listbox' : 'status'}
        accessibilityLabel={label ?? formField?.label ?? placeholder}
        nativeID={listId}
        // Focus stays in the field, so typing goes on.
        initialFocus='none'
      >
        <div
          ref={list}
          className='dz-combobox-list'
          onMouseDown={keepFocus}
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop
            onListScroll(top)
            setOffset(top)
          }}
        >
          {rows.length > 0 ? (
            <div style={{ height: 2 * padding + rows.length * rowHeight, flexShrink: 0, position: 'relative' }}>
              {rows.slice(first, last).map((item, at) => {
                const index = first + at
                const isChosen = item.value === selected
                return (
                  <div
                    key={item.value}
                    id={optionId(index)}
                    className='dz-combobox-row'
                    data-chosen={isChosen || undefined}
                    // A listbox option, highlighted with aria-selected while the field keeps focus.
                    role='option'
                    aria-selected={index === activeIndex}
                    aria-disabled={Boolean(item.disabled)}
                    tabIndex={-1}
                    onClick={() => pick(item)}
                    style={{ top: padding + index * rowHeight }}
                  >
                    <span className='dz-combobox-label'>{item.label}</span>
                    {/* The chosen option is marked by more than its color. */}
                    {isChosen ? <span aria-hidden className='dz-combobox-check'>{'✓'}</span> : null}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className='dz-combobox-status'>
              {loading ? <Spin diameter={20} color='var(--dz-color-foreground-muted)' /> : null}
              <span className='dz-combobox-status-text'>{loading ? loadingText : emptyText}</span>
            </div>
          )}
        </div>
      </FloatingContent>
    </>
  )
}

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
 * move through the list while focus stays in the field; Enter or a press
 * picks. Long lists are virtualized. Needs an OverlayHost, like Popover.
 */
export const Combobox: (props: ComboboxProps) => JSX.Element = withSkeleton(ComboboxBase, ComboboxSkeleton)
