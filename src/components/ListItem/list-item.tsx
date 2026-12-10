import { Children, Fragment, isValidElement, type JSX, type ReactNode, type Ref } from 'react'
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useTheme } from '../../providers'
import type { Theme } from '../../styles/theme'
import { DISABLED_OPACITY, focusRing, type InteractionState } from '../../styles/interaction'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { ListGroupProps, ListItemProps } from './list-item.type'

/** "https:", "mailto:", "tel:"…: a URL another app opens, not an in-app route. */
const isFullUrl = (href: string) => /^[a-z][a-z\d+.-]*:/i.test(href)

const Content = ({ title, description, leading, trailing, theme }: ListItemProps & { theme: Theme }): JSX.Element => {
  const { colors, space } = theme
  return (
    <>
      {leading ? <View style={{ marginEnd: space[3] }}>{leading}</View> : null}
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          style={{ color: colors.foreground, fontFamily: theme.fontFamily.regular, fontSize: theme.fontSize.base, lineHeight: theme.leading.base }}
        >
          {title}
        </Text>
        {description ? (
          <Text numberOfLines={2} style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm, lineHeight: theme.leading.sm }}>
            {description}
          </Text>
        ) : null}
      </View>
      {trailing === 'chevron' ? (
        // › is mirrored by the text engine in right-to-left layouts. Decoration only.
        <Text aria-hidden style={{ marginStart: space[3], color: colors.foregroundSubtle, fontSize: theme.fontSize.xl }}>
          {'›'}
        </Text>
      ) : trailing ? (
        <View style={{ marginStart: space[3] }}>
          {typeof trailing === 'string' || typeof trailing === 'number' ? (
            <Text style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm }}>{trailing}</Text>
          ) : (
            trailing
          )}
        </View>
      ) : null}
    </>
  )
}

const ListItemBase = (props: ListItemProps): JSX.Element => {
  const { ref, testID, onPress, onLongPress, href, hrefAttrs, disabled = false, selected = false, accessibilityLabel, style } = props
  const theme = useTheme()
  const { colors, space } = theme
  useFocusVisibleTracking()
  const box = [
    styles.row,
    { minHeight: props.description ? 64 : 52, paddingHorizontal: space[4], paddingVertical: space[3] },
  ]

  // Not pressable: a plain row, whose controls (a Switch in `trailing`) screen readers reach one by one.
  if (!onPress && !onLongPress && !href) {
    return (
      <View ref={ref as Ref<View>} testID={testID} style={[box, selected && { backgroundColor: colors.secondary }, style]}>
        <Content {...props} theme={theme} />
      </View>
    )
  }

  const press = () => {
    onPress?.()
    // iOS and Android: open a full URL, unless onPress handles the link (Expo Router's <Link asChild>).
    if (!onPress && href && Platform.OS !== 'web' && isFullUrl(href)) void Linking.openURL(href)
  }

  return (
    <Pressable
      ref={ref as Ref<View>}
      testID={testID}
      role={href ? 'link' : 'button'}
      disabled={disabled}
      aria-disabled={disabled}
      aria-label={accessibilityLabel}
      onPress={press}
      onLongPress={onLongPress}
      {...(Platform.OS === 'web'
        ? // react-native-web renders a View with href as an <a>. React Native's types don't list these.
          ({ href, hrefAttrs, 'aria-current': selected ? (href ? 'page' : 'true') : undefined } as object)
        : // VoiceOver and TalkBack say "selected".
          { 'aria-selected': selected })}
      style={({ hovered, pressed, focused }: InteractionState) => [
        box,
        (selected || ((hovered || pressed) && !disabled)) && { backgroundColor: colors.secondary },
        disabled && { opacity: DISABLED_OPACITY },
        // Inside the row: a ListGroup clips anything outside it.
        isFocusVisible(focused) && [focusRing(theme), { outlineOffset: -2 }],
        style,
      ]}
    >
      <Content {...props} theme={theme} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
  },
})

// Inside <Skeleton loading>: the leading circle and the text lines.
const ListItemSkeleton = ({ leading, description, style }: ListItemProps): JSX.Element => {
  const theme = useTheme()
  const { space } = theme
  return (
    <View style={[styles.row, { minHeight: description ? 64 : 52, paddingHorizontal: space[4], paddingVertical: space[3] }, style]}>
      {leading ? <SkeletonBox style={{ width: 40, height: 40, borderRadius: 20, marginEnd: space[3] }} /> : null}
      <View style={[styles.text, { gap: space[1.5] }]}>
        <SkeletonBox style={{ height: 14, width: '50%', borderRadius: theme.radius.sm }} />
        {description ? <SkeletonBox style={{ height: 12, width: '75%', borderRadius: theme.radius.sm }} /> : null}
      </View>
    </View>
  )
}

/**
 * A row in a list or a settings screen: a title, an optional description, and
 * leading and trailing content. Pressable with `onPress`, a link with `href`.
 */
export const ListItem: (props: ListItemProps) => JSX.Element = withSkeleton(ListItemBase, ListItemSkeleton)

/** Groups ListItems in a rounded panel, with lines between them, a title and a footer. */
export const ListGroup = ({ testID, title, footer, children, style }: ListGroupProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const items = Children.toArray(children).filter(isValidElement)

  const note = (text: string, top: boolean): ReactNode => (
    <Text
      style={{
        color: colors.foregroundMuted,
        fontSize: theme.fontSize.sm,
        lineHeight: theme.leading.sm,
        fontFamily: top ? theme.fontFamily.medium : theme.fontFamily.regular,
        fontWeight: top ? theme.fontWeight.medium : theme.fontWeight.regular,
        paddingHorizontal: space[4],
        [top ? 'marginBottom' : 'marginTop']: space[2],
      }}
    >
      {text}
    </Text>
  )

  return (
    <View testID={testID} style={style}>
      {title ? note(title, true) : null}
      <View
        {...(title ? { role: 'group' as const, 'aria-label': title } : null)}
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: theme.borderWidth.thin,
          borderRadius: theme.radius.lg,
          overflow: 'hidden',
        }}
      >
        {items.map((item, index) => (
          <Fragment key={item.key ?? index}>
            {index > 0 ? (
              // Starts under the text, as in iOS and Android settings lists.
              <View aria-hidden style={{ height: theme.borderWidth.thin, backgroundColor: colors.border, marginStart: space[4] }} />
            ) : null}
            {item}
          </Fragment>
        ))}
      </View>
      {footer ? note(footer, false) : null}
    </View>
  )
}
