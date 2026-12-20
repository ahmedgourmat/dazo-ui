'use client'

import { useCallback, useId, useLayoutEffect, useRef, useState, type CSSProperties, type JSX } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BaseCss, Css, cx, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { FIELD_CSS } from '../Input/input.styles.web'
import { setRef, textFieldAttributes, withTextFieldMethods } from '../Input/text-field.web'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { TextareaProps } from './textarea.type'

// The line height that matches each size's text (Input: sm 14, md/lg 16, xl 18).
const LINE_STEP = { sm: 'sm', md: 'base', lg: 'base', xl: 'lg' } as const

const CSS =
  ':where(.dz-field[data-multiline]){align-items:stretch;flex-direction:column;padding-bottom:var(--dz-space-2);padding-top:var(--dz-space-2)}' +
  ':where(textarea.dz-field-text){flex:none;overflow:auto;resize:none}' +
  `:where(.dz-field-count){${TEXT}align-self:flex-end;color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-xs);line-height:var(--dz-leading-xs);margin-top:var(--dz-space-1)}' +
  ':where(.dz-field-count[data-full]){color:var(--dz-color-danger)}'

const TextareaBase = ({
  ref,
  value,
  defaultValue,
  onChangeText,
  textColor,
  variant = 'outline',
  size = 'md',
  invalid: invalidProp = false,
  rows = 3,
  maxRows,
  showCount = false,
  maxLength,
  style,
  inputStyle,
  placeholderTextColor,
  editable: editableProp = true,
  readOnly,
  onContentSizeChange,
  className,
  ...rest
}: TextareaProps): JSX.Element => {
  // Style props (padding, width, margin, …) style the field's box;
  // the text field props go to the <textarea>.
  const [commonProps, fieldProps] = splitCommonProps(rest)
  const styleProps = useStyleProps(commonProps)
  // A FormField around the field can mark it invalid or disabled too.
  const formField = useFormField()
  const invalid = invalidProp || Boolean(formField?.invalid)
  const editable = editableProp && !readOnly && !formField?.disabled
  const theme = useTheme()
  const [text, setText] = useControllableState(value, defaultValue ?? '', onChangeText)
  const countId = useId()
  const element = useRef<HTMLTextAreaElement | null>(null)
  const textareaRef = useCallback(
    (textarea: HTMLTextAreaElement | null) => {
      element.current = textarea
      setRef(ref, textarea && withTextFieldMethods(textarea, () => setText('')))
    },
    [ref, setText],
  )

  // Between `rows` and `maxRows` lines the field follows its text, then scrolls.
  const lineHeight = theme.leading[LINE_STEP[size]]
  const minHeight = rows * lineHeight
  const maxHeight = Math.max(rows, maxRows ?? rows) * lineHeight
  const [contentHeight, setContentHeight] = useState(minHeight)
  const height = Math.min(maxHeight, Math.max(minHeight, contentHeight))

  // The text's height: shrink the field to nothing for a moment and read how
  // tall its content is, as React Native reports with onContentSizeChange.
  useLayoutEffect(() => {
    const textarea = element.current
    if (!textarea) return
    const previous = textarea.style.height
    textarea.style.height = '0px'
    const content = { width: textarea.clientWidth, height: textarea.scrollHeight }
    textarea.style.height = previous
    setContentHeight(content.height)
    onContentSizeChange?.({ nativeEvent: { contentSize: content } })
    // Measured again when the text changes; onContentSizeChange may be a new function every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <div
      className={cx('dz-field', className)}
      data-multiline
      data-variant={variant}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={!editable || undefined}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-field' css={FIELD_CSS} />
      <Css id='dz-textarea' css={CSS} />
      <textarea
        {...textFieldAttributes(fieldProps, true)}
        ref={textareaRef}
        className='dz-field-text'
        rows={rows}
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={maxLength}
        readOnly={!editable}
        // The count is the field's description.
        {...(showCount && { 'aria-describedby': countId })}
        {...(invalid && { 'aria-invalid': true })}
        {...formFieldProps(formField, 'text', { ownDescriptionId: showCount ? countId : undefined })}
        style={mergeCss(
          { lineHeight: `${lineHeight}px`, height },
          placeholderTextColor ? ({ '--dz-placeholder': placeholderTextColor } as CSSProperties) : null,
          textColor ? { color: textColor } : null,
          toCss(inputStyle),
        )}
      />
      {showCount ? (
        <span id={countId} className='dz-field-count' data-full={(maxLength !== undefined && text.length >= maxLength) || undefined}>
          {maxLength !== undefined ? `${text.length} / ${maxLength}` : text.length}
        </span>
      ) : null}
    </div>
  )
}

// Inside <Skeleton loading>: the field's box at the height it starts with.
const TextareaSkeleton = (props: TextareaProps): JSX.Element => {
  const theme = useTheme()
  const { rows = 3, size = 'md', showCount = false } = props
  const height =
    rows * theme.leading[LINE_STEP[size]] +
    2 * theme.space[2] +
    2 * theme.borderWidth.thin +
    (showCount ? theme.space[1] + theme.leading.xs : 0)
  return <FieldSkeleton props={props} height={height} />
}

export const Textarea: (props: TextareaProps) => JSX.Element = withSkeleton(TextareaBase, TextareaSkeleton)
