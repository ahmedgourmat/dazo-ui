'use client'

import { useContext, type JSX, type Ref } from 'react'
import { useReducedMotion } from '../../hooks/motion'
import { splitCommonProps, useStyleProps } from '../../hooks/style-props.web'
import { Collapse } from '../../primitives/collapse'
import { useTheme } from '../../providers'
import { BOX, BUTTON, BaseCss, Css, cx, FOCUS_RING, mergeCss, TEXT, toCss } from '../../styles/css.web'
import { AccordionContext, useAccordionState } from './accordion.logic'
import type { AccordionItemProps, AccordionProps } from './accordion.type'

const CSS =
  `:where(.dz-accordion){${BOX}}` +
  `:where(.dz-accordion-item){${BOX}border-bottom:var(--dz-border-width-thin) solid var(--dz-color-border)}` +
  `:where(.dz-accordion-heading){${BOX}}` +
  `:where(.dz-accordion-header){${BUTTON}align-items:center;flex-direction:row;gap:var(--dz-space-3);min-height:var(--dz-control-height-lg);` +
  'padding:var(--dz-space-3) 0;text-align:start;width:100%}' +
  ':where(.dz-accordion-header:disabled){cursor:default;opacity:.5}' +
  '@media (hover:hover){:where(.dz-accordion-header:enabled:not([data-locked]):hover){opacity:.8}}' +
  `:where(.dz-accordion-header:focus-visible){${FOCUS_RING}}` +
  `:where(.dz-accordion-icon){${BOX}}` +
  `:where(.dz-accordion-titles){${BOX}flex:1 1 0%}` +
  `:where(.dz-accordion-title){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-medium);font-size:var(--dz-font-size-base);` +
  'font-weight:var(--dz-font-weight-medium);line-height:var(--dz-leading-base)}' +
  `:where(.dz-accordion-description){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm)}` +
  `:where(.dz-accordion-chevron){${BOX}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}` +
  ':where(.dz-accordion-header[aria-expanded="true"] .dz-accordion-chevron){transform:rotate(180deg)}' +
  `:where(.dz-accordion-body){${BOX}padding-bottom:var(--dz-space-4)}`

const AccordionRoot = (props: AccordionProps): JSX.Element => {
  const { ref, testID, children, style, className } = props
  const styleProps = useStyleProps(splitCommonProps(props)[0])
  const context = useAccordionState(props)

  return (
    <AccordionContext.Provider value={context}>
      <div ref={ref as Ref<HTMLDivElement>} data-testid={testID} className={cx('dz-accordion', className)} style={mergeCss(styleProps, toCss(style))}>
        <BaseCss />
        <Css id='dz-accordion' css={CSS} />
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

/** One section: a header that opens and closes its content. */
export const AccordionItem = ({ testID, value, title, description, icon, disabled = false, children, style }: AccordionItemProps): JSX.Element => {
  const theme = useTheme()
  const accordion = useContext(AccordionContext)
  if (!accordion) throw new Error('dazo-ui: <Accordion.Item> must be inside an <Accordion>.')
  const reduceMotion = useReducedMotion()

  const open = accordion.isOpen(value)
  const headerId = accordion.idOf(value, 'header')
  const regionId = accordion.idOf(value, 'region')
  const duration = reduceMotion ? 0 : theme.motion.duration.slow

  return (
    <div data-testid={testID} className='dz-accordion-item' style={toCss(style)}>
      <div className='dz-accordion-heading' role='heading' aria-level={accordion.headingLevel}>
        <button
          type='button'
          className='dz-accordion-header'
          id={headerId}
          aria-expanded={open}
          aria-disabled={disabled}
          aria-controls={regionId}
          disabled={disabled}
          data-locked={accordion.isLocked(value) || undefined}
          onClick={() => accordion.toggle(value)}
        >
          {icon ? <span aria-hidden className='dz-accordion-icon'>{icon}</span> : null}
          <span className='dz-accordion-titles'>
            <span className='dz-accordion-title'>{title}</span>
            {description ? <span className='dz-accordion-description'>{description}</span> : null}
          </span>
          {/* Decoration: aria-expanded already says whether it is open. */}
          <span
            aria-hidden
            className='dz-accordion-chevron'
            style={duration > 0 ? { transition: `transform ${duration}ms cubic-bezier(${theme.motion.easing.standard.join(', ')})` } : undefined}
          >
            {'▾'}
          </span>
        </button>
      </div>
      <Collapse
        open={open}
        duration={duration}
        easing={theme.motion.easing.standard}
        nativeID={regionId}
        accessibility={{ role: 'region', 'aria-labelledby': headerId }}
      >
        <div className='dz-accordion-body'>{children}</div>
      </Collapse>
    </div>
  )
}

/**
 * Sections that open and close under their headers. `type="single"` (default)
 * keeps one open at a time; `type="multiple"` lets any number open. The height
 * animates with CSS unless the user asks for reduced motion; closed content is
 * hidden from screen readers and Tab.
 *
 * ```tsx
 * <Accordion defaultValue='shipping' collapsible>
 *   <Accordion.Item value='shipping' title='Shipping'>…</Accordion.Item>
 *   <Accordion.Item value='returns' title='Returns'>…</Accordion.Item>
 * </Accordion>
 * ```
 */
export const Accordion: ((props: AccordionProps) => JSX.Element) & {
  Item: (props: AccordionItemProps) => JSX.Element
} = Object.assign(AccordionRoot, { Item: AccordionItem })
