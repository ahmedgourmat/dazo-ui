'use client'

import type { JSX, Ref } from 'react'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { BaseCss, Css, cx, mergeCss, toCss } from '../../styles/css.web'
import { HIDDEN_TEXT, SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { ALERT_CSS } from './alert.styles.web'
import type { AlertProps } from './alert.type'
import { ToneIcon } from './tone-icon'

/**
 * A message that stays on the page. A calm neutral surface; the tone shows as
 * an icon and an accent bar on the leading edge, while the text stays in the
 * foreground colors, so every tone is readable in light and dark.
 */
const AlertBase = ({
  ref,
  testID,
  title,
  description,
  children,
  tone = 'neutral',
  action,
  onDismiss,
  icon,
  style,
  titleStyle,
  descriptionStyle,
  className,
  ...commonProps
}: AlertProps): JSX.Element => {
  const styleProps = useStyleProps(commonProps)

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-testid={testID}
      className={cx('dz-alert', className)}
      data-tone={tone}
      // Danger interrupts screen readers; the others wait for a pause.
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={tone === 'danger' ? 'assertive' : 'polite'}
      style={mergeCss(styleProps, toCss(style))}
    >
      <BaseCss />
      <Css id='dz-alert' css={ALERT_CSS} />
      <div aria-hidden className='dz-alert-accent' />
      {icon === undefined ? <ToneIcon tone={tone} /> : icon}
      <div className='dz-alert-content'>
        <span className='dz-alert-title' style={toCss(titleStyle)}>{title}</span>
        {description ? <span className='dz-alert-description' style={toCss(descriptionStyle)}>{description}</span> : null}
        {children}
        {action ? <div className='dz-alert-action'>{action}</div> : null}
      </div>
      {onDismiss ? (
        <button type='button' className='dz-alert-dismiss' aria-label='Dismiss' onClick={onDismiss}>
          <span aria-hidden className='dz-alert-dismiss-glyph'>{'✕'}</span>
        </button>
      ) : null}
    </div>
  )
}

const SMALL_TEXT = { fontSize: 'var(--dz-font-size-sm)', lineHeight: 'var(--dz-leading-sm)' }

// Inside <Skeleton loading>: the box, as high as its text.
const AlertSkeleton = (props: AlertProps): JSX.Element => {
  const styleProps = useStyleProps(splitCommonProps(props)[0])

  return (
    <SkeletonBox className='dz-alert' style={[styleProps, toCss(props.style)]}>
      <Css id='dz-alert' css={ALERT_CSS} />
      <div className='dz-alert-icon-space' />
      <div className='dz-alert-content'>
        <span className='dz-text' style={{ ...SMALL_TEXT, ...HIDDEN_TEXT }}>{props.title}</span>
        {props.description ? <span className='dz-text' style={{ ...SMALL_TEXT, ...HIDDEN_TEXT }}>{props.description}</span> : null}
      </div>
    </SkeletonBox>
  )
}

export const Alert: (props: AlertProps) => JSX.Element = withSkeleton(AlertBase, AlertSkeleton)
