'use client'

import { useCallback, useEffect, useId, useRef, useState, type JSX, type Ref } from 'react'
import { VALUE_SIZE } from '../../hooks/field-size'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BUTTON, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { PICKER_FIELD_CSS } from '../../styles/picker-field.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { FileInputProps, PickedFile } from './file-input.type'

const CSS =
  ':where(.dz-file-input[data-clear] .dz-picker-button){padding-right:0}' +
  `:where(.dz-file-input-clear){${BUTTON}justify-content:center;padding-left:12px;padding-right:var(--dz-space-3)}` +
  ':where(.dz-picker[data-size="lg"] .dz-file-input-clear,.dz-picker[data-size="xl"] .dz-file-input-clear){padding-right:var(--dz-space-4)}' +
  '@media (hover:hover){:where(.dz-file-input-clear:hover){opacity:.7}}' +
  // Inside the button: the box would clip a ring outside it.
  `:where(.dz-file-input-clear:focus-visible){${FOCUS_RING}outline-offset:-2px}` +
  `:where(.dz-file-input-clear-text){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);` +
  'font-size:var(--dz-font-size-sm);font-weight:var(--dz-font-weight-medium);line-height:var(--dz-leading-sm)}'

const revokeObjectUrls = (urls: string[]): void => {
  for (const url of urls) URL.revokeObjectURL?.(url)
}

const FileInputBase = ({
  ref,
  testID,
  label,
  value,
  placeholder = 'Choose a file',
  accept,
  multiple = false,
  disabled: disabledProp = false,
  size = 'md',
  leftIcon,
  rightIcon,
  autoOpenPicker = true,
  onFilesSelected,
  onPress,
  onClear,
  style,
  labelStyle,
  customPicker,
  className,
  ...commonProps
}: FileInputProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const valueId = useId()
  const [selectedFiles, setSelectedFiles] = useState<PickedFile[]>([])

  // blob: URLs this FileInput created for the browser's picker. Each set is
  // freed when the selection changes, is cleared, or the FileInput unmounts;
  // URLs from customPicker belong to the app and are left alone.
  const ownedUrls = useRef<string[]>([])
  useEffect(() => () => {
    revokeObjectUrls(ownedUrls.current)
    ownedUrls.current = []
  }, [])

  const applySelectedFiles = useCallback((files: PickedFile[], createdUrls: string[] = []) => {
    revokeObjectUrls(ownedUrls.current)
    ownedUrls.current = createdUrls
    setSelectedFiles(files)
    onFilesSelected?.(files)
  }, [onFilesSelected])

  const openBrowserPicker = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = multiple
    input.accept = accept ?? ''
    input.onchange = () => {
      const files = Array.from(input.files ?? []).map((file) => ({
        name: file.name,
        uri: URL.createObjectURL?.(file) ?? '',
        size: file.size,
        mimeType: file.type,
        file,
      }))
      applySelectedFiles(files, files.map((file) => file.uri).filter(Boolean))
    }
    input.click()
  }, [applySelectedFiles, accept, multiple])

  const handlePress = useCallback(async () => {
    if (disabled) return
    onPress?.()
    if (!autoOpenPicker) return
    if (customPicker) {
      try {
        const files = await customPicker({ accept, multiple })
        if (files) applySelectedFiles(files)
      } catch (error) {
        console.error('Error with custom picker:', error)
      }
      return
    }
    openBrowserPicker()
  }, [autoOpenPicker, disabled, onPress, openBrowserPicker, customPicker, applySelectedFiles, accept, multiple])

  const handleClear = useCallback(() => {
    applySelectedFiles([])
    onClear?.()
  }, [applySelectedFiles, onClear])

  // `value` is the source of truth when given (controlled): the field shows it
  // and nothing else, so it can't disagree with the files picked here.
  // Without it, the field shows the names of the files picked here.
  const controlled = value !== undefined
  const shownValue = controlled ? value.trim() : selectedFiles.map((file) => file.name).join(', ')
  const displayValue = shownValue || placeholder

  // Controlled fields only offer Clear when the app can react to it.
  const showClear = Boolean(shownValue) && (!controlled || Boolean(onClear || onFilesSelected))

  // The bordered box holds two separate buttons: the picker and "Clear".
  // A button inside a button is invalid HTML and hard to reach with a screen reader.
  return (
    <div
      className={cx('dz-picker', 'dz-file-input', className)}
      data-size={size}
      data-invalid={formField?.invalid || undefined}
      data-disabled={disabled || undefined}
      data-clear={showClear || undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-picker' css={PICKER_FIELD_CSS} />
      <Css id='dz-file-input' css={CSS} />
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type='button'
        data-testid={testID}
        className='dz-picker-button'
        onClick={() => void handlePress()}
        disabled={disabled}
        // No aria-label: the name comes from the visible label and value, so
        // voice-control users can say what they see.
        aria-disabled={disabled}
        {...formFieldProps(formField, 'value', { valueId, value: displayValue })}
      >
        {leftIcon ? <span className='dz-picker-icon' data-side='left'>{leftIcon}</span> : null}
        <span className='dz-picker-content'>
          {label ? <span className='dz-picker-label' style={toCss(labelStyle)}>{label}</span> : null}
          <span id={valueId} className='dz-picker-value' data-placeholder={!shownValue || undefined}>
            {displayValue}
          </span>
        </span>
        {rightIcon ? <span className='dz-picker-icon' data-side='right'>{rightIcon}</span> : null}
      </button>

      {showClear ? (
        <button type='button' className='dz-file-input-clear' onClick={handleClear} aria-label={label ? `Clear ${label}` : 'Clear'}>
          <span className='dz-file-input-clear-text'>Clear</span>
        </button>
      ) : null}
    </div>
  )
}

// Inside <Skeleton loading>: the field's box, as high as with its label.
const FileInputSkeleton = (props: FileInputProps): JSX.Element => {
  const theme = useTheme()
  const size = props.size ?? 'md'
  const withLabel = props.label
    ? 2 * theme.space[1.5] + theme.leading.xs + theme.leading[VALUE_SIZE[size]] + 2 * theme.borderWidth.thin
    : 0
  return <FieldSkeleton props={props} height={Math.max(theme.controlHeight[size], withLabel)} />
}

export const FileInput: (props: FileInputProps) => JSX.Element = withSkeleton(FileInputBase, FileInputSkeleton)
