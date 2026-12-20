import { act, fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, isWeb, renderWithTheme } from '../../test/utils'
import { FormField } from '../FormField'
import { OverlayHost } from '../Overlay'
import { Skeleton } from '../Skeleton'
import { Combobox } from './index'
import { filterOptions, fold } from './combobox'
import type { ComboboxProps } from './combobox.type'

const countries = [
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Greece', value: 'gr', disabled: true },
  { label: 'Portugal', value: 'pt' },
  { label: 'Spain', value: 'es' },
  { label: 'Évora Republic', value: 'ev' },
]

const Anchored = (props: Partial<ComboboxProps>) => (
  <OverlayHost>
    <Combobox label='Country' options={countries} {...props} />
  </OverlayHost>
)

const input = () => screen.getByRole('combobox') as HTMLInputElement
const type = (text: string) => fireEvent.change(input(), { target: { value: text } })
const key = (name: string) => fireEvent.keyDown(input(), { key: name })
// The web list is a listbox of options, highlighted while focus stays in the
// field; iOS and Android show buttons that screen readers swipe to.
const optionRole = isWeb ? 'option' : 'button'
const rows = () =>
  screen.queryAllByRole(optionRole).filter((row) => !['Clear', 'Show options'].includes(row.getAttribute('aria-label') ?? ''))
const row = (name: string | RegExp) => screen.getByRole(optionRole, { name })
const listed = () => rows().map((option) => option.textContent?.replace('✓', ''))
const activeOption = () => {
  const id = input().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id)?.textContent : null
}

describe('filterOptions', () => {
  it('ignores case and accents, and puts labels that start with the text first', () => {
    expect(fold('Évora')).toBe('evora')
    expect(filterOptions(countries, 'e').map((o) => o.label)).toEqual(['Évora Republic', 'France', 'Germany', 'Greece'])
    expect(filterOptions(countries, 'EVO').map((o) => o.label)).toEqual(['Évora Republic'])
    expect(filterOptions(countries, '  ').length).toBe(countries.length)
  })
})

