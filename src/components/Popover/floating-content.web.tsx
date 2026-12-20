'use client'

import { useCallback, useEffect, useRef, useState, type JSX, type ReactNode, type Ref, type RefObject } from 'react'
import { isRightToLeft } from '../../hooks/direction'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { BOX, Css, mergeCss, toCss, type StyleInput } from '../../styles/css.web'
import type { HostHandle } from '../../styles/style.types'
import { mergeRefs } from '../Overlay/merge-refs'
import { Motion } from '../Overlay/motion'
import { useOverlayHost } from '../Overlay/overlay.context'
import { Portal } from '../Overlay/portal'
import { usePresence } from '../Overlay/presence'
import { useFloatingBehavior } from './floating'
import { inWindow, measureRelative } from './measure'
import { computePosition, type Placement, type Rect, type Size } from './position'

export type FloatingContentProps = {
  ref?: Ref<HostHandle>
  testID?: string
  /** The component name for the "needs an OverlayHost" error. */
  component: string
  open: boolean
  onClose: () => void
  /** The element it is anchored to. */
  triggerRef: RefObject<unknown>
  placement: Placement
  /** Gap between the trigger and the content, px. */
  offset: number
  /** As wide as the trigger (Select, Combobox). */
  matchTriggerWidth?: boolean
  /** The content scrolls past this height (and never grows past the room it has). */
  maxHeight?: number
  /** The content's full height, when it is known: a list that scrolls itself. The content is then not wrapped in a scroller. */
  listHeight?: number
  /** iOS and Android only. */
  avoidKeyboard?: boolean
  /** Accessibility: the content's role and name, and the id the trigger points to. */
  role: string
  accessibilityLabel?: string
  nativeID?: string
  /** Where focus goes when it opens. */
  initialFocus: 'content' | 'first' | 'none'
  /** Close when focus leaves it and its trigger (menus). */
  closeOnFocusOut?: boolean
  /** Tooltips: not pressable, not focusable. */
  interactive?: boolean
  /** Tooltips: the pointer moved onto or off the content (it stays open while hovered). */
  onHoverChange?: (hovered: boolean) => void
  /** The surface's look; the default is the raised popover surface. */
  surfaceStyle?: StyleInput
  style?: StyleInput
  children: ReactNode
}

/** Space kept free along the host's edges. */
const MARGIN = 8

// Takes focus when it opens; no ring for that.
const CSS =
  `:where(.dz-floating){${BOX}outline-style:none;overflow:hidden;position:absolute}` +
  ':where(.dz-floating[data-surface]){background-color:var(--dz-color-surface-elevated);border:var(--dz-border-width-thin) solid var(--dz-color-border);' +
  'border-radius:var(--dz-radius-lg);box-shadow:var(--dz-shadow-lg)}' +
  `:where(.dz-floating-scroll){${BOX}flex-shrink:1;overflow-y:auto;overscroll-behavior:contain}:where(.dz-floating-inner){${BOX}}`

/**
 * The floating part of Popover, Menu, Tooltip and Select: measured next to its
 * trigger inside the nearest OverlayHost, flipped and shifted to fit, hidden
 * until it is placed (no jump), and animated in and out.
 */
