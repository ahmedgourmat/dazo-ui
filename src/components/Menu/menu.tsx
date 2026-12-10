import { useCallback, useId, useMemo, useRef, type JSX, type Ref } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useControllableState } from '../../hooks/controllable'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { spaceKeyActivates } from '../../hooks/keyboard'
import { useRovingFocus } from '../../hooks/roving-focus'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, focusRing, type InteractionState } from '../../styles/interaction'
import { FloatingContent } from '../Popover/floating-content'
import { asTrigger } from '../Popover/trigger'
import { MenuContext, useMenu } from './menu.context'
import type { MenuItemProps, MenuProps } from './menu.type'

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
  const { space } = useTheme()
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange)
  const triggerRef = useRef<unknown>(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [setOpen])
  const context = useMemo(() => ({ close }), [close])
  const roving = useRovingFocus()
  useFocusVisibleTracking()

  return (
    <>
      {asTrigger(trigger, triggerRef, { onPress: () => setOpen(!open) }, {
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        'aria-controls': open ? menuId : undefined,
      })}
      <FloatingContent
        ref={ref as Ref<View>}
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
        style={[styles.menu, style]}
      >
        <MenuContext.Provider value={context}>
          <View style={{ padding: space[1] }} {...roving}>
            {children}
          </View>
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
  const theme = useTheme()
  const { colors, space } = theme
  const { close } = useMenu('Menu.Item')
  const color = tone === 'danger' ? colors.danger : colors.foreground
  const choose = () => {
    if (disabled) return
    onSelect?.()
    if (closeOnSelect) close()
  }

  return (
    <Pressable
      testID={testID}
      role='menuitem'
      disabled={disabled}
      aria-disabled={disabled}
      onPress={choose}
      {...spaceKeyActivates(choose, disabled)}
      style={({ hovered, pressed, focused }: InteractionState) => [
        styles.item,
        {
          // Easier to tap on a phone, compact under a mouse.
          minHeight: Platform.OS === 'web' ? theme.controlHeight.sm : theme.controlHeight.lg,
          paddingHorizontal: space[3],
          gap: space[2],
          borderRadius: theme.radius.sm,
        },
        (hovered || pressed) && !disabled && { backgroundColor: colors.secondary },
        disabled && { opacity: DISABLED_OPACITY },
        // Inside the row: the menu clips anything outside it.
        isFocusVisible(focused) && [focusRing(theme), { outlineOffset: -2 }],
      ]}
    >
      {icon ? <View aria-hidden>{icon}</View> : null}
      <Text
        style={[
          styles.label,
          {
            color,
            fontFamily: theme.fontFamily.regular,
            fontWeight: theme.fontWeight.regular,
            fontSize: theme.fontSize.sm,
            lineHeight: theme.leading.sm,
          },
        ]}
      >
        {label}
      </Text>
      {shortcut ? (
        <Text aria-hidden style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.xs, lineHeight: theme.leading.xs }}>
          {shortcut}
        </Text>
      ) : null}
    </Pressable>
  )
}

/** A line between groups of items. */
export const MenuSeparator = (): JSX.Element => {
  const theme = useTheme()
  useMenu('Menu.Separator')
  return (
    <View
      // React Native's types don't list aria-orientation; react-native-web passes it on.
      {...({ role: 'separator', 'aria-orientation': 'horizontal' } as object)}
      style={{
        height: theme.borderWidth.thin,
        backgroundColor: theme.colors.border,
        marginVertical: theme.space[1],
        marginHorizontal: -theme.space[1],
      }}
    />
  )
}

const styles = StyleSheet.create({
  menu: {
    minWidth: 180,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    flex: 1,
  },
})

/**
 * A list of actions that opens from a trigger, drawn in the nearest
 * OverlayHost (it throws without one). On the web, arrow keys, Home, End and
 * typing move between items; Escape, Back, Tab or a press outside closes it.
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
