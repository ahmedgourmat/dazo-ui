import { useEffect, useRef, useState, type JSX, type Ref } from 'react'
import { I18nManager, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useReducedMotion } from '../../hooks/motion'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, cssTransition, focusRing } from '../../styles/interaction'
import type { ControlSize } from '../../styles/tokens'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SliderProps, SliderRangeProps } from './slider.type'
import { fractionToValue, nearestThumb, pageStep, snapToStep, valueToFraction } from './slider.utils'
import { useSliderDrag } from './use-slider-drag'

const SIZES: Record<ControlSize, { track: number; thumb: number }> = {
  sm: { track: 4, thumb: 16 },
  md: { track: 6, thumb: 20 },
  lg: { track: 8, thumb: 24 },
  xl: { track: 10, thumb: 28 },
}

/** The touch area around the track: 44 points, the iOS minimum. */
const TOUCH = 44
/** Track segments grow by thousandths, so their grow values add up to a whole number. */
const SCALE = 1000

type Values = number | [number, number]
// The props without the single / range split, for inside the component.
type LooseProps = Omit<SliderRangeProps, 'range' | 'value' | 'defaultValue' | 'onChange' | 'onSlidingComplete'> & {
  range?: boolean
  value?: Values
  defaultValue?: Values
  onChange?: (value: Values) => void
  onSlidingComplete?: (value: Values) => void
}

type KeyEvent = { key: string; preventDefault: () => void; currentTarget?: unknown }
type DomNode = { ownerDocument?: { defaultView?: { getComputedStyle: (node: unknown) => { direction: string } } | null } }

/** Whether the slider runs right to left: the page's direction on the web. */
const isRTL = (node: unknown): boolean => {
  if (Platform.OS !== 'web') return I18nManager.isRTL
  const element = node as DomNode | null
  return element?.ownerDocument?.defaultView?.getComputedStyle(element).direction === 'rtl'
}

