import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { Combobox, communityDateTimePicker, DatePicker, OtpInput, OverlayHost, Slider, type NativePickerProps } from 'dazo-ui'
import { Platform, Pressable, Text } from 'react-native'
import { renderWithTheme } from './utils'

// The advanced inputs on React Native itself: what VoiceOver and TalkBack get,
// and the code paths only iOS and Android run.

afterEach(() => {
  jest.restoreAllMocks()
})

const swipe = (element: unknown, actionName: 'increment' | 'decrement') =>
  fireEvent(element as never, 'accessibilityAction', { nativeEvent: { actionName } })

describe('Slider (iOS and Android)', () => {
  it('a slider (iOS: adjustable) with its value, that screen reader swipes move by a step', async () => {
    const onChange = jest.fn()
    const onSlidingComplete = jest.fn()
    await renderWithTheme(
      <Slider label='Volume' defaultValue={50} step={5} formatValue={(v) => `${v}%`} onChange={onChange} onSlidingComplete={onSlidingComplete} />,
    )
    const thumb = screen.getByRole('slider', { name: 'Volume' })
    expect(thumb).toHaveAccessibilityValue({ min: 0, max: 100, now: 50, text: '50%' })

    await swipe(thumb, 'increment')
    expect(screen.getByRole('slider', { name: 'Volume' })).toHaveAccessibilityValue({ now: 55, text: '55%' })
    await swipe(thumb, 'decrement')
    await swipe(thumb, 'decrement')

    expect(onChange.mock.calls.map(([v]) => v)).toEqual([55, 50, 45])
    expect(onSlidingComplete).toHaveBeenCalledTimes(3)
  })

  it('range: two adjustable thumbs that stop at each other', async () => {
    const onChange = jest.fn()
    await renderWithTheme(<Slider range label='Price' defaultValue={[40, 41]} onChange={onChange} />)

    await swipe(screen.getByRole('slider', { name: 'Price, Minimum' }), 'increment')
    await swipe(screen.getByRole('slider', { name: 'Price, Minimum' }), 'increment')

    expect(onChange.mock.calls).toEqual([[[41, 41]]])
    expect(screen.getByRole('slider', { name: 'Price, Maximum' })).toHaveAccessibilityValue({ min: 41, now: 41 })
  })

  it('disabled: swipes change nothing', async () => {
    const onChange = jest.fn()
    await renderWithTheme(<Slider label='Volume' disabled onChange={onChange} />)
    const thumb = screen.getByRole('slider', { name: 'Volume' })

    expect(thumb).toBeDisabled()
    await swipe(thumb, 'increment')
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('OtpInput (iOS and Android)', () => {
  it('one text field with the code keyboard and the one-time-code autofill', async () => {
    await renderWithTheme(<OtpInput />)
    const input = screen.getByLabelText('Verification code')

    expect(input.props.keyboardType).toBe('number-pad')
    expect(input.props.textContentType).toBe('oneTimeCode')
    expect(input.props.autoComplete).toBe('one-time-code')
  })

  it('an autofilled code fills every cell and completes once', async () => {
    const onComplete = jest.fn()
    await renderWithTheme(<OtpInput length={4} onComplete={onComplete} />)

    await fireEvent.changeText(screen.getByLabelText('Verification code'), '4821')

    // The cells are hidden from screen readers, which hear the field's value.
    expect(screen.getByText('4', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByText('1', { includeHiddenElements: true })).toBeTruthy()
    expect(onComplete.mock.calls).toEqual([['4821']])
  })
})

describe('Combobox (iOS and Android)', () => {
  const countries = [
    { label: 'France', value: 'fr' },
    { label: 'Germany', value: 'de' },
    { label: 'Spain', value: 'es' },
  ]

  it('typing shows matches as buttons; a tap picks one and keeps the keyboard', async () => {
    const onChange = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <Combobox testID='c' label='Country' options={countries} onChange={onChange} />
      </OverlayHost>,
    )
    const field = screen.getByTestId('c')

    await fireEvent.changeText(field, 'an')
    expect(screen.getByRole('button', { name: 'France' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Spain' })).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Germany' }))
    expect(onChange).toHaveBeenCalledWith('de')
    expect(screen.getByTestId('c').props.value).toBe('Germany')
  })

  it('the Return key takes the first match', async () => {
    const onChange = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <Combobox testID='c' label='Country' options={countries} onChange={onChange} />
      </OverlayHost>,
    )

    await fireEvent.changeText(screen.getByTestId('c'), 'sp')
    await fireEvent(screen.getByTestId('c'), 'submitEditing')

    expect(onChange).toHaveBeenCalledWith('es')
  })

  it('"Show options" opens the whole list for screen reader users', async () => {
    await renderWithTheme(
      <OverlayHost>
        <Combobox label='Country' options={countries} />
      </OverlayHost>,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Show options' }))

    expect(screen.getByRole('button', { name: 'Spain' })).toBeTruthy()
  })
})

describe('DatePicker (iOS and Android)', () => {
  // Stands in for @react-native-community/datetimepicker.
  const picked: Date[] = []
  const FakePicker = ({ mode, onChange, testID }: NativePickerProps) => (
    <Pressable testID={testID} onPress={() => onChange({ type: 'set' }, picked.shift())}>
      <Text>{`picker:${mode}`}</Text>
    </Pressable>
  )
  const picker = communityDateTimePicker(FakePicker)

  it('iOS: the inline calendar in a dialog, with Done', async () => {
    const onChange = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <DatePicker testID='d' label='Check-in' picker={picker} locale='en-US' onChange={onChange} />
      </OverlayHost>,
    )

    await fireEvent.press(screen.getByTestId('d'))
    picked.push(new Date(2026, 11, 24))
    await fireEvent.press(screen.getByTestId('d-picker'))
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }))

    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(24)
    expect(screen.getByRole('button', { name: 'Check-in, Dec 24, 2026' })).toBeTruthy()
  })

  it('Android datetime: the date dialog, then the time dialog, combined', async () => {
    jest.replaceProperty(Platform, 'OS', 'android')
    const onChange = jest.fn()
    await renderWithTheme(<DatePicker testID='d' mode='datetime' picker={picker} onChange={onChange} />)

    await fireEvent.press(screen.getByTestId('d'))
    expect(screen.getByText('picker:date')).toBeTruthy()
    picked.push(new Date(2026, 11, 24))
    await fireEvent.press(screen.getByTestId('d-picker'))

    expect(screen.getByText('picker:time')).toBeTruthy()
    picked.push(new Date(2000, 0, 1, 18, 45))
    await fireEvent.press(screen.getByTestId('d-picker'))

    const date = onChange.mock.calls[0][0] as Date
    expect([date.getDate(), date.getHours(), date.getMinutes()]).toEqual([24, 18, 45])
    expect(screen.queryByTestId('d-picker')).toBeNull()
  })
})
