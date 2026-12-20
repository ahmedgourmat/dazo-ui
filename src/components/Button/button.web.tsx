'use client'

import type { JSX, ReactNode, Ref } from 'react'
import { usePress } from '../../hooks/press.web'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { Spin } from '../../primitives/spin.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { BUTTON_CSS } from './button.styles.web'
import type { ButtonProps } from './button.type'

const HIDDEN = { opacity: 0 } as const

const Icon = ({ side, children, hidden }: { side: 'left' | 'right'; children: ReactNode; hidden?: boolean }) => (
  <span className='dz-button-icon' data-side={side} style={hidden ? HIDDEN : undefined}>
    {children}
  </span>
)

// A real <button type="button">: Enter and Space press it, and it never submits a form.
const ButtonBase = ({
  ref,
  testID,
  label,
  onPress,
  onLongPress,
  'aria-expanded': ariaExpanded,
  'aria-haspopup': ariaHasPopup,
  'aria-controls': ariaControls,
  'aria-describedby': ariaDescribedBy,
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  icon,
  variant = 'solid',
  size = 'md',
  fullWidth = false,
  style,
  labelStyle,
  className,
  // accessibilityHint stays in here: iOS and Android only, the web uses aria-describedby.
  ...commonProps
}: ButtonProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)
  const press = usePress(onPress, onLongPress)
  const resolvedLeftIcon = leftIcon ?? icon

  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type='button'
      data-testid={testID}
      className={cx('dz-button', className)}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-disabled={disabled || undefined}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHasPopup}
      aria-controls={ariaControls}
      aria-describedby={ariaDescribedBy}
      style={mergeCss(styleProps, toCss(style))}
      {...press}
    >
      <BaseCss />
      <Css id='dz-button' css={BUTTON_CSS} />
      {loading && (
        // Hidden from screen readers: the button itself is announced as busy,
        // and an unnamed spinner would be read out as an empty progress bar.
        <span className='dz-button-busy' aria-hidden>
          <span role='progressbar' style={{ display: 'flex' }}>
            <Spin diameter={20} color='currentColor' />
          </span>
        </span>
      )}
      <span className='dz-button-content' style={loading ? HIDDEN : undefined}>
        {resolvedLeftIcon ? <Icon side='left'>{resolvedLeftIcon}</Icon> : null}
        <span className='dz-text dz-button-label' style={toCss(labelStyle)}>
          {label}
        </span>
        {rightIcon ? <Icon side='right'>{rightIcon}</Icon> : null}
      </span>
    </button>
  )
}

// Inside <Skeleton loading>: the same box and label width, without the button.
const ButtonSkeleton = (props: ButtonProps): JSX.Element => {
  const { label, size = 'md', fullWidth = false, style, labelStyle } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const leftIcon = props.leftIcon ?? props.icon

  return (
    <SkeletonBox
      className='dz-button'
      data={{ 'data-size': size, 'data-full-width': fullWidth || undefined }}
      style={[styleProps, toCss(style)]}
    >
      <Css id='dz-button' css={BUTTON_CSS} />
      {leftIcon ? <Icon side='left' hidden>{leftIcon}</Icon> : null}
      <span className='dz-text dz-button-label' style={mergeCss(toCss(labelStyle), HIDDEN_TEXT)}>
        {label}
      </span>
      {props.rightIcon ? <Icon side='right' hidden>{props.rightIcon}</Icon> : null}
    </SkeletonBox>
  )
}

export const Button: (props: ButtonProps) => JSX.Element = withSkeleton(ButtonBase, ButtonSkeleton)
