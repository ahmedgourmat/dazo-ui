import { fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { Skeleton } from '../Skeleton'
import { SegmentedControl } from './index'

const options = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month', disabled: true },
  { label: 'Year', value: 'year' },
]
const radio = (name: string) => screen.getByRole('radio', { name })

describe('SegmentedControl', () => {
  it('is a radio group named by accessibilityLabel, with the selected option checked', () => {
    renderWithTheme(<SegmentedControl options={options} defaultValue='week' accessibilityLabel='View' />)

    expect(screen.getByRole('radiogroup', { name: 'View' })).toBeTruthy()
    expect(screen.getAllByRole('radio').map((element) => element.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ])
    expect(radio('Month').getAttribute('aria-disabled')).toBe('true')
  })

  it('uncontrolled: a press selects and reports it, once', () => {
    const onChange = vi.fn()
    renderWithTheme(<SegmentedControl options={options} defaultValue='day' onChange={onChange} />)

    fireEvent.click(radio('Year'))
    fireEvent.click(radio('Year'))

    expect(radio('Year').getAttribute('aria-checked')).toBe('true')
    expect(onChange.mock.calls).toEqual([['year']])
  })

  it('controlled: shows `value` and only reports presses', () => {
    const Controlled = () => {
      const [view, setView] = useState('day')
      return <SegmentedControl options={options} value={view} onChange={setView} />
    }
    renderWithTheme(<Controlled />)

    fireEvent.click(radio('Week'))
    expect(radio('Week').getAttribute('aria-checked')).toBe('true')

    const onChange = vi.fn()
    renderWithTheme(<SegmentedControl options={options} value='day' onChange={onChange} />)
    fireEvent.click(screen.getAllByRole('radio', { name: 'Year' })[1])
    expect(onChange).toHaveBeenCalledWith('year')
    expect(screen.getAllByRole('radio', { name: 'Day' })[1].getAttribute('aria-checked')).toBe('true')
  })

  it('a disabled option, or a disabled control, cannot be selected', () => {
    const onChange = vi.fn()
    const { rerender } = renderWithTheme(<SegmentedControl options={options} defaultValue='day' onChange={onChange} />)
    fireEvent.click(radio('Month'))

    rerender(<SegmentedControl options={options} defaultValue='day' onChange={onChange} disabled />)
    fireEvent.click(radio('Week'))

    expect(onChange).not.toHaveBeenCalled()
    expect(radio('Day').getAttribute('aria-checked')).toBe('true')
  })

  it('passes the accessibility checks', async () => {
    renderWithTheme(<SegmentedControl options={options} defaultValue='week' accessibilityLabel='View' />)
    expect(await accessibilityProblems()).toEqual([])
  })

  it('in a loading Skeleton, draws a placeholder instead of the options', () => {
    renderWithTheme(
      <Skeleton loading>
        <SegmentedControl options={options} defaultValue='week' />
      </Skeleton>,
    )
    expect(screen.queryByRole('radio')).toBeNull()
  })

  describe('web only: keyboard', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })
    const focused = () => document.activeElement as HTMLElement

    it('only one option is in the Tab order: the selected one', () => {
      renderWithTheme(<SegmentedControl options={options} defaultValue='week' />)
      expect(screen.getAllByRole('radio').map((element) => element.getAttribute('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
    })

    it('with nothing selected, the first option that can be picked is', () => {
      renderWithTheme(<SegmentedControl options={[{ ...options[0], disabled: true }, ...options.slice(1)]} />)
      expect(radio('Week').getAttribute('tabindex')).toBe('0')
    })

    it('arrows move and select, skipping the disabled option', () => {
      const onChange = vi.fn()
      renderWithTheme(<SegmentedControl options={options} defaultValue='week' onChange={onChange} />)
      radio('Week').focus()

      fireEvent.keyDown(focused(), { key: 'ArrowRight' })
      expect(focused()).toBe(radio('Year'))
      expect(radio('Year').getAttribute('aria-checked')).toBe('true')

      fireEvent.keyDown(focused(), { key: 'ArrowLeft' })
      expect(focused()).toBe(radio('Week'))
      expect(onChange.mock.calls).toEqual([['year'], ['week']])
    })
  })
})
