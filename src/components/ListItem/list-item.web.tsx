'use client'

import { Children, Fragment, isValidElement, type JSX, type MouseEvent, type Ref } from 'react'
import { usePress } from '../../hooks/press.web'
import { BaseCss, Css, cx, toCss } from '../../styles/css.web'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { LIST_ITEM_CSS } from './list-item.styles.web'
import type { ListGroupProps, ListItemProps } from './list-item.type'

const Sheets = (): JSX.Element => (
  <>
    <BaseCss />
    <Css id='dz-list-item' css={LIST_ITEM_CSS} />
  </>
)

// Spans, so the content is valid inside a <button> or an <a>.
const Content = ({ title, description, leading, trailing }: ListItemProps): JSX.Element => (
  <>
    {leading ? <span className='dz-list-item-leading'>{leading}</span> : null}
    <span className='dz-list-item-text'>
      <span className='dz-list-item-title'>{title}</span>
      {description ? <span className='dz-list-item-description'>{description}</span> : null}
    </span>
    {trailing === 'chevron' ? (
      // › is mirrored by the text engine in right-to-left layouts. Decoration only.
      <span aria-hidden className='dz-list-item-chevron'>{'›'}</span>
    ) : trailing ? (
      <span className='dz-list-item-trailing'>
        {typeof trailing === 'string' || typeof trailing === 'number' ? <span className='dz-list-item-value'>{trailing}</span> : trailing}
      </span>
    ) : null}
  </>
)

const ListItemBase = (props: ListItemProps): JSX.Element => {
  const { ref, testID, onPress, onLongPress, href, hrefAttrs, disabled = false, selected = false, accessibilityLabel, style } = props
  const press = usePress(
    (event: MouseEvent) => {
      // A disabled link doesn't go anywhere.
      if (disabled) event.preventDefault()
      else (onPress as ((event: MouseEvent) => void) | undefined)?.(event)
    },
    disabled ? undefined : onLongPress,
  )
  const shared = {
    'data-testid': testID,
    'data-description': props.description ? true : undefined,
    'data-selected': selected || undefined,
    style: toCss(style),
  }

  // Not pressable: a plain row, whose controls (a Switch in `trailing`) screen readers reach one by one.
  if (!onPress && !onLongPress && !href) {
    return (
      <div ref={ref as Ref<HTMLDivElement>} className='dz-list-item' {...shared}>
        <Sheets />
        <Content {...props} />
      </div>
    )
  }

  if (href) {
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        href={href}
        target={hrefAttrs?.target}
        rel={hrefAttrs?.rel}
        className='dz-list-item'
        data-pressable
        aria-disabled={disabled}
        aria-label={accessibilityLabel}
        aria-current={selected ? 'page' : undefined}
        {...shared}
        {...press}
      >
        <Sheets />
        <Content {...props} />
      </a>
    )
  }

  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type='button'
      className='dz-list-item'
      data-pressable
      disabled={disabled}
      aria-disabled={disabled}
      aria-label={accessibilityLabel}
      aria-current={selected ? 'true' : undefined}
      {...shared}
      {...press}
    >
      <Sheets />
      <Content {...props} />
    </button>
  )
}

// Inside <Skeleton loading>: the leading circle and the text lines.
const ListItemSkeleton = ({ leading, description, style }: ListItemProps): JSX.Element => (
  <div className='dz-list-item' data-description={description ? true : undefined} style={toCss(style)}>
    <Sheets />
    {leading ? <SkeletonBox style={{ width: 40, height: 40, borderRadius: 20, marginInlineEnd: 'var(--dz-space-3)' }} /> : null}
    <div className='dz-list-item-lines'>
      <SkeletonBox style={{ height: 14, width: '50%', borderRadius: 'var(--dz-radius-sm)' }} />
      {description ? <SkeletonBox style={{ height: 12, width: '75%', borderRadius: 'var(--dz-radius-sm)' }} /> : null}
    </div>
  </div>
)

/**
 * A row in a list or a settings screen: a title, an optional description, and
 * leading and trailing content. Pressable with `onPress`, a link with `href`.
 */
export const ListItem: (props: ListItemProps) => JSX.Element = withSkeleton(ListItemBase, ListItemSkeleton)

/** Groups ListItems in a rounded panel, with lines between them, a title and a footer. */
export const ListGroup = ({ testID, title, footer, children, style }: ListGroupProps): JSX.Element => {
  const items = Children.toArray(children).filter(isValidElement)

  return (
    <div data-testid={testID} className={cx('dz-list-group')} style={toCss(style)}>
      <Sheets />
      {title ? <span className='dz-list-group-note' data-title>{title}</span> : null}
      <div className='dz-list-group-panel' {...(title ? { role: 'group', 'aria-label': title } : null)}>
        {items.map((item, index) => (
          <Fragment key={item.key ?? index}>
            {index > 0 ? <div aria-hidden className='dz-list-group-line' /> : null}
            {item}
          </Fragment>
        ))}
      </div>
      {footer ? <span className='dz-list-group-note'>{footer}</span> : null}
    </div>
  )
}