describe('Combobox', () => {
  it('is a combobox named by its label, closed at first', () => {
    renderWithTheme(<Anchored />)

    expect(input().getAttribute('aria-expanded')).toBe('false')
    if (isWeb) expect(input().getAttribute('aria-autocomplete')).toBe('list')
    expect(screen.getByRole('combobox', { name: 'Country' })).toBe(input())
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('typing opens a list of matches, and highlights the first', () => {
    renderWithTheme(<Anchored />)
    input().focus()

    type('an')

    expect(input().getAttribute('aria-expanded')).toBe('true')
    expect(listed()).toEqual(['France', 'Germany'])
    if (isWeb) {
      const list = screen.getByRole('listbox', { name: 'Country' })
      expect(input().getAttribute('aria-controls')).toBe(list.id)
      expect(activeOption()).toBe('France')
    }
    // Focus stays in the field.
    expect(document.activeElement).toBe(input())
  })

  // Web only: the arrow keys and Enter; on iOS and Android the rows are pressed.
  it.runIf(isWeb)('arrows move the highlight past disabled options and wrap; Enter picks', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored onChange={onChange} />)
    input().focus()

    key('ArrowDown')
    expect(listed().length).toBe(countries.length)
    expect(activeOption()).toBe('France')
    key('ArrowDown')
    key('ArrowDown')
    expect(activeOption()).toBe('Portugal')
    key('ArrowUp')
    key('ArrowUp')
    key('ArrowUp')
    expect(activeOption()).toBe('Évora Republic')

    key('ArrowDown')
    key('ArrowDown')
    key('Enter')

    expect(onChange).toHaveBeenCalledWith('de')
    expect(input().value).toBe('Germany')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(input())
  })

  it.runIf(isWeb)('ArrowDown on a chosen value opens the full list at that option', () => {
    renderWithTheme(<Anchored defaultValue='pt' />)
    input().focus()

    key('ArrowDown')

    expect(screen.getByRole('option', { name: /Portugal/ })).toBeTruthy()
    expect(activeOption()).toBe('Portugal✓')
  })

  it('a press on an option picks it', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored onChange={onChange} />)

    type('sp')
    fireEvent.click(row('Spain'))

    expect(onChange).toHaveBeenCalledWith('es')
    expect(input().value).toBe('Spain')
  })

  it.runIf(isWeb)('pressing an option does not take focus from the field', () => {
    renderWithTheme(<Anchored />)
    input().focus()
    type('sp')

    const press = fireEvent.mouseDown(screen.getByRole('option', { name: 'Spain' }))

    expect(press).toBe(false) // default prevented
  })

  it('leaving the field: an exact label is chosen, other text goes back to the chosen label', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored defaultValue='fr' onChange={onChange} />)

    type('portugal')
    fireEvent.blur(input())
    expect(onChange).toHaveBeenLastCalledWith('pt')
    expect(input().value).toBe('Portugal')

    type('Atlantis')
    fireEvent.blur(input())
    expect(input().value).toBe('Portugal')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('clearing the text clears the value', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored defaultValue='fr' onChange={onChange} />)

    type('')
    fireEvent.blur(input())

    expect(onChange).toHaveBeenCalledWith(null)
    expect(input().value).toBe('')
  })

  it('the clear button clears the value', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored defaultValue='fr' onChange={onChange} />)

    fireEvent.click(screen.getByLabelText('Clear'))

    expect(onChange).toHaveBeenCalledWith(null)
    expect(input().value).toBe('')
  })

  it('allowCustomValue keeps text that matches no option', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored allowCustomValue onChange={onChange} />)

    type('Atlantis')
    key('ArrowDown') // nothing to highlight
    key('Enter')

    expect(onChange).toHaveBeenCalledWith('Atlantis')
    expect(input().value).toBe('Atlantis')
  })

  it('Escape closes the list (web), then clears the field', ({ task, skip }) => {
    // Escape comes from the floating layer's web behavior.
    if (task.file.projectName !== 'web') skip()
    renderWithTheme(<Anchored />)
    input().focus()
    type('fr')

    key('Escape')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(input().value).toBe('fr')

    key('Escape')
    expect(input().value).toBe('')
  })

  it('no matches: says so, in a status', () => {
    renderWithTheme(<Anchored emptyText='No country found' />)

    type('zz')

    expect(screen.getByRole('status').textContent).toBe('No country found')
    expect(input().getAttribute('aria-activedescendant')).toBeNull()
  })

  it('Enter while an input method is composing does nothing', () => {
    const onChange = vi.fn()
    renderWithTheme(<Anchored onChange={onChange} />)
    type('fr')

    fireEvent.keyDown(input(), { key: 'Enter', isComposing: true })

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeTruthy()
  })

  it('the chevron opens and closes the full list', () => {
    renderWithTheme(<Anchored defaultValue='fr' />)
    const chevron = screen.getByText('▾')

    fireEvent.click(chevron)
    expect(listed().length).toBe(countries.length)
    fireEvent.click(chevron)
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('server mode: filter={false} shows options as given, with onInputChange and loading', () => {
    const Server = () => {
      const [results, setResults] = useState<typeof countries>([])
      const [loading, setLoading] = useState(false)
      return (
        <Anchored
          options={results}
          filter={false}
          loading={loading}
          onInputChange={(text) => {
            setLoading(true)
            setResults(text ? countries.slice(0, 2) : [])
          }}
        />
      )
    }
    renderWithTheme(<Server />)

    type('x')

    // Not filtered by "x": the server's results as they are.
    expect(listed()).toEqual(['France', 'Germany'])
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('loading with no options yet: a loading status', () => {
    renderWithTheme(<Anchored options={[]} filter={false} loading loadingText='Searching…' />)

    type('fr')

    expect(screen.getByRole('status').textContent).toBe('Searching…')
  })

  it('a long list is virtualized: only the visible rows are rendered', () => {
    const many = Array.from({ length: 2000 }, (_, index) => ({ label: `Item ${index}`, value: String(index) }))
    renderWithTheme(<Anchored options={many} />)

    type('Item')

    const rendered = rows().length
    expect(rendered).toBeGreaterThan(5)
    expect(rendered).toBeLessThan(100)
  })

  it('keeps the chosen label when a server search replaces the options', () => {
    const { rerender } = renderWithTheme(<Anchored options={countries} filter={false} />)
    type('spa')
    fireEvent.click(row('Spain'))

    rerender(<Anchored options={[]} filter={false} />)

    expect(input().value).toBe('Spain')
  })

  it('controlled: shows the label of `value`', () => {
    const { rerender } = renderWithTheme(<Anchored value='de' />)
    expect(input().value).toBe('Germany')

    rerender(<Anchored value={null} />)
    expect(input().value).toBe('')
  })

  it('disabled: no list', () => {
    renderWithTheme(<Anchored disabled />)

    type('fr')

    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('inside a FormField: named by its label, described and marked by its error', () => {
    renderWithTheme(
      <OverlayHost>
        <FormField label='Destination' error='Pick a country'>
          <Combobox options={countries} />
        </FormField>
      </OverlayHost>,
    )

    const field = screen.getByRole('combobox', { name: 'Destination' })
    expect(field.getAttribute('aria-invalid')).toBe('true')
    // iOS and Android read the error as the accessibility hint instead.
    if (isWeb) expect(document.getElementById(field.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Pick a country')
  })

  it('throws without an OverlayHost, like Popover', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderWithTheme(<Combobox label='Country' options={countries} />)).toThrow(/OverlayHost/)
    vi.restoreAllMocks()
  })

  // The open list is a listbox of options on the web. iOS and Android show
  // buttons their screen readers swipe to, which HTML's listbox rules don't
  // describe; there the closed field is checked.
  it.runIf(isWeb)('has no accessibility problems while open', async () => {
    renderWithTheme(<Anchored />)
    type('a')
    await act(async () => {})

    expect(await accessibilityProblems()).toEqual([])
  })

  it.runIf(!isWeb)('has no accessibility problems while closed', async () => {
    renderWithTheme(<Anchored defaultValue='fr' />)
    await act(async () => {})

    expect(await accessibilityProblems()).toEqual([])
  })

  it('inside <Skeleton loading>: a placeholder, no field', () => {
    renderWithTheme(
      <OverlayHost>
        <Skeleton loading>
          <Combobox label='Country' options={countries} />
        </Skeleton>
      </OverlayHost>,
    )

    expect(screen.queryByRole('combobox')).toBeNull()
  })
})
