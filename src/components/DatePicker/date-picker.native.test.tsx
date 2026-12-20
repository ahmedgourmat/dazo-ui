// iOS and Android only: the picker adapter (the web uses the browser's input).
import { fireEvent, screen } from '@testing-library/react'
import { Pressable, Text } from 'react-native'
import { describe, expect, it, vi } from 'vitest'
import { finishModalAnimations, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { communityDateTimePicker, DatePicker, type NativePickerProps } from './index'
import { toInputValue } from './dates'

const dec5 = new Date(2026, 11, 5)

describe('DatePicker on iOS and Android (the picker adapter)', () => {
  // Stands in for @react-native-community/datetimepicker: a button that picks Christmas Eve, 18:45.
  const FakePicker = ({ mode, value, onChange, testID }: NativePickerProps) => (
    <Pressable testID={testID} onPress={() => onChange({ type: 'set' }, new Date(2026, 11, 24, 18, 45))}>
      <Text>{`${mode} from ${toInputValue(value, 'datetime')}`}</Text>
    </Pressable>
  )
  const picker = communityDateTimePicker(FakePicker)

  it('iOS: the picker opens in a dialog; Done keeps the date, Cancel drops it', () => {
    const onChange = vi.fn()
    renderWithTheme(
      <OverlayHost>
        <DatePicker testID='d' label='Check-in' picker={picker} defaultValue={dec5} locale='en-US' onChange={onChange} />
      </OverlayHost>,
    )
    expect(screen.getByRole('button', { name: 'Check-in, Dec 5, 2026' })).toBeTruthy()

    fireEvent.click(screen.getByTestId('d'))
    expect(screen.getByRole('dialog', { name: 'Check-in' })).toBeTruthy()
    expect(screen.getByText('date from 2026-12-05T00:00')).toBeTruthy()

    fireEvent.click(screen.getByTestId('d-picker'))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    finishModalAnimations()
    expect(onChange).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('d'))
    fireEvent.click(screen.getByTestId('d-picker'))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(24)
    expect(screen.getByText('Dec 24, 2026')).toBeTruthy()
  })

  it('the picked date is kept inside the range', () => {
    const onChange = vi.fn()
    renderWithTheme(
      <OverlayHost>
        <DatePicker testID='d' picker={picker} maximumDate={dec5} onChange={onChange} />
      </OverlayHost>,
    )

    fireEvent.click(screen.getByTestId('d'))
    fireEvent.click(screen.getByTestId('d-picker'))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))

    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(5)
  })

  it('without a picker: a warning that says what to install, and nothing opens', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderWithTheme(
      <OverlayHost>
        <DatePicker testID='d' />
      </OverlayHost>,
    )

    fireEvent.click(screen.getByTestId('d'))

    expect(warn.mock.calls[0][0]).toMatch(/communityDateTimePicker/)
    expect(screen.queryByRole('dialog')).toBeNull()
    warn.mockRestore()
  })
})