const SliderBase = (props: SliderProps): JSX.Element => {
  const {
    ref,
    testID,
    range = false,
    value,
    defaultValue,
    onChange,
    onSlidingComplete,
    min = 0,
    max = 100,
    step = 1,
    disabled: disabledProp = false,
    orientation = 'horizontal',
    size = 'md',
    label,
    showValueLabel = false,
    formatValue,
    accessibilityLabel,
    thumbLabels = ['Minimum', 'Maximum'],
    style,
    ...commonProps
  } = props as LooseProps
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  useFocusVisibleTracking()

  const top = Math.max(min, max)
  const every = step > 0 ? step : 1
  const snap = (next: number) => snapToStep(next, min, top, every)
  const [raw, setRaw] = useControllableState<Values>(value, defaultValue ?? (range ? [min, top] : min), onChange)
  const given = Array.isArray(raw) ? raw : [raw, raw]
  const values = range
    ? [snap(Math.min(given[0], given[1])), snap(Math.max(given[0], given[1]))]
    : [snap(given[0])]

  // The values as last set, for events that arrive before the next render.
  const current = useRef(values)
  useEffect(() => {
    current.current = values
  })
  const dragged = useRef(0)
  const thumbs = useRef<unknown[]>([])
  const area = useRef<View>(null)
  const [dragging, setDragging] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)

  const vertical = orientation === 'vertical'
  const { track, thumb } = SIZES[size]
  const radius = thumb / 2
  const format = formatValue ?? String
  const name = label ?? formField?.label ?? accessibilityLabel

  const toOutside = (next: number[]): Values => (range ? [next[0], next[1]] : next[0])

  /** Moves one thumb, within the track and without passing the other one. */
  const change = (index: number, target: number) => {
    const now = current.current
    const low = range && index === 1 ? now[0] : min
    const high = range && index === 0 ? now[1] : top
    const next = Math.min(Math.max(snap(target), low), high)
    if (next === now[index]) return
    const all = [...now]
    all[index] = next
    current.current = all
    setRaw(toOutside(all))
  }
  const commit = () => onSlidingComplete?.(toOutside(current.current))

  const focusThumb = (index: number) => {
    if (Platform.OS === 'web') (thumbs.current[index] as { focus?: () => void } | undefined)?.focus?.()
  }

  const drag = useSliderDrag(area, { vertical, inset: radius, enabled: !disabled }, {
    onStart: (fraction) => {
      const target = fractionToValue(fraction, min, top)
      const index = nearestThumb(current.current, target)
      dragged.current = index
      setDragging(true)
      focusThumb(index)
      change(index, target)
    },
    onMove: (fraction) => {
      const target = fractionToValue(fraction, min, top)
      const now = current.current
      // Two thumbs together: the one on the side the pointer moves to.
      if (range && now[0] === now[1]) dragged.current = target < now[0] ? 0 : 1
      change(dragged.current, target)
    },
    onEnd: () => {
      setDragging(false)
      commit()
    },
  })

  const adjust = (index: number, target: number) => {
    const before = current.current[index]
    change(index, target)
    if (current.current[index] !== before) commit()
  }

  const onKeyDown = (index: number) => (event: KeyEvent) => {
    const now = current.current[index]
    const page = pageStep(min, top, every)
    const forward = vertical || !isRTL(event.currentTarget) ? 1 : -1
    const targets: Record<string, number> = {
      ArrowUp: now + every,
      ArrowDown: now - every,
      ArrowRight: now + forward * every,
      ArrowLeft: now - forward * every,
      PageUp: now + page,
      PageDown: now - page,
      Home: min,
      End: top,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault() // don't scroll the page
    adjust(index, target)
  }

  const fractions = values.map((v) => valueToFraction(v, min, top))
  // The track is a row of segments (column on a vertical slider, from the
  // bottom) with the thumbs between them, sized by flex-grow: the layout puts
  // the thumbs in place, mirrored right to left with the page or app.
  const grow = (fraction: number): ViewStyle => ({ flexGrow: Math.round(fraction * SCALE), flexBasis: 0 })
  const glide = !dragging && !reduceMotion && Platform.OS === 'web'
    ? cssTransition('flex-grow', theme.motion.duration.fast, theme.motion.easing.standard)
    : undefined
  const segment = (fraction: number, filled: boolean) => [
    grow(fraction),
    filled && { backgroundColor: colors.primary, borderRadius: track / 2 },
    glide,
  ]

  const renderThumb = (index: number) => {
    const v = values[index]
    const thumbName = range ? [name, thumbLabels[index]].filter(Boolean).join(', ') : name
    const increment = () => adjust(index, current.current[index] + every)
    const decrement = () => adjust(index, current.current[index] - every)
    return (
      <View key={`thumb-${index}`} style={vertical ? styles.thumbSlotVertical : styles.thumbSlot}>
        <View
          ref={(node: unknown) => {
            thumbs.current[index] = node
          }}
          testID={testID ? `${testID}-thumb${range ? `-${index}` : ''}` : undefined}
          role='slider'
          aria-label={thumbName}
          aria-valuemin={range && index === 1 ? values[0] : min}
          aria-valuemax={range && index === 0 ? values[1] : top}
          aria-valuenow={v}
          aria-valuetext={formatValue ? formatValue(v) : undefined}
          aria-orientation={orientation}
          aria-disabled={disabled}
          {...formFieldProps(formField, 'own')}
          accessible
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
            if (disabled) return
            if (event.nativeEvent.actionName === 'increment') increment()
            if (event.nativeEvent.actionName === 'decrement') decrement()
          }}
          // Web: each thumb is in the Tab order; the arrow keys move it.
          tabIndex={disabled ? -1 : 0}
          {...(disabled ? {} : ({ onKeyDown: onKeyDown(index) } as object))}
          onFocus={() => setFocused(index)}
          onBlur={() => setFocused(null)}
          style={[
            styles.thumb,
            {
              width: thumb,
              height: thumb,
              borderRadius: radius,
              borderWidth: 2,
              borderColor: colors.primary,
              backgroundColor: colors.surfaceElevated,
            },
            vertical ? { top: -radius, left: (track - thumb) / 2 } : { left: -radius, top: (track - thumb) / 2 },
            theme.shadow.sm,
            isFocusVisible(focused === index) && focusRing(theme),
          ]}
        />
      </View>
    )
  }

  const shown = values.map((v) => format(v)).join(' – ')

  return (
    <View
      ref={ref as Ref<View>}
      testID={testID}
      style={[
        vertical ? styles.rootVertical : styles.root,
        { gap: space[2] },
        disabled && { opacity: DISABLED_OPACITY },
        commonStyles,
        style,
      ]}
    >
      {label || showValueLabel ? (
        <View style={styles.header}>
          {label ? (
            <Text
              style={{
                color: colors.foreground,
                fontSize: theme.fontSize.sm,
                lineHeight: theme.leading.sm,
                fontFamily: theme.fontFamily.medium,
                fontWeight: theme.fontWeight.medium,
              }}
            >
              {label}
            </Text>
          ) : null}
          {showValueLabel ? (
            // Screen readers hear the value on the thumb.
            <Text
              aria-hidden
              style={{
                color: colors.foregroundMuted,
                fontSize: theme.fontSize.sm,
                lineHeight: theme.leading.sm,
                fontFamily: theme.fontFamily.regular,
                fontVariant: ['tabular-nums'],
              }}
            >
              {shown}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        ref={area}
        testID={testID ? `${testID}-track` : undefined}
        {...drag}
        style={[
          vertical
            ? { width: Math.max(TOUCH, thumb), paddingVertical: radius, flex: 1, alignItems: 'center' }
            : { height: Math.max(TOUCH, thumb), paddingHorizontal: radius, justifyContent: 'center' },
          Platform.OS === 'web' &&
            ({
              // Swipes across the track still scroll the page; along it, they drag.
              touchAction: vertical ? 'pan-x' : 'pan-y',
              cursor: disabled ? 'default' : 'pointer',
              userSelect: 'none',
            } as ViewStyle),
        ]}
      >
        <View
          style={[
            vertical ? styles.railVertical : styles.rail,
            vertical ? { width: track } : { height: track },
            { borderRadius: track / 2, backgroundColor: colors.secondary },
          ]}
        >
          {range ? (
            <>
              <View style={segment(fractions[0], false)} />
              {renderThumb(0)}
              <View style={segment(fractions[1] - fractions[0], true)} />
              {renderThumb(1)}
              <View style={segment(1 - fractions[1], false)} />
            </>
          ) : (
            <>
              <View style={segment(fractions[0], true)} />
              {renderThumb(0)}
              <View style={segment(1 - fractions[0], false)} />
            </>
          )}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
  },
  rootVertical: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    minHeight: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  rail: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  railVertical: {
    flexDirection: 'column-reverse',
    flex: 1,
  },
  thumbSlot: {
    width: 0,
    alignSelf: 'stretch',
  },
  thumbSlotVertical: {
    height: 0,
    alignSelf: 'stretch',
  },
  thumb: {
    position: 'absolute',
  },
})

// Inside <Skeleton loading>: the header and the track, where they will be.
const SliderSkeleton = (props: SliderProps): JSX.Element => {
  const theme = useTheme()
  const { size = 'md', orientation = 'horizontal', label, showValueLabel, style } = props
  const commonStyles = useCommonStyles(splitCommonProps(props)[0])
  const { track, thumb } = SIZES[size]
  const vertical = orientation === 'vertical'
  return (
    <View
      aria-hidden
      style={[vertical ? styles.rootVertical : styles.root, { gap: theme.space[2] }, commonStyles, style]}
    >
      {label || showValueLabel ? (
        <SkeletonBox style={{ height: theme.leading.sm, width: 96, borderRadius: theme.radius.sm }} />
      ) : null}
      <View
        style={
          vertical
            ? { width: Math.max(TOUCH, thumb), flex: 1, alignItems: 'center' }
            : { height: Math.max(TOUCH, thumb), justifyContent: 'center' }
        }
      >
        <SkeletonBox
          style={[vertical ? { width: track, flex: 1 } : { height: track }, { borderRadius: track / 2 }]}
        />
      </View>
    </View>
  )
}

/**
 * Picks a number, or a range with two thumbs, by dragging along a track. A
 * press on the track moves the nearest thumb there. On the web, the arrow,
 * Page Up / Page Down, Home and End keys move the focused thumb; on iOS and
 * Android, screen reader users swipe up and down to change it.
 */
export const Slider: (props: SliderProps) => JSX.Element = withSkeleton(SliderBase, SliderSkeleton)
