import { useState, type JSX, type Ref } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { isFocusVisible, useFocusVisibleTracking } from '../../hooks/focusVisible'
import { spaceKeyActivates } from '../../hooks/keyboard'
import { useReducedMotion } from '../../hooks/motion'
import { useRovingFocus } from '../../hooks/roving-focus'
import { Indicator, type IndicatorLayout } from '../../primitives/indicator'
import { useTheme } from '../../providers'
import { DISABLED_OPACITY, focusRing, type InteractionState } from '../../styles/interaction'
import { SkeletonBox } from '../Skeleton/skeleton-box'
import { withSkeleton } from '../Skeleton/with-skeleton'
import type { SegmentedControlProps } from './segmented-control.type'

/** Space between the track's edge and the thumb. */
const INSET = 2

const SegmentedControlBase = ({
  ref,
  testID,
  options,
  value,
  defaultValue,
  onChange,
  size = 'md',
  fullWidth = false,
  disabled = false,
  accessibilityLabel,
  style,
  ...commonProps
}: SegmentedControlProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const reduceMotion = useReducedMotion()
  useFocusVisibleTracking()
  const roving = useRovingFocus({ orientation: 'both', typeahead: false })
  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue ?? null)
  const [layouts, setLayouts] = useState<Record<string, IndicatorLayout>>({})
  const [trackWidth, setTrackWidth] = useState(0)

  const selectedOption = options.find((option) => option.value === selected)
  // The one segment Tab reaches: the selected one, or the first that can be picked.
  const tabStop = selectedOption && !selectedOption.disabled ? selectedOption.value : options.find((option) => !option.disabled)?.value
  const thumb = selectedOption ? (layouts[selectedOption.value] ?? null) : null
  const height = theme.controlHeight[size]
  const fontSize = size === 'lg' ? theme.fontSize.base : theme.fontSize.sm
  const lineHeight = size === 'lg' ? theme.leading.base : theme.leading.sm
  const thumbLook = [
    { backgroundColor: colors.surfaceElevated, borderRadius: theme.radius.md - INSET },
    theme.shadow.sm,
  ]

  const pick = (next: string) => {
    if (next === selected) return
    setSelected(next)
    onChange?.(next)
  }

  return (
    <View
      ref={ref as Ref<View>}
      testID={testID}
      role='radiogroup'
      aria-label={accessibilityLabel}
      aria-disabled={disabled}
      {...roving}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          height,
          padding: INSET,
          backgroundColor: colors.secondary,
          borderRadius: theme.radius.md,
        },
        fullWidth ? styles.fullWidth : styles.fit,
        disabled && { opacity: DISABLED_OPACITY },
        commonStyles,
        style,
      ]}
    >
      <Indicator
        layout={thumb}
        containerWidth={trackWidth}
        duration={reduceMotion ? 0 : theme.motion.duration.normal}
        easing={theme.motion.easing.standard}
        style={[{ top: INSET, bottom: INSET }, thumbLook]}
      />
      {options.map((option) => {
        const isSelected = option.value === selected
        const off = disabled || Boolean(option.disabled)
        const choose = () => {
          if (!off) pick(option.value)
        }
        return (
          <Pressable
            key={option.value}
            role='radio'
            aria-checked={isSelected}
            aria-disabled={off}
            disabled={off}
            // Only one segment is in the Tab order; the arrow keys move between them.
            tabIndex={option.value === tabStop ? 0 : -1}
            onPress={choose}
            // A radio group selects as focus moves with the arrow keys.
            onFocus={() => {
              if (isFocusVisible(true)) choose()
            }}
            {...spaceKeyActivates(choose, off)}
            onLayout={(event) => {
              const { x, width } = event.nativeEvent.layout
              setLayouts((current) =>
                current[option.value]?.x === x && current[option.value]?.width === width
                  ? current
                  : { ...current, [option.value]: { x, width } },
              )
            }}
            style={({ hovered, focused }: InteractionState) => [
              styles.segment,
              { paddingHorizontal: space[3], gap: space[1.5], borderRadius: theme.radius.md - INSET },
              fullWidth && styles.equal,
              // Before the thumb is measured (first frame, server rendering), the segment draws it.
              isSelected && !thumb && thumbLook,
              option.disabled && !disabled && { opacity: DISABLED_OPACITY },
              isFocusVisible(focused) && focusRing(theme),
              hovered && !off && !isSelected && { opacity: 0.8 },
            ]}
          >
            {option.icon ? <View aria-hidden>{option.icon}</View> : null}
            <Text
              numberOfLines={1}
              style={{
                color: isSelected ? colors.foreground : colors.foregroundMuted,
                fontFamily: isSelected ? theme.fontFamily.medium : theme.fontFamily.regular,
                fontWeight: isSelected ? theme.fontWeight.medium : theme.fontWeight.regular,
                fontSize,
                lineHeight,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  fit: {
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  equal: {
    flex: 1,
    flexBasis: 0,
  },
})

// Inside <Skeleton loading>: the track's size.
const SegmentedControlSkeleton = ({ size = 'md', fullWidth, options, style }: SegmentedControlProps): JSX.Element => {
  const theme = useTheme()
  return (
    <SkeletonBox
      style={[
        {
          height: theme.controlHeight[size],
          borderRadius: theme.radius.md,
          width: fullWidth ? '100%' : Math.max(2, options.length) * 72,
        },
        style,
      ]}
    />
  )
}

/**
 * A row of two to five mutually exclusive options, the selected one marked by
 * a sliding thumb: switching views or filters in place. On the web, the arrow
 * keys move and select (only the selected segment is in the Tab order).
 */
export const SegmentedControl: (props: SegmentedControlProps) => JSX.Element = withSkeleton(
  SegmentedControlBase,
  SegmentedControlSkeleton,
)
