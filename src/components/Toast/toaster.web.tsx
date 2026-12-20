'use client'

import { useCallback, useState, type CSSProperties, type JSX } from 'react'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { BOX, BUTTON, BaseCss, Css, FOCUS_RING, TEXT, toCss } from '../../styles/css.web'
import { ToneIcon } from '../Alert/tone-icon'
import { Button } from '../Button'
import { Motion } from '../Overlay/motion'
import { usePresence } from '../Overlay/presence'
import { ToastContext } from './toast.context'
import { useToastLifetime, useToasts } from './toast.logic'
import type { ToasterProps, ToastItem } from './toast.type'

const TONES = ['danger', 'success', 'warning', 'info'] as const
const SMALL = 'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);'

const CSS =
  `:where(.dz-toaster){${BOX}flex:1 1 0%}` +
  `:where(.dz-toaster-layer){${BOX}align-items:center;gap:var(--dz-space-2);inset:0;justify-content:flex-end;padding:var(--dz-space-4);` +
  'pointer-events:none;position:absolute}' +
  ':where(.dz-toaster-layer[data-placement="top"]){justify-content:flex-start}' +
  // Every toast as wide as the stack, whatever its text.
  `:where(.dz-toast-slot){${BOX}max-width:420px;pointer-events:auto;width:100%}` +
  `:where(.dz-toast){${BOX}align-items:flex-start;background-color:var(--dz-color-surface-elevated);border:var(--dz-border-width-thin) solid var(--dz-color-border);` +
  'border-radius:var(--dz-radius-md);box-shadow:var(--dz-shadow-lg);flex-direction:row;gap:var(--dz-space-3);overflow:hidden;' +
  'padding:var(--dz-space-3) var(--dz-space-3) var(--dz-space-3) var(--dz-space-4)}' +
  `:where(.dz-toast-accent){${BOX}background-color:var(--dz-color-primary);bottom:0;left:0;position:absolute;top:0;width:3px}` +
  TONES.map((tone) => `:where(.dz-toast[data-tone="${tone}"]>.dz-toast-accent){background-color:var(--dz-color-${tone})}`).join('') +
  `:where(.dz-toast-content){${BOX}flex:1 1 0%;gap:var(--dz-space-1)}` +
  `:where(.dz-toast-title){${TEXT}${SMALL}color:var(--dz-color-foreground);font-family:var(--dz-font-family-semibold);font-weight:var(--dz-font-weight-semibold)}` +
  `:where(.dz-toast-description){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular)}` +
  `:where(.dz-toast-action){${BOX}}` +
  `:where(.dz-toast-dismiss){${BUTTON}align-items:center;border-radius:var(--dz-radius-sm);height:24px;justify-content:center;width:24px}` +
  '@media (hover:hover){:where(.dz-toast-dismiss:hover){background-color:var(--dz-color-secondary)}}' +
  `:where(.dz-toast-dismiss:focus-visible){${FOCUS_RING}}` +
  ':where(.dz-toast-dismiss)::after{content:"";inset:-12px;position:absolute}' +
  `:where(.dz-toast-dismiss-glyph){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}`

type ToastViewProps = {
  item: ToastItem
  placement: 'top' | 'bottom'
  duration: number
  onDismiss: (id: string) => void
}

const ToastView = ({ item, placement, duration, onDismiss }: ToastViewProps): JSX.Element => {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const { visible } = usePresence(!item.leaving, reduceMotion ? 0 : theme.motion.duration.normal)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const dismiss = useCallback(() => onDismiss(item.id), [onDismiss, item.id])

  // Closes itself, except while the pointer is over it or a button in it has focus.
  useToastLifetime(item, duration, hovered || focused, dismiss)

  return (
    <Motion
      className='dz-toast-slot'
      visible={visible}
      from={{ opacity: 0, translateY: placement === 'bottom' ? 16 : -16 }}
      duration={reduceMotion ? 0 : theme.motion.duration.normal}
      easing={theme.motion.easing.standard}
    >
      <div
        className='dz-toast'
        data-tone={item.tone ?? 'neutral'}
        role={item.tone === 'danger' ? 'alert' : 'status'}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <div aria-hidden className='dz-toast-accent' />
        <ToneIcon tone={item.tone ?? 'neutral'} />
        <div className='dz-toast-content'>
          <span className='dz-toast-title'>{item.title}</span>
          {item.description ? <span className='dz-toast-description'>{item.description}</span> : null}
        </div>
        {item.action ? (
          <div className='dz-toast-action'>
            <Button
              label={item.action.label}
              size='sm'
              variant='outline'
              onPress={() => {
                item.action?.onPress()
                dismiss()
              }}
            />
          </div>
        ) : null}
        <button type='button' className='dz-toast-dismiss' aria-label='Dismiss notification' onClick={dismiss}>
          <span aria-hidden className='dz-toast-dismiss-glyph'>{'✕'}</span>
        </button>
      </div>
    </Motion>
  )
}

/**
 * Shows toasts for the content inside it. Toasts live inside their Toaster:
 * wrap a screen to show toasts on that screen (they go away when you leave it),
 * or the whole app to keep them across screens. It doesn't need an
 * OverlayHost, and it isn't part of one.
 */
export const Toaster = ({
  children,
  placement = 'bottom',
  max = 3,
  duration = 5000,
  offset,
  style,
  testID,
}: ToasterProps): JSX.Element => {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const { items, api } = useToasts({ max, exit: reduceMotion ? 0 : theme.motion.duration.normal })
  // Newest closest to the edge it appears from.
  const ordered = placement === 'bottom' ? items : [...items].reverse()
  const edge: CSSProperties | undefined =
    offset === undefined ? undefined : placement === 'bottom' ? { paddingBottom: offset } : { paddingTop: offset }

  return (
    <ToastContext.Provider value={api}>
      <div data-testid={testID} className='dz-toaster' style={toCss(style)}>
        <BaseCss />
        <Css id='dz-toast' css={CSS} />
        {children}
        {/* Always present, so screen readers announce toasts as they arrive. */}
        <div className='dz-toaster-layer' data-placement={placement} aria-live='polite' style={edge}>
          {ordered.map((item) => (
            <ToastView key={item.id} item={item} placement={placement} duration={duration} onDismiss={api.dismiss} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  )
}
