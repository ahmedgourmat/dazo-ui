import { fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, isWeb, renderWithTheme } from '../../test/utils'
import { FormField } from '../FormField'
import { Skeleton } from '../Skeleton'
import { OtpInput } from './index'
import { cleanCode } from './otp-input'

const field = (name = 'Verification code') => screen.getByRole('textbox', { name }) as HTMLInputElement
const type = (text: string, name?: string) => fireEvent.change(field(name), { target: { value: text } })
// The characters the cells show, in order (empty cells are skipped).
const cells = (testID = 'otp') => {
  const row = screen.getByTestId(testID).parentElement
  return Array.from(row?.children ?? [])
    .filter((cell) => cell.getAttribute('aria-hidden') === 'true')
    .map((cell) => cell.textContent)
}

describe('cleanCode', () => {
  it('keeps only digits, up to the length', () => {
    expect(cleanCode('Code: 123 456', 'numeric', 6)).toBe('123456')
    expect(cleanCode('12345678', 'numeric', 6)).toBe('123456')
    expect(cleanCode('ab-12', 'numeric', 6)).toBe('12')
  })

  it('text: letters and digits, in capitals', () => {
    expect(cleanCode('ab-1 2c', 'text', 6)).toBe('AB12C')
  })
})

describe('OtpInput', () => {
  it('is one text field, named, with the code keyboard and autofill', () => {
    renderWithTheme(<OtpInput testID='otp' />)

    const input = field()
    expect(input.getAttribute('autocomplete')).toBe('one-time-code')
    expect(input.getAttribute('inputmode')).toBe('numeric')
    // One cell per character, hidden from screen readers.
    expect(cells()).toEqual(['', '', '', '', '', ''])
  })

  it('shows each typed character in its cell', () => {
    renderWithTheme(<OtpInput testID='otp' length={4} />)

    type('12')
    expect(cells()).toEqual(['1', '2', '', ''])
    expect(field().value).toBe('12')
  })

  it('a pasted message gives its digits, and onComplete fires once', () => {
    const onChange = vi.fn()
    const onComplete = vi.fn()
    renderWithTheme(<OtpInput testID='otp' onChange={onChange} onComplete={onComplete} />)

    type('Your code is 482 913.')
    expect(cells()).toEqual(['4', '8', '2', '9', '1', '3'])
    expect(onChange).toHaveBeenCalledWith('482913')
    expect(onComplete.mock.calls).toEqual([['482913']])

    // Typing more changes nothing, and doesn't complete again.
    type('4829137')
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('Backspace then a new last character completes again', () => {
    const onComplete = vi.fn()
    renderWithTheme(<OtpInput testID='otp' length={4} defaultValue='1234' onComplete={onComplete} />)

    type('123')
    type('1235')

    expect(onComplete.mock.calls).toEqual([['1235']])
  })

  it('ignores characters that are not allowed', () => {
    const onChange = vi.fn()
    renderWithTheme(<OtpInput testID='otp' defaultValue='12' onChange={onChange} />)

    type('12a')

    expect(onChange).not.toHaveBeenCalled()
    expect(field().value).toBe('12')
  })

  it('type text: letters too, shown in capitals', () => {
    renderWithTheme(<OtpInput testID='otp' length={4} type='text' />)

    type('a1b')

    expect(cells()).toEqual(['A', '1', 'B', ''])
    expect(field().getAttribute('inputmode')).toBe('text')
  })

  it('secure: dots in the cells', () => {
    renderWithTheme(<OtpInput testID='otp' length={4} secure defaultValue='12' />)

    expect(cells()).toEqual(['•', '•', '', ''])
    // A password field has no textbox role.
    expect(screen.getByLabelText('Verification code').getAttribute('type')).toBe('password')
  })

  it('controlled: shows `value`', () => {
    const Controlled = () => {
      const [code, setCode] = useState('')
      return <OtpInput testID='otp' length={4} value={code} onChange={setCode} />
    }
    renderWithTheme(<Controlled />)

    type('9876')
    expect(cells()).toEqual(['9', '8', '7', '6'])
  })

  it('invalid and disabled', () => {
    renderWithTheme(<OtpInput testID='otp' invalid disabled />)

    expect(field().getAttribute('aria-invalid')).toBe('true')
    expect(field().disabled || field().readOnly).toBe(true)
  })

  it('inside a FormField: named by its label, described by its error', () => {
    renderWithTheme(
      <FormField label='Code from the text message' error='That code has expired'>
        <OtpInput testID='otp' />
      </FormField>,
    )

    const input = field('Code from the text message')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    // iOS and Android read the error as the accessibility hint instead.
    if (isWeb) expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe('That code has expired')
  })

  it('has no accessibility problems', async () => {
    renderWithTheme(<OtpInput testID='otp' defaultValue='12' />)

    expect(await accessibilityProblems()).toEqual([])
  })

  it('inside <Skeleton loading>: cells, no field', () => {
    renderWithTheme(
      <Skeleton loading>
        <OtpInput />
      </Skeleton>,
    )

    expect(screen.queryByRole('textbox')).toBeNull()
  })
})
