import { fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Input, Text } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { Tabs } from './index'

const Project = ({
  value,
  defaultValue,
  onChange,
  activation,
  unmountOnHide,
  archived = true,
}: {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  activation?: 'automatic' | 'manual'
  unmountOnHide?: boolean
  archived?: boolean
}) => (
  <Tabs value={value} defaultValue={defaultValue} onChange={onChange} activation={activation}>
    <Tabs.List accessibilityLabel='Project'>
      <Tabs.Tab value='overview' label='Overview' />
      <Tabs.Tab value='billing' label='Billing' badge={3} />
      <Tabs.Tab value='archive' label='Archive' disabled={archived} />
      <Tabs.Tab value='settings' label='Settings' />
    </Tabs.List>
    <Tabs.Panel value='overview'>
      <Text>Overview content</Text>
      <Input placeholder='Project name' />
    </Tabs.Panel>
    <Tabs.Panel value='billing' unmountOnHide={unmountOnHide}>
      <Text>Billing content</Text>
    </Tabs.Panel>
    <Tabs.Panel value='archive'>
      <Text>Archive content</Text>
    </Tabs.Panel>
    <Tabs.Panel value='settings'>
      <Text>Settings content</Text>
    </Tabs.Panel>
  </Tabs>
)
const tab = (name: RegExp | string) => screen.getByRole('tab', { name })
const selectedTabs = () => screen.getAllByRole('tab').filter((element) => element.getAttribute('aria-selected') === 'true')

describe('Tabs', () => {
  it('a named tab list; the selected tab and its panel point to each other', () => {
    renderWithTheme(<Project defaultValue='billing' />)

    expect(screen.getByRole('tablist', { name: 'Project' })).toBeTruthy()
    expect(selectedTabs()).toEqual([tab(/Billing/)])
    const panel = screen.getByRole('tabpanel')
    expect(panel.textContent).toBe('Billing content')
    expect(tab(/Billing/).getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.getAttribute('aria-labelledby')).toBe(tab(/Billing/).id)
  })

  it('without a defaultValue, the first enabled tab is selected', () => {
    renderWithTheme(<Project />)
    expect(selectedTabs()).toEqual([tab('Overview')])
    expect(screen.getByText('Overview content')).toBeTruthy()
  })

  it('a value without an enabled tab falls back to the first enabled one', () => {
    renderWithTheme(<Project value='archive' />)
    expect(selectedTabs()).toEqual([tab('Overview')])
  })

  it('a press selects a tab and reports it; a disabled tab does nothing', () => {
    const onChange = vi.fn()
    renderWithTheme(<Project onChange={onChange} />)

    fireEvent.click(tab('Settings'))
    fireEvent.click(tab('Archive'))

    expect(onChange.mock.calls).toEqual([['settings']])
    expect(screen.getByRole('tabpanel').textContent).toBe('Settings content')
  })

  it('controlled: shows `value` and only reports presses', () => {
    const Controlled = () => {
      const [section, setSection] = useState('overview')
      return (
        <>
          <Project value={section} onChange={setSection} />
          <Text>{`now: ${section}`}</Text>
        </>
      )
    }
    renderWithTheme(<Controlled />)

    fireEvent.click(tab(/Billing/))

    expect(screen.getByText('now: billing')).toBeTruthy()
    expect(screen.getByRole('tabpanel').textContent).toBe('Billing content')
  })

  it('panels mount on first visit and keep their state while hidden', () => {
    renderWithTheme(<Project />)
    expect(screen.queryByText('Billing content')).toBeNull() // never visited: not mounted

    fireEvent.change(screen.getByPlaceholderText('Project name'), { target: { value: 'Apollo' } })
    fireEvent.click(tab(/Billing/))
    // Overview is hidden (only Billing is a visible panel) but still mounted.
    expect(screen.getByRole('tabpanel').textContent).toBe('Billing content')
    expect(screen.getByText('Overview content')).toBeTruthy()

    fireEvent.click(tab('Overview'))
    expect((screen.getByPlaceholderText('Project name') as HTMLInputElement).value).toBe('Apollo')
  })

  it('unmountOnHide unmounts the panel when another tab is selected', () => {
    renderWithTheme(<Project defaultValue='billing' unmountOnHide />)
    fireEvent.click(tab('Overview'))
    expect(document.body.textContent).not.toContain('Billing content')
  })

  it('a string or number badge is part of the tab’s name', () => {
    renderWithTheme(<Project />)
    expect(tab('Billing 3')).toBeTruthy()
  })

  it('passes the accessibility checks', async () => {
    renderWithTheme(<Project defaultValue='billing' />)
    expect(await accessibilityProblems()).toEqual([])
  })

  it('Tabs.Tab throws outside Tabs', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderWithTheme(<Tabs.Tab value='a' label='A' />)).toThrow(/<Tabs.Tab> must be inside a <Tabs>/)
    quiet.mockRestore()
  })

  describe('web only: keyboard', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })
    const focused = () => document.activeElement as HTMLElement
    const press = (key: string) => fireEvent.keyDown(focused(), { key })

    it('only the selected tab is in the Tab order', () => {
      renderWithTheme(<Project defaultValue='billing' />)
      expect(screen.getAllByRole('tab').map((element) => element.getAttribute('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
    })

    it('automatic: arrows move and select, skipping disabled tabs and wrapping', () => {
      const onChange = vi.fn()
      renderWithTheme(<Project defaultValue='billing' onChange={onChange} />)
      tab(/Billing/).focus()

      press('ArrowRight') // Archive is disabled
      expect(focused()).toBe(tab('Settings'))
      press('ArrowRight')
      expect(focused()).toBe(tab('Overview'))
      press('End')
      expect(focused()).toBe(tab('Settings'))

      expect(onChange.mock.calls).toEqual([['settings'], ['overview'], ['settings']])
      expect(screen.getByRole('tabpanel').textContent).toBe('Settings content')
    })

    it('manual: arrows only move focus; Space selects', () => {
      const onChange = vi.fn()
      renderWithTheme(<Project defaultValue='overview' onChange={onChange} activation='manual' />)
      tab('Overview').focus()

      press('ArrowRight')
      expect(focused()).toBe(tab(/Billing/))
      expect(onChange).not.toHaveBeenCalled()

      press(' ')
      expect(onChange).toHaveBeenCalledWith('billing')
    })

    it('the panel can be reached with Tab', () => {
      renderWithTheme(<Project defaultValue='billing' />)
      expect(screen.getByRole('tabpanel').getAttribute('tabindex')).toBe('0')
    })
  })
})
