import { useRef, type JSX, type Ref } from 'react'
import { StyleSheet, Text, View, type ViewStyle } from 'react-native'
import { splitCommonProps, useCommonStyles } from '../../hooks/common.hooks'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, focusRing } from '../../styles/interaction'
import { formFieldProps } from '../FormField/form-field.context'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { SCALE, SIZES, TOUCH, useSlider, type LooseProps } from './slider.logic'
import type { SliderProps } from './slider.type'

const SliderBase = (props: SliderProps): JSX.Element => {
  const {
    ref,
    testID,
    range = false,
    orientation = 'horizontal',
    size = 'md',
    label,
    showValueLabel = false,
    formatValue,
    thumbLabels = ['Minimum', 'Maximum'],
    style,
    ...rest
  } = props as LooseProps
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(splitCommonProps(rest)[0])
  useFocusVisibleTracking()
  const area = useRef<View>(null)
  const slider = useSlider(props, area)
  const { values, fractions, min, top, disabled, focused, setFocused, thumbs, drag, onKeyDown, increment, decrement, name, formField } = slider

  const vertical = orientation === 'vertical'
  const { track, thumb } = SIZES[size]
  const radius = thumb / 2
  const format = formatValue ?? String

  // The track is a row of segments (column on a vertical slider, from the
  // bottom) with the thumbs between them, sized by flex-grow: the layout puts
  // the thumbs in place, mirrored right to left with the page or app.
  const grow = (fraction: number): ViewStyle => ({ flexGrow: Math.round(fraction * SCALE), flexBasis: 0 })
  const segment = (fraction: number, filled: boolean) => [
    grow(fraction),
    filled && { backgroundColor: colors.primary, borderRadius: track / 2 },
  ]

  const renderThumb = (index: number) => {
    const v = values[index]
    const thumbName = range ? [name, thumbLabels[index]].filter(Boolean).join(', ') : name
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
            if (event.nativeEvent.actionName === 'increment') increment(index)
            if (event.nativeEvent.actionName === 'decrement') decrement(index)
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
