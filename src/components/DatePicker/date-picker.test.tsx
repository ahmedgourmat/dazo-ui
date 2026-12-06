import { fireEvent, screen } from '@testing-library/react'
import { Pressable, Text } from 'react-native'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, finishModalAnimations, renderWithTheme } from '../../test/utils'
import { FormField } from '../FormField'
import { OverlayHost } from '../Overlay'
import { communityDateTimePicker, DatePicker, type NativePickerProps } from './index'
import { clampDate, formatDate, fromInputValue, sameDate, toInputValue, withTime } from './dates'

const dec5 = new Date(2026, 11, 5)

describe('dates', () => {
  it('writes input values in local time', () => {
    const date = new Date(2026, 11, 5, 9, 7)
    expect(toInputValue(date, 'date')).toBe('2026-12-05')
    expect(toInputValue(date, 'time')).toBe('09:07')
    expect(toInputValue(date, 'datetime')).toBe('2026-12-05T09:07')
    expect(toInputValue(null, 'date')).toBe('')
  })

  it('reads them as local dates, never UTC', () => {
    const date = fromInputValue('2026-12-05', 'date', null)
    expect([date?.getFullYear(), date?.getMonth(), date?.getDate(), date?.getHours()]).toEqual([2026, 11, 5, 0])

    const time = fromInputValue('14:30', 'time', dec5)
    expect([time?.getDate(), time?.getHours(), time?.getMinutes()]).toEqual([5, 14, 30])

    const both = fromInputValue('2026-12-05T14:30', 'datetime', null)
    expect([both?.getDate(), both?.getHours(), both?.getMinutes()]).toEqual([5, 14, 30])
  })

  it('reads years below 100 as they are, and rejects incomplete text', () => {
    expect(fromInputValue('0020-01-02', 'date', null)?.getFullYear()).toBe(20)
    expect(fromInputValue('', 'date', null)).toBeNull()
    expect(fromInputValue('2026-12-05', 'datetime', null)).toBeNull()
  })

  it('clamps by the day for dates: a minimum of "now" still allows today', () => {
    const now = new Date(2026, 11, 5, 15, 0)
    expect(clampDate(dec5, 'date', now)).toBe(dec5)
    expect(clampDate(new Date(2026, 11, 4), 'date', now)).toEqual(now)
    expect(clampDate(new Date(2026, 11, 5, 14, 0), 'datetime', now)).toEqual(now)
    expect(clampDate(new Date(2027, 0, 1), 'date', undefined, dec5)).toEqual(dec5)
  })

  it('compares and combines', () => {
    expect(sameDate(dec5, new Date(2026, 11, 5, 23), 'date')).toBe(true)
    expect(sameDate(dec5, new Date(2026, 11, 5, 23), 'datetime')).toBe(false)
    expect(sameDate(null, null, 'date')).toBe(true)
    expect(withTime(dec5, new Date(2000, 0, 1, 8, 45)).getHours()).toBe(8)
  })

  it('formats in a language, with cached formatters', () => {
    expect(formatDate(dec5, 'date', 'en-US')).toBe('Dec 5, 2026')
    expect(formatDate(dec5, 'date', 'en-US', { month: 'long' })).toBe('December')
  })
})

describe('DatePicker on the web (the browser’s input)', () => {
  beforeEach(({ task, skip }) => {
    if (task.file.projectName !== 'web') skip()
  })

  const field = () => screen.getByTestId('d') as HTMLInputElement
  const type = (text: string) => fireEvent.change(field(), { target: { value: text } })

  it('is a date input named by its label, with the value and the range', () => {
    renderWithTheme(
      <DatePicker testID='d' label='Check-in' defaultValue={dec5} minimumDate={new Date(2026, 0, 1)} maximumDate={new Date(2026, 11, 31)} />,
    )

    expect(field().type).toBe('date')
    expect(field().value).toBe('2026-12-05')
    expect(field().min).toBe('2026-01-01')
    expect(field().max).toBe('2026-12-31')
    expect(screen.getByLabelText('Check-in')).toBe(field())
  })

  it('time and datetime modes', () => {
    const { rerender } = renderWithTheme(<DatePicker testID='d' mode='time' defaultValue={new Date(2026, 0, 1, 9, 30)} />)
    expect(field().type).toBe('time')
    expect(field().value).toBe('09:30')

    rerender(<DatePicker testID='d' mode='datetime' value={new Date(2026, 0, 1, 9, 30)} />)
    expect(field().type).toBe('datetime-local')
    expect(field().value).toBe('2026-01-01T09:30')
  })

  it('a picked date is reported as a local date', () => {
    const onChange = vi.fn()
    renderWithTheme(<DatePicker testID='d' onChange={onChange} />)

    type('2026-12-24')

    const date = onChange.mock.calls[0][0] as Date
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 11, 24, 0])
    expect(field().value).toBe('2026-12-24')
  })

  it('waits for the whole year while it is typed', () => {
    const onChange = vi.fn()
    renderWithTheme(<DatePicker testID='d' onChange={onChange} />)

    type('0002-12-05')
    type('0020-12-05')
    type('0202-12-05')
    type('2026-12-05')

    expect(onChange).toHaveBeenCalledTimes(1)
    expect((onChange.mock.calls[0][0] as Date).getFullYear()).toBe(2026)
  })

  it('a typed date outside the range moves to the bound when the field is left', () => {
    const onChange = vi.fn()
    renderWithTheme(<DatePicker testID='d' minimumDate={dec5} onChange={onChange} />)

    type('2026-11-01')
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.blur(field())

    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(5)
    expect(field().value).toBe('2026-12-05')
  })

  it('emptied: null when the field is left; the clear button too', () => {
    const onChange = vi.fn()
    renderWithTheme(<DatePicker testID='d' defaultValue={dec5} clearable onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(field().value).toBe('')

    type('2026-12-06')
    type('')
    fireEvent.blur(field())
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('a click on the field opens the browser’s calendar', () => {
    renderWithTheme(<DatePicker testID='d' label='Check-in' />)
    const showPicker = vi.fn()
    Object.assign(field(), { showPicker })

    fireEvent.click(screen.getByText('Check-in'))

    expect(showPicker).toHaveBeenCalled()
    expect(document.activeElement).toBe(field())
  })

  it('inside a FormField: named, described and marked by it', () => {
    renderWithTheme(
      <FormField label='Birthday' error='Too young' required>
        <DatePicker testID='d' />
      </FormField>,
    )

    // The required mark is part of the label.
    expect(screen.getByLabelText(/^Birthday/)).toBe(field())
    expect(field().getAttribute('aria-invalid')).toBe('true')
    expect(field().getAttribute('aria-required')).toBe('true')
  })

  it('disabled', () => {
    renderWithTheme(<DatePicker testID='d' disabled />)
    expect(field().disabled).toBe(true)
  })

  it('has no accessibility problems', async () => {
    renderWithTheme(<DatePicker testID='d' label='Check-in' defaultValue={dec5} clearable />)
    expect(await accessibilityProblems()).toEqual([])
  })
})

describe('DatePicker on iOS and Android (the picker adapter)', () => {
  beforeEach(({ task, skip }) => {
    if (task.file.projectName !== 'native') skip()
  })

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
