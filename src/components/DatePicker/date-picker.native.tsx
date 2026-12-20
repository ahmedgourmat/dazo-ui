import { useState, type JSX, type Ref } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useCommonStyles } from '../../hooks/common.hooks'
import { useControllableState } from '../../hooks/controllable'
import { useFieldStyles } from '../../hooks/field.hooks'
import { useTheme } from '../../providers'
import { Button } from '../Button'
import { Dialog } from '../Dialog'
import { formFieldProps, useFormField } from '../FormField/form-field.context'
import { withSkeleton } from '../Skeleton/with-skeleton'
import { DatePickerSkeleton } from './date-picker-skeleton'
import type { DatePickerProps } from './date-picker.type'
import { clampDate, formatDate, sameDate, withTime } from './dates'

const PLACEHOLDER = { date: 'Select a date', time: 'Select a time', datetime: 'Select a date and time' } as const

/**
 * iOS and Android: a field that opens the platform's picker, through the
 * `picker` adapter (@react-native-community/datetimepicker). Android shows its
 * system dialogs, the date then the time for 'datetime'; iOS shows the inline
 * calendar (wheels for a time) in a Dialog, so it needs an OverlayHost there.
 * The web build uses date-picker.web.tsx.
 */
const DatePickerBase = ({
  ref,
  testID,
  label,
  placeholder,
  mode = 'date',
  value,
  defaultValue,
  onChange,
  minimumDate,
  maximumDate,
  picker,
  locale,
  formatOptions,
  clearable = false,
  cancelLabel = 'Cancel',
  doneLabel = 'Done',
  disabled: disabledProp = false,
  invalid: invalidProp = false,
  size = 'md',
  leftIcon,
  style,
  labelStyle,
  ...commonProps
}: DatePickerProps): JSX.Element => {
  const theme = useTheme()
  const { colors, space } = theme
  const commonStyles = useCommonStyles(commonProps)
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)
  const invalid = invalidProp || Boolean(formField?.invalid)
  const field = useFieldStyles({ size, disabled, invalid })
  const [current, setCurrent] = useControllableState<Date | null>(value, defaultValue ?? null)
  // Android: the dialog showing, and the date picked so far (for 'datetime').
  const [step, setStep] = useState<'date' | 'time' | null>(null)
  const [pending, setPending] = useState<Date>(() => new Date())
  // iOS: the date in the open dialog; null while it is closed.
  const [draft, setDraft] = useState<Date | null>(null)
  const ios = Platform.OS !== 'android'
  const Picker = picker?.component

  const commit = (date: Date | null) => {
    const next = date && clampDate(date, mode, minimumDate, maximumDate)
    if (sameDate(next, current, mode)) return
    setCurrent(next)
    onChange?.(next)
  }

  const open = () => {
    if (disabled) return
    if (!Picker) {
      console.warn(
        'DatePicker: iOS and Android need a picker. With @react-native-community/datetimepicker installed: ' +
          "picker={communityDateTimePicker(DateTimePicker)} (import DateTimePicker from '@react-native-community/datetimepicker'; " +
          "import { communityDateTimePicker } from 'dazo-ui').",
      )
      return
    }
    const start = clampDate(current ?? new Date(), mode, minimumDate, maximumDate)
    if (ios) setDraft(start)
    else {
      setPending(start)
      setStep(mode === 'time' ? 'time' : 'date')
    }
  }

  const shown = current ? formatDate(current, mode, locale, formatOptions) : (placeholder ?? PLACEHOLDER[mode])
  const name = formField?.label ?? label ?? placeholder ?? PLACEHOLDER[mode]

  return (
    <>
      <View style={[styles.container, field.box, commonStyles, style]}>
        {leftIcon ? <View style={{ marginStart: field.content.paddingHorizontal }}>{leftIcon}</View> : null}
        <Pressable
          ref={ref as Ref<View>}
          testID={testID}
          onPress={open}
          disabled={disabled}
          role='button'
          aria-disabled={disabled}
          aria-expanded={step !== null || draft !== null}
          // The name says what it is and what is picked: "Check-in, Dec 5, 2026".
          aria-label={current ? `${name}, ${shown}` : name}
          {...formFieldProps(formField, 'own')}
          hitSlop={field.hitSlop}
          style={[styles.content, field.content]}
        >
          {label ? <Text style={[field.label, labelStyle]}>{label}</Text> : null}
          <Text numberOfLines={1} style={[field.value, !current && { color: field.placeholderColor }]}>
            {shown}
          </Text>
        </Pressable>
        {clearable && current && !disabled ? (
          <Pressable
            onPress={() => commit(null)}
            role='button'
            aria-label='Clear'
            hitSlop={8}
            style={[styles.icon, { marginEnd: space[1] }]}
          >
            <Text aria-hidden style={{ color: field.iconColor, fontSize: theme.fontSize.sm }}>
              {'✕'}
            </Text>
          </Pressable>
        ) : null}
        <Text aria-hidden style={{ color: field.iconColor, fontSize: theme.fontSize.sm, marginEnd: field.content.paddingHorizontal }}>
          {'▾'}
        </Text>
      </View>

      {/* Android: the system dialog, shown while it is mounted. The key opens
          a new one for the time after the date. */}
      {!ios && step && Picker ? (
        <Picker
          key={step}
          testID={testID ? `${testID}-picker` : undefined}
          value={pending}
          mode={step}
          display='default'
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          locale={locale}
          onChange={(event, date) => {
            const was = step
            setStep(null)
            if (event.type !== 'set' || !date) return
            if (mode === 'datetime' && was === 'date') {
              setPending(withTime(date, pending))
              setStep('time')
              return
            }
            commit(mode === 'datetime' ? withTime(pending, date) : date)
          }}
        />
      ) : null}

      {ios ? (
        <Dialog
          open={draft !== null}
          onOpenChange={(next) => {
            if (!next) setDraft(null)
          }}
          title={label ?? formField?.label ?? placeholder ?? PLACEHOLDER[mode]}
          size='sm'
          actions={
            <>
              <Button variant='ghost' label={cancelLabel} onPress={() => setDraft(null)} />
              <Button
                label={doneLabel}
                onPress={() => {
                  commit(draft)
                  setDraft(null)
                }}
              />
            </>
          }
        >
          {draft && Picker ? (
            <Picker
              testID={testID ? `${testID}-picker` : undefined}
              value={draft}
              mode={mode}
              display={mode === 'time' ? 'spinner' : 'inline'}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              locale={locale}
              themeVariant={theme.mode === 'dark' ? 'dark' : 'light'}
              accentColor={colors.primary}
              textColor={colors.foreground}
              onChange={(_, date) => {
                if (date) setDraft(date)
              }}
            />
          ) : null}
        </Dialog>
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  icon: {
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

/** A date, time, or date and time field that opens the platform's picker. */
export const DatePicker: (props: DatePickerProps) => JSX.Element = withSkeleton(DatePickerBase, DatePickerSkeleton)
