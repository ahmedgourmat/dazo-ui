import { useCallback, useEffect, useMemo, useState, type JSX } from 'react'
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { toneColors } from '../../styles/color'
import { focusRing, type InteractionState } from '../../styles/interaction'
import { ToneIcon } from '../Alert/tone-icon'
import { Button } from '../Button'
import { Motion } from '../Overlay/motion'
import { usePresence } from '../Overlay/presence'
import { Swipeable } from './swipe'
import { ToastContext } from './toast.context'
import type { ToasterProps, ToastItem, ToastOptions } from './toast.type'

let nextId = 0

type ToastViewProps = {
  item: ToastItem
  placement: 'top' | 'bottom'
  duration: number
  onDismiss: (id: string) => void
}

const ToastView = ({ item, placement, duration, onDismiss }: ToastViewProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const reduceMotion = useReducedMotion()
  const { visible } = usePresence(!item.leaving, reduceMotion ? 0 : theme.motion.duration.normal)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  useFocusVisibleTracking()
  const dismiss = useCallback(() => onDismiss(item.id), [onDismiss, item.id])

  // Closes itself, except while the pointer is over it or a button in it has focus.
  const paused = hovered || focused
  const lifetime = item.duration ?? duration
  useEffect(() => {
    if (paused || item.leaving || !Number.isFinite(lifetime)) return
    const timer = setTimeout(dismiss, lifetime)
    return () => clearTimeout(timer)
  }, [paused, item.leaving, lifetime, dismiss])

  // iOS and Android: say it out loud (the web uses the live region and role="alert").
  useEffect(() => {
    if (Platform.OS !== 'web') {
      AccessibilityInfo.announceForAccessibility(item.description ? `${item.title}. ${item.description}` : item.title)
    }
  }, [item.title, item.description])

  const focusEvents = { onFocus: () => setFocused(true), onBlur: () => setFocused(false) }

  return (
    <Motion
      visible={visible}
      from={{ opacity: 0, translateY: placement === 'bottom' ? 16 : -16 }}
      duration={reduceMotion ? 0 : theme.motion.duration.normal}
      easing={theme.motion.easing.standard}
      // Every toast as wide as the stack, whatever its text.
      style={styles.slot}
    >
      <Swipeable onSwiped={dismiss}>
        <Pressable
          // Only for hover (web); the toast itself isn't a button.
          accessible={false}
          tabIndex={-1}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          {...({ role: item.tone === 'danger' ? 'alert' : 'status' } as object)}
          style={[
            styles.toast,
            {
              gap: space[3],
              paddingVertical: space[3],
              paddingLeft: space[4],
              paddingRight: space[3],
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderWidth: theme.borderWidth.thin,
              borderRadius: theme.radius.md,
            },
            theme.shadow.lg,
          ]}
        >
          <View aria-hidden style={[styles.accent, { backgroundColor: toneColors(item.tone ?? 'neutral', theme).color }]} />
          <ToneIcon tone={item.tone ?? 'neutral'} />
          <View style={[styles.content, { gap: space[1] }]}>
            <Text
              style={{
                color: colors.foreground,
                fontSize: theme.fontSize.sm,
                lineHeight: theme.leading.sm,
                fontFamily: theme.fontFamily.semibold,
                fontWeight: theme.fontWeight.semibold,
              }}
            >
              {item.title}
            </Text>
            {item.description ? (
              <Text
                style={{
                  color: colors.foregroundMuted,
                  fontSize: theme.fontSize.sm,
                  lineHeight: theme.leading.sm,
                  fontFamily: theme.fontFamily.regular,
                }}
              >
                {item.description}
              </Text>
            ) : null}
          </View>
          {item.action ? (
            <View {...focusEvents}>
              <Button
                label={item.action.label}
                size='sm'
                variant='outline'
                onPress={() => {
                  item.action?.onPress()
                  dismiss()
                }}
              />
            </View>
          ) : null}
          <Pressable
            onPress={dismiss}
            role='button'
            aria-label='Dismiss notification'
            hitSlop={12}
            {...focusEvents}
            style={({ hovered: over, focused: hasFocus }: InteractionState) => [
              styles.dismiss,
              { borderRadius: theme.radius.sm },
              over && { backgroundColor: colors.secondary },
              isFocusVisible(hasFocus) && focusRing(theme),
            ]}
          >
            <Text aria-hidden style={{ color: colors.foregroundMuted, fontSize: theme.fontSize.sm }}>{'✕'}</Text>
          </Pressable>
        </Pressable>
      </Swipeable>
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
  const exit = reduceMotion ? 0 : theme.motion.duration.normal
  const [items, setItems] = useState<ToastItem[]>([])

  const dismiss = useCallback(
    (id?: string) => {
      setItems((current) => current.map((item) => (id === undefined || item.id === id ? { ...item, leaving: true } : item)))
      // Removed once their exit animation has played.
      setTimeout(() => {
        setItems((current) => current.filter((item) => !(item.leaving && (id === undefined || item.id === id))))
      }, exit)
    },
    [exit],
  )

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `toast-${nextId++}`
      setItems((current) => {
        const replaced = current.some((item) => item.id === id)
        const next = replaced
          ? current.map((item) => (item.id === id ? { ...options, id, leaving: false } : item))
          : [...current, { ...options, id, leaving: false }]
        // Over the limit: the oldest showing toasts leave first.
        const showing = next.filter((item) => !item.leaving)
        const extra = new Set(showing.slice(0, Math.max(0, showing.length - max)).map((item) => item.id))
        return next.filter((item) => !extra.has(item.id))
      })
      return id
    },
    [max],
  )

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss])
  // Newest closest to the edge it appears from.
  const ordered = placement === 'bottom' ? items : [...items].reverse()

  return (
    <ToastContext.Provider value={api}>
      <View testID={testID} style={[styles.toaster, style]}>
        {children}
        <View
          pointerEvents='box-none'
          // Always present, so screen readers announce toasts as they arrive.
          aria-live='polite'
          style={[
            StyleSheet.absoluteFill,
            styles.layer,
            {
              justifyContent: placement === 'bottom' ? 'flex-end' : 'flex-start',
              padding: theme.space[4],
              [placement === 'bottom' ? 'paddingBottom' : 'paddingTop']: offset ?? theme.space[4],
              gap: theme.space[2],
            },
          ]}
        >
          {ordered.map((item) => (
            <ToastView key={item.id} item={item} placement={placement} duration={duration} onDismiss={dismiss} />
          ))}
        </View>
      </View>
    </ToastContext.Provider>
  )
}

const styles = StyleSheet.create({
  toaster: {
    flex: 1,
  },
  layer: {
    alignItems: 'center',
  },
  slot: {
    width: '100%',
    maxWidth: 420,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  content: {
    flex: 1,
  },
  dismiss: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
