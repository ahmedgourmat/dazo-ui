'use client'

import type { JSX } from 'react'
import { Css, TEXT, toCss } from '../../styles/css.web'
import { FloatingContent } from '../Popover/floating-content'
import { asTrigger } from '../Popover/trigger'
import { LEAVE_GRACE, useTooltip } from './tooltip.logic'
import type { TooltipProps } from './tooltip.type'

const CSS = `:where(.dz-tooltip-text){${TEXT}color:var(--dz-color-background);font-family:var(--dz-font-family-regular);font-size:var(--dz-font-size-xs);line-height:var(--dz-leading-xs)}`

const SURFACE = {
  backgroundColor: 'var(--dz-color-surface-inverse)',
  borderRadius: 'var(--dz-radius-sm)',
  padding: 'var(--dz-space-1) var(--dz-space-2)',
} as const

/**
 * A short label for a control, mostly icon buttons, drawn in the nearest
 * OverlayHost (it throws without one). It shows after the pointer rests on
 * the trigger, or at once on keyboard focus; it stays while you hover it and
 * hides on Escape, as WCAG 1.4.13 asks. It is never interactive: put actions
 * in a Popover.
 */
export const Tooltip = ({
  ref,
  testID,
  children,
  content,
  placement = 'top',
  delay,
  open: openProp,
  defaultOpen,
  onOpenChange,
  disabled = false,
  style,
}: TooltipProps): JSX.Element => {
  const { open, schedule, hide, triggerRef, tooltipId } = useTooltip({ open: openProp, defaultOpen, onOpenChange, delay, disabled })

  return (
    <>
      {/* The tooltip's text describes the trigger; its name stays its own label. */}
      {asTrigger(children, triggerRef, {}, { 'aria-describedby': open ? tooltipId : undefined })}
      <FloatingContent
        ref={ref}
        testID={testID}
        component='Tooltip'
        open={open}
        onClose={hide}
        triggerRef={triggerRef}
        placement={placement}
        offset={6}
        role='tooltip'
        nativeID={tooltipId}
        initialFocus='none'
        interactive={false}
        // Hovering the tooltip itself keeps it.
        onHoverChange={(hovered) => schedule(hovered, hovered ? 0 : LEAVE_GRACE)}
        surfaceStyle={SURFACE}
        style={[{ maxWidth: 240 }, toCss(style)]}
      >
        <Css id='dz-tooltip' css={CSS} />
        <span className='dz-tooltip-text'>{content}</span>
      </FloatingContent>
    </>
  )
}
