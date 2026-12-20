'use client'

import { useCallback, useId, useMemo, useRef, type JSX } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { activateKeys } from '../../hooks/press.web'
import { useRovingFocus } from '../../hooks/roving-focus'
import { BOX, Css, FOCUS_RING, TEXT, toCss } from '../../styles/css.web'
import { FloatingContent } from '../Popover/floating-content'
import { asTrigger } from '../Popover/trigger'
import { MenuContext, useMenu } from './menu.context'
import type { MenuItemProps, MenuProps } from './menu.type'

const CSS =
  `:where(.dz-menu-list){${BOX}padding:var(--dz-space-1)}` +
  // Compact under a mouse.
  `:where(.dz-menu-item){${BOX}align-items:center;border-radius:var(--dz-radius-sm);cursor:pointer;flex-direction:row;gap:var(--dz-space-2);` +
  'min-height:var(--dz-control-height-sm);outline-style:none;padding:0 var(--dz-space-3)}' +
  ':where(.dz-menu-item:not([aria-disabled="true"]):hover,.dz-menu-item:not([aria-disabled="true"]):active){background-color:var(--dz-color-secondary)}' +
  ':where(.dz-menu-item[aria-disabled="true"]){cursor:default;opacity:.5}' +
  // Inside the row: the menu clips anything outside it.
  `:where(.dz-menu-item:focus-visible){${FOCUS_RING}outline-offset:-2px}` +
  `:where(.dz-menu-icon){${BOX}}` +
  `:where(.dz-menu-label){${TEXT}color:var(--dz-color-foreground);flex:1 1 0%;font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);font-weight:var(--dz-font-weight-regular);line-height:var(--dz-leading-sm)}' +
  ':where(.dz-menu-item[data-tone="danger"] .dz-menu-label){color:var(--dz-color-danger)}' +
  `:where(.dz-menu-shortcut){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-xs);line-height:var(--dz-leading-xs)}` +
  `:where(.dz-menu-separator){${BOX}background-color:var(--dz-color-border);height:var(--dz-border-width-thin);` +
  'margin:var(--dz-space-1) calc(-1 * var(--dz-space-1))}'

const MenuRoot = ({
  ref,
  testID,
  trigger,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  offset = 4,
  accessibilityLabel,
  style,
}: MenuProps): JSX.Element => {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange)
  const triggerRef = useRef<unknown>(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [setOpen])
  const context = useMemo(() => ({ close }), [close])
  const roving = useRovingFocus()

  return (
    <>
      {asTrigger(trigger, triggerRef, { onPress: () => setOpen(!open) }, {
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        'aria-controls': open ? menuId : undefined,
      })}
      <FloatingContent
        ref={ref}
        testID={testID}
        component='Menu'
        open={open}
        onClose={close}
        triggerRef={triggerRef}
        placement={placement}
        offset={offset}
        role='menu'
        accessibilityLabel={accessibilityLabel}
        nativeID={menuId}
        initialFocus='first'
        // Tab leaves a menu and closes it, as in desktop apps.
        closeOnFocusOut
        style={[{ minWidth: 180 }, toCss(style)]}
      >
        <Css id='dz-menu' css={CSS} />
        <MenuContext.Provider value={context}>
          <div className='dz-menu-list' {...roving}>
            {children}
          </div>
        </MenuContext.Provider>
      </FloatingContent>
    </>
  )
}

/** One action in a Menu. */
export const MenuItem = ({
  testID,
  label,
  onSelect,
  icon,
  shortcut,
  tone = 'default',
  disabled = false,
  closeOnSelect = true,
}: MenuItemProps): JSX.Element => {
  const { close } = useMenu('Menu.Item')
  const choose = () => {
    if (disabled) return
    onSelect?.()
    if (closeOnSelect) close()
  }

  return (
    <div
      data-testid={testID}
      className='dz-menu-item'
      data-tone={tone}
      role='menuitem'
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={choose}
      {...activateKeys(choose, disabled)}
    >
      {icon ? <div aria-hidden className='dz-menu-icon'>{icon}</div> : null}
      <span className='dz-menu-label'>{label}</span>
      {shortcut ? <span aria-hidden className='dz-menu-shortcut'>{shortcut}</span> : null}
    </div>
  )
}

/** A line between groups of items. */
export const MenuSeparator = (): JSX.Element => {
  useMenu('Menu.Separator')
  return <div role='separator' aria-orientation='horizontal' className='dz-menu-separator' />
}

/**
 * A list of actions that opens from a trigger, drawn in the nearest
 * OverlayHost (it throws without one). Arrow keys, Home, End and typing move
 * between items; Escape, Tab or a press outside closes it.
 *
 * ```tsx
 * <Menu trigger={<Button label='More' />}>
 *   <Menu.Item label='Rename' onSelect={rename} />
 *   <Menu.Separator />
 *   <Menu.Item label='Delete' tone='danger' onSelect={remove} />
 * </Menu>
 * ```
 */
export const Menu: ((props: MenuProps) => JSX.Element) & {
  Item: (props: MenuItemProps) => JSX.Element
  Separator: () => JSX.Element
} = Object.assign(MenuRoot, { Item: MenuItem, Separator: MenuSeparator })
