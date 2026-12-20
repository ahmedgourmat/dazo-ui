'use client'

import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type JSX, type KeyboardEvent, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { useControllableState } from '../../hooks/controllable'
import { VALUE_SIZE } from '../../hooks/field-size'
import { useReducedMotion } from '../../hooks/motion'
import { activateKeys } from '../../hooks/press.web'
import { useRovingFocus } from '../../hooks/roving-focus'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { ThemeScopeContext } from '../../providers/Theme/Theme.scope'
import { BOX, BUTTON, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { PICKER_FIELD_CSS } from '../../styles/picker-field.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { mergeRefs } from '../Overlay/merge-refs'
import { OverlayHostContext } from '../Overlay/overlay.context'
import { FloatingContent } from '../Popover/floating-content'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SelectOption, SelectProps } from './select.type'

const SIZES = ['sm', 'md', 'lg', 'xl'] as const

const CSS =
  // The field is one <button>, drawn as the picker box.
  `:where(.dz-select){${BUTTON}align-items:center;background-color:var(--dz-color-surface);border:var(--dz-border-width-thin) solid var(--dz-color-input);` +
  'border-radius:var(--dz-radius-md);flex-direction:row;text-align:start}' +
  SIZES.map(
    (size) =>
      `:where(.dz-select[data-size="${size}"]){min-height:var(--dz-control-height-${size})}` +
      `:where(.dz-select[data-size="${size}"] .dz-picker-value){font-size:var(--dz-font-size-${VALUE_SIZE[size]});line-height:var(--dz-leading-${VALUE_SIZE[size]})}`,
  ).join('') +
  ':where(.dz-select[data-invalid]){border-color:var(--dz-color-danger)}' +
  ':where(.dz-select:disabled){cursor:default;opacity:.5}' +
  '@media (hover:hover){:where(.dz-select:enabled:hover){background-color:var(--dz-color-surface-muted)}}' +
  `:where(.dz-select:focus-visible){${FOCUS_RING}}` +
  `:where(.dz-select-content){${BOX}flex:1 1 0%;justify-content:center;padding:var(--dz-space-1-5) var(--dz-space-3)}` +
  ':where(.dz-select[data-size="lg"] .dz-select-content,.dz-select[data-size="xl"] .dz-select-content){padding-left:var(--dz-space-4);padding-right:var(--dz-space-4)}' +
  // The content's padding already spaces the icons from the text.
  `:where(.dz-select-icon){${BOX}align-items:center;justify-content:center}` +
  ':where(.dz-select-icon[data-side="left"]){margin-left:var(--dz-space-3);margin-right:-4px}' +
  ':where(.dz-select-icon[data-side="right"]){margin-left:-4px;margin-right:var(--dz-space-3)}' +
  ':where(.dz-select[data-size="lg"] .dz-select-icon[data-side="left"],.dz-select[data-size="xl"] .dz-select-icon[data-side="left"]){margin-left:var(--dz-space-4)}' +
  ':where(.dz-select[data-size="lg"] .dz-select-icon[data-side="right"],.dz-select[data-size="xl"] .dz-select-icon[data-side="right"]){margin-right:var(--dz-space-4)}' +
  `:where(.dz-select-chevron){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}` +
  // The options. Compact under a mouse.
  // Under the field the list brings its padding; in the modal the menu has it.
  `:where(.dz-select-list){${BOX}}:where(.dz-select-list[data-anchored]){padding:var(--dz-space-1)}` +
  `:where(.dz-select-option){${BOX}align-items:center;border-radius:var(--dz-radius-sm);cursor:pointer;flex-direction:row;` +
  'min-height:var(--dz-control-height-md);outline-style:none;padding:0 var(--dz-space-3)}' +
  ':where(.dz-select-option[aria-checked="true"]:not([aria-disabled="true"]),.dz-select-option:not([aria-disabled="true"]):hover,' +
  '.dz-select-option:not([aria-disabled="true"]):active){background-color:var(--dz-color-secondary)}' +
  ':where(.dz-select-option[aria-disabled="true"]){cursor:default;opacity:.5}' +
  // Inside the row: the menu clips anything outside it.
  `:where(.dz-select-option:focus-visible){${FOCUS_RING}outline-offset:-2px}` +
  `:where(.dz-select-option-icon){${BOX}margin-right:8px}` +
  `:where(.dz-select-option-label){${TEXT}color:var(--dz-color-foreground);flex:1 1 0%;font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);font-weight:var(--dz-font-weight-regular);line-height:var(--dz-leading-base)}' +
  ':where(.dz-select-option[aria-checked="true"] .dz-select-option-label){font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}' +
  `:where(.dz-select-check){${TEXT}color:var(--dz-color-foreground);font-size:var(--dz-font-size-sm);margin-left:var(--dz-space-2)}` +
  // Without an OverlayHost: a centered modal over the page.
  '@keyframes dz-fade-in{from{opacity:0}}' +
  `:where(.dz-select-modal){${BOX}inset:0;justify-content:center;padding:var(--dz-space-5);position:fixed;z-index:1000}` +
  ':where(.dz-select-modal[data-fade]){animation:dz-fade-in var(--dz-duration-normal) var(--dz-easing-standard)}' +
  `:where(.dz-select-menu){${BOX}background-color:var(--dz-color-surface-elevated);border:var(--dz-border-width-thin) solid var(--dz-color-border);` +
  'border-radius:var(--dz-radius-lg);box-shadow:var(--dz-shadow-lg);max-height:320px;overflow-y:auto;padding:var(--dz-space-1);z-index:1}' +
  ':where(.dz-select-backdrop){background-color:rgba(0,0,0,.4);inset:0;position:absolute}'

const FOCUSABLE = '[role="radio"]:not([aria-disabled="true"])'

/**
 * Without an OverlayHost: the options in a modal dialog over the page, as
 * React Native's Modal shows them on iOS and Android. Escape and a press
 * outside close it; focus moves to the options and back to the field.
 */
const SelectModal = ({ label, onClose, triggerRef, children }: { label: string; onClose: () => void; triggerRef: { current: unknown }; children: JSX.Element }) => {
  const reduceMotion = useReducedMotion()
  const scope = useContext(ThemeScopeContext)
  const menu = useRef<HTMLDivElement>(null)
  const latestClose = useRef(onClose)
  useEffect(() => {
    latestClose.current = onClose
  })

  useEffect(() => {
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    ;(items.find((item) => item.getAttribute('aria-checked') === 'true') ?? items[0])?.focus()
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') latestClose.current()
    }
    document.addEventListener('keyup', onKey)
    const opener = triggerRef.current as HTMLElement | null
    return () => {
      document.removeEventListener('keyup', onKey)
      opener?.focus({ preventScroll: true })
    }
  }, [triggerRef])

  return createPortal(
    <div data-dz-theme={scope ?? undefined} style={{ display: 'contents' }}>
      <div className='dz-select-modal' role='dialog' aria-modal aria-label={label} data-fade={reduceMotion ? undefined : true}>
        {/* The menu comes first, so focus moves to the first option rather than the backdrop. */}
        <div ref={menu} className='dz-select-menu'>
          {children}
        </div>
        {/* A press outside the menu closes it. Hidden from screen readers: they pick an option or press Escape. */}
        <div aria-hidden className='dz-select-backdrop' onClick={onClose} />
      </div>
    </div>,
    document.body,
  )
}

const SelectBase = ({
  ref,
  testID,
  label,
  placeholder = 'Select an option',
  value,
  defaultValue,
  options,
  onChange,
  disabled: disabledProp = false,
  size = 'md',
  leftIcon,
  rightIcon,
  style,
  labelStyle,
  className,
  ...commonProps
}: SelectProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const valueId = useId()
  const [openState, setOpen] = useState(false)
  const open = openState && !disabled
  // Inside an OverlayHost the options open in a panel under the field; without one, in a modal.
  const anchored = useContext(OverlayHostContext) !== null
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const roving = useRovingFocus()
  const close = useCallback(() => setOpen(false), [])
  // null is a controlled "nothing selected", so a form can clear the field.
  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue ?? null)
  const selectedOption = useMemo<SelectOption | undefined>(() => options.find((option) => option.value === selected), [options, selected])
  const displayValue = selectedOption?.label ?? placeholder
  const menuName = label ?? placeholder

  const renderOption = (item: SelectOption) => {
    const isSelected = item.value === selected
    const pick = () => {
      if (item.disabled) return
      setSelected(item.value)
      onChange?.(item.value)
      setOpen(false)
    }
    return (
      <div
        key={item.value}
        className='dz-select-option'
        role='radio'
        tabIndex={item.disabled ? -1 : 0}
        aria-checked={isSelected}
        aria-disabled={Boolean(item.disabled)}
        onClick={pick}
        {...activateKeys(pick, item.disabled)}
      >
        {item.icon ? <div className='dz-select-option-icon'>{item.icon}</div> : null}
        <span className='dz-select-option-label'>{item.label}</span>
        {/* The selected option is marked by more than its color. */}
        {isSelected ? <span aria-hidden className='dz-select-check'>{'✓'}</span> : null}
      </div>
    )
  }

  const list = (
    // One choice out of many.
    <div className='dz-select-list' data-anchored={anchored || undefined} role={anchored ? undefined : 'radiogroup'} aria-label={anchored ? undefined : menuName} {...roving}>
      {options.map(renderOption)}
    </div>
  )

  return (
    <>
      <BaseCss />
      <Css id='dz-picker' css={PICKER_FIELD_CSS} />
      <Css id='dz-select' css={CSS} />
      <button
        ref={mergeRefs(ref as Ref<HTMLButtonElement>, triggerRef)}
        type='button'
        data-testid={testID}
        className={cx('dz-select', className)}
        data-size={size}
        data-invalid={formField?.invalid || undefined}
        onClick={disabled ? undefined : () => setOpen(!open)}
        disabled={disabled}
        // ArrowDown and ArrowUp open a closed select, like a native <select>.
        onKeyDown={(event: KeyboardEvent) => {
          if (disabled || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
          event.preventDefault()
          setOpen(true)
        }}
        // No aria-label: the name comes from the visible label and value
        // ("Plan Pro"), so voice-control users can say what they see.
        aria-expanded={open}
        aria-controls={anchored && open ? listId : undefined}
        aria-disabled={disabled}
        {...formFieldProps(formField, 'value', { valueId, value: displayValue })}
        style={mergeCss(styleProps, toCss(style))}
      >
        {leftIcon ? <span className='dz-select-icon' data-side='left'>{leftIcon}</span> : null}
        <span className='dz-select-content'>
          {label ? <span className='dz-picker-label' style={toCss(labelStyle)}>{label}</span> : null}
          <span id={valueId} className='dz-picker-value' data-placeholder={!selectedOption || undefined}>
            {displayValue}
          </span>
        </span>
        <span className='dz-select-icon' data-side='right'>
          {/* Decoration: aria-expanded already says this opens a menu. */}
          {rightIcon ?? <span aria-hidden className='dz-select-chevron'>{'▾'}</span>}
        </span>
      </button>

      {anchored ? (
        <FloatingContent
          component='Select'
          open={open}
          onClose={close}
          triggerRef={triggerRef}
          placement='bottom-start'
          offset={4}
          matchTriggerWidth
          maxHeight={320}
          role='radiogroup'
          accessibilityLabel={menuName}
          nativeID={listId}
          initialFocus='first'
          closeOnFocusOut
        >
          {list}
        </FloatingContent>
      ) : open ? (
        <SelectModal label={menuName} onClose={close} triggerRef={triggerRef}>
          {list}
        </SelectModal>
      ) : null}
    </>
  )
}

// Inside <Skeleton loading>: the field's box, as high as with its label.
const SelectSkeleton = (props: SelectProps): JSX.Element => {
  const theme = useTheme()
  const size = props.size ?? 'md'
  const withLabel = props.label
    ? 2 * theme.space[1.5] + theme.leading.xs + theme.leading[VALUE_SIZE[size]] + 2 * theme.borderWidth.thin
    : 0
  return <FieldSkeleton props={props} height={Math.max(theme.controlHeight[size], withLabel)} />
}

export const Select: (props: SelectProps) => JSX.Element = withSkeleton(SelectBase, SelectSkeleton)
