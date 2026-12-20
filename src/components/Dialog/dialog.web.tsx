'use client'

import { useCallback, useId, useRef, type JSX, type Ref } from 'react'
import { useReducedMotion } from '../../hooks/motion'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, TEXT, toCss } from '../../styles/css.web'
import { Backdrop } from '../Overlay/backdrop'
import { mergeRefs } from '../Overlay/merge-refs'
import { useModalBehavior } from '../Overlay/modal'
import { Motion } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { usePresence } from '../Overlay/presence'
import type { DialogProps } from './dialog.type'

const WIDTHS = { sm: 400, md: 560, lg: 720 } as const

const CSS =
  `:where(.dz-dialog-layer){${BOX}align-items:center;inset:0;justify-content:center;padding:var(--dz-space-4);pointer-events:none;position:absolute}` +
  ':where(.dz-dialog-layer>*){pointer-events:auto}' +
  // The panel takes focus when it opens (so its title is read); no ring for that.
  `:where(.dz-dialog){${BOX}background-color:var(--dz-color-surface-elevated);border:var(--dz-border-width-thin) solid var(--dz-color-border);` +
  'border-radius:var(--dz-radius-lg);box-shadow:var(--dz-shadow-xl);gap:var(--dz-space-4);max-height:100%;outline-style:none;' +
  'padding:var(--dz-space-6);width:100%}' +
  `:where(.dz-dialog-header){${BOX}gap:var(--dz-space-1-5)}` +
  `:where(.dz-dialog-title){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-semibold);font-size:var(--dz-font-size-lg);` +
  'font-weight:var(--dz-font-weight-semibold);line-height:var(--dz-leading-lg)}' +
  `:where(.dz-dialog-description){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm)}' +
  `:where(.dz-dialog-body){${BOX}flex-shrink:1;overflow-y:auto}` +
  `:where(.dz-dialog-actions){${BOX}flex-direction:row;flex-wrap:wrap;gap:var(--dz-space-2);justify-content:flex-end}`

/**
 * A modal dialog, drawn in the nearest OverlayHost (it throws without one).
 * While open, the content behind it is hidden from screen readers, focus stays
 * inside it, and Escape closes it.
 */
export const Dialog = ({
  ref,
  testID,
  open,
  onOpenChange,
  title,
  description,
  children,
  actions,
  size = 'md',
  alert = false,
  style,
  titleStyle,
  descriptionStyle,
  className,
  ...commonProps
}: DialogProps): JSX.Element | null => {
  const host = useOverlayHost('Dialog')
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.normal
  const { mounted, visible } = usePresence(open, duration)
  const panel = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  useModalBehavior({ open, onClose: close, host, panel })

  if (!mounted) return null

  return (
    <Portal>
      <BaseCss />
      <Css id='dz-dialog' css={CSS} />
      <div className='dz-dialog-layer'>
        <Backdrop visible={visible} duration={duration} onPress={alert ? undefined : close} />
        <Motion
          ref={mergeRefs(panel, ref as Ref<HTMLDivElement>)}
          testID={testID}
          className={cx('dz-dialog', className)}
          visible={visible}
          from={{ opacity: 0, scale: 0.96 }}
          duration={duration}
          easing={theme.motion.easing.standard}
          role={alert ? 'alertdialog' : 'dialog'}
          aria-modal
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          style={[{ maxWidth: WIDTHS[size] }, styleProps, toCss(style)]}
        >
          <div className='dz-dialog-header'>
            <span id={titleId} role='heading' aria-level={2} className='dz-dialog-title' style={toCss(titleStyle)}>
              {title}
            </span>
            {description ? (
              <span id={descriptionId} className='dz-dialog-description' style={toCss(descriptionStyle)}>
                {description}
              </span>
            ) : null}
          </div>
          {children ? <div className='dz-dialog-body'>{children}</div> : null}
          {actions ? <div className='dz-dialog-actions'>{actions}</div> : null}
        </Motion>
      </div>
    </Portal>
  )
}