export const FloatingContent = ({
  ref,
  testID,
  component,
  open,
  onClose,
  triggerRef,
  placement,
  offset,
  matchTriggerWidth = false,
  maxHeight,
  listHeight,
  role,
  accessibilityLabel,
  nativeID,
  initialFocus,
  closeOnFocusOut = false,
  interactive = true,
  onHoverChange,
  surfaceStyle,
  style,
  children,
}: FloatingContentProps): JSX.Element | null => {
  const host = useOverlayHost(component)
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : theme.motion.duration.fast
  const { mounted, visible } = usePresence(open, duration)
  const content = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  // Where the trigger is (relative to the host) and the content's own size.
  const [measured, setMeasured] = useState<{ anchor: Rect; host: Size; top: number } | null>(null)
  const [width, setWidth] = useState<number | null>(null)
  const [height, setHeight] = useState<number | null>(null)

  const layer = host.layer
  const measure = useCallback(() => {
    void measureRelative(triggerRef.current, layer).then((result) => {
      if (result) setMeasured(result)
    })
    void inWindow(content.current).then((size) => {
      if (!size) return
      setWidth((current) => current ?? size.width)
      setHeight((current) => current ?? size.height)
    })
  }, [triggerRef, layer])

  useEffect(() => {
    if (open) measure()
  }, [open, measure])

  const contentWidth = matchTriggerWidth && measured ? measured.anchor.width : width
  const naturalHeight = listHeight ?? height
  const position =
    measured && contentWidth !== null && naturalHeight !== null
      ? computePosition({
          anchor: measured.anchor,
          content: { width: contentWidth, height: maxHeight ? Math.min(naturalHeight, maxHeight) : naturalHeight },
          host: measured.host,
          placement,
          offset,
          margin: MARGIN,
          rtl: isRightToLeft(layer),
        })
      : null

  // The natural width (unless narrowed to fit) and the content's full height,
  // before any max height: what it would need.
  const narrowed = Boolean(position?.maxWidth)
  useEffect(() => {
    const box = content.current
    const body = inner.current
    if (!mounted || !box || typeof ResizeObserver === 'undefined') return
    const border = theme.borderWidth.thin
    const observer = new ResizeObserver(() => {
      if (!narrowed) setWidth(box.offsetWidth)
      if (body) setHeight(body.offsetHeight + 2 * border)
    })
    observer.observe(box)
    if (body) observer.observe(body)
    return () => observer.disconnect()
  }, [mounted, narrowed, theme.borderWidth.thin])

  // The trigger scrolled out of the host: there is nothing to point at any more.
  const anchorGone =
    measured !== null &&
    (measured.anchor.y + measured.anchor.height < 0 ||
      measured.anchor.y > measured.host.height ||
      measured.anchor.x + measured.anchor.width < 0 ||
      measured.anchor.x > measured.host.width)
  useEffect(() => {
    if (open && anchorGone) onClose()
  }, [open, anchorGone, onClose])

  useFloatingBehavior({
    open,
    ready: visible && position !== null,
    onClose,
    content,
    trigger: triggerRef,
    initialFocus,
    closeOnFocusOut,
    interactive,
    onReposition: measure,
  })

  if (!mounted) return null

  return (
    <Portal>
      <Css id='dz-floating' css={CSS} />
      <Motion
        ref={mergeRefs(content, ref as Ref<HTMLDivElement>)}
        testID={testID}
        className='dz-floating'
        data-surface={interactive || undefined}
        visible={visible && position !== null}
        from={{ opacity: 0, scale: 0.97 }}
        duration={duration}
        easing={theme.motion.easing.standard}
        // A tooltip can be hovered, never pressed.
        pointerEvents={interactive || onHoverChange ? 'auto' : 'none'}
        {...(onHoverChange ? { onPointerEnter: () => onHoverChange(true), onPointerLeave: () => onHoverChange(false) } : null)}
        id={nativeID}
        role={role}
        aria-label={accessibilityLabel}
        tabIndex={interactive ? -1 : undefined}
        style={[
          toCss(surfaceStyle),
          mergeCss({
            left: position?.x ?? 0,
            top: position?.y ?? 0,
            ...(matchTriggerWidth && measured ? { width: measured.anchor.width } : null),
            ...(position?.maxWidth ? { maxWidth: position.maxWidth } : null),
            maxHeight: position?.maxHeight ?? maxHeight,
          }),
          toCss(style),
        ]}
      >
        {listHeight !== undefined ? (
          children
        ) : (
          <div className='dz-floating-scroll'>
            <div ref={inner} className='dz-floating-inner'>{children}</div>
          </div>
        )}
      </Motion>
    </Portal>
  )
}
