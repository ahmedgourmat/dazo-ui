'use client'

import { useCallback, useEffect, useId, useRef, type JSX, type Ref } from 'react'
import { useReducedMotion } from '../../hooks/motion'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BOX, BaseCss, Css, cx, TEXT, toCss } from '../../styles/css.web'
import { Backdrop } from '../Overlay/backdrop'
import { mergeRefs } from '../Overlay/merge-refs'
import { useModalBehavior } from '../Overlay/modal'
import { Motion, type MotionFrom } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { usePresence } from '../Overlay/presence'
import { useSheetLayout, type Side } from './sheet.logic'
import type { SheetProps } from './sheet.type'

/** Where it starts when it slides in: just past its edge, a percentage of the panel itself. */
const SLIDE_FROM: Record<Side, MotionFrom> = {
  bottom: { translateY: '100%' },
  top: { translateY: '-100%' },
  left: { translateX: '-100%' },
  right: { translateX: '100%' },
}

const CSS =
  `:where(.dz-sheet-layer){${BOX}inset:0;pointer-events:none;position:absolute}:where(.dz-sheet-layer>*){pointer-events:auto}` +
  `:where(.dz-sheet-edge){${BOX}pointer-events:none;position:absolute}:where(.dz-sheet-edge>*){pointer-events:auto}` +
  ':where(.dz-sheet-edge[data-side="bottom"]){bottom:0;left:0;right:0;width:100%}' +
  ':where(.dz-sheet-edge[data-side="top"]){left:0;right:0;top:0;width:100%}' +
  ':where(.dz-sheet-edge[data-side="left"]){bottom:0;left:0;max-width:90%;top:0}' +
  ':where(.dz-sheet-edge[data-side="right"]){bottom:0;max-width:90%;right:0;top:0}' +
  // The panel takes focus when it opens (so its title is read); no ring for that.
  `:where(.dz-sheet){${BOX}background-color:var(--dz-color-surface-elevated);border:var(--dz-border-width-thin) solid var(--dz-color-border);` +
  'box-shadow:var(--dz-shadow-xl);gap:var(--dz-space-4);outline-style:none;padding:var(--dz-space-6)}' +
  ':where(.dz-sheet[data-side="bottom"]){border-top-left-radius:var(--dz-radius-xl);border-top-right-radius:var(--dz-radius-xl);max-height:90%}' +
  ':where(.dz-sheet[data-side="top"]){border-bottom-left-radius:var(--dz-radius-xl);border-bottom-right-radius:var(--dz-radius-xl);max-height:90%}' +
  ':where(.dz-sheet[data-side="left"]){border-bottom-right-radius:var(--dz-radius-xl);border-top-right-radius:var(--dz-radius-xl);height:100%}' +
  ':where(.dz-sheet[data-side="right"]){border-bottom-left-radius:var(--dz-radius-xl);border-top-left-radius:var(--dz-radius-xl);height:100%}' +
  `:where(.dz-sheet-header){${BOX}gap:var(--dz-space-1-5)}` +
  `:where(.dz-sheet-title){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-semibold);font-size:var(--dz-font-size-lg);` +
  'font-weight:var(--dz-font-weight-semibold);line-height:var(--dz-leading-lg)}' +
  `:where(.dz-sheet-description){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm)}' +
  `:where(.dz-sheet-body){${BOX}flex-shrink:1;overflow-y:auto}`

/**
 * A panel that slides in from an edge, drawn in the nearest OverlayHost (it
 * throws without one). The app picks the edge with `side`. It behaves like a
 * Dialog: modal, focus kept inside, Escape closes it.
 */
export const Sheet = ({
  ref,
  testID,
  open,
  onOpenChange,
  side: sideProp = 'bottom',
  title,
  accessibilityLabel,
  description,
  children,
  snapPoints,
  size = 320,
  dismissible = true,
  style,
  titleStyle,
  descriptionStyle,
  className,
  ...commonProps
}: SheetProps): JSX.Element | null => {
  const host = useOverlayHost('Sheet')
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.slow
  const { mounted, visible } = usePresence(open, duration)
  const panel = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  useModalBehavior({ open, onClose: close, host, panel })
  const { side, vertical, heights, snap, setHostHeight } = useSheetLayout({
    open,
    side: sideProp,
    snapPoints,
    duration,
    dismissible,
    close,
  })

  // Snap points are fractions of the host's height.
  useEffect(() => {
    const element = layer.current
    if (!mounted || !element) return
    setHostHeight(element.offsetHeight)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setHostHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [mounted, setHostHeight])

  if (!mounted) return null

  return (
    <Portal>
      <BaseCss />
      <Css id='dz-sheet' css={CSS} />
      <div ref={layer} className='dz-sheet-layer'>
        <Backdrop visible={visible} duration={duration} onPress={dismissible ? close : undefined} />
        <Motion
          className='dz-sheet-edge'
          data-side={side}
          visible={visible}
          from={SLIDE_FROM[side]}
          duration={duration}
          easing={theme.motion.easing.standard}
          style={vertical ? undefined : { width: size }}
        >
          <div
            ref={mergeRefs(panel, ref as Ref<HTMLDivElement>)}
            data-testid={testID}
            className={cx('dz-sheet', className)}
            data-side={side}
            role='dialog'
            aria-modal
            {...(title ? { 'aria-labelledby': titleId } : { 'aria-label': accessibilityLabel })}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            style={toCss([vertical && heights ? { height: heights[snap], maxHeight: 'none' } : null, styleProps, toCss(style)])}
          >
            {title || description ? (
              <div className='dz-sheet-header'>
                {title ? (
                  <span id={titleId} role='heading' aria-level={2} className='dz-sheet-title' style={toCss(titleStyle)}>
                    {title}
                  </span>
                ) : null}
                {description ? (
                  <span id={descriptionId} className='dz-sheet-description' style={toCss(descriptionStyle)}>
                    {description}
                  </span>
                ) : null}
              </div>
            ) : null}
            {children ? <div className='dz-sheet-body'>{children}</div> : null}
          </div>
        </Motion>
      </div>
    </Portal>
  )
}
