import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, Text } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { Accordion, type AccordionProps } from './index'

const Faq = (props: Partial<AccordionProps>) => (
  <Accordion {...(props as AccordionProps)}>
    <Accordion.Item value='shipping' title='Shipping' description='Times and costs'>
      <Text>Ships in 2 days.</Text>
      <Button label='Track an order' />
    </Accordion.Item>
    <Accordion.Item value='returns' title='Returns'>
      <Text>30 days to return.</Text>
    </Accordion.Item>
    <Accordion.Item value='legacy' title='Legacy plans' disabled>
      <Text>No longer sold.</Text>
    </Accordion.Item>
  </Accordion>
)
const header = (name: RegExp | string) => screen.getByRole('button', { name })
const expanded = () =>
  screen
    .getAllByRole('button', { name: /Shipping|Returns|Legacy/ })
    .map((element) => element.getAttribute('aria-expanded'))

describe('Accordion', () => {
  it('headers are buttons inside headings, pointing to their content', () => {
    renderWithTheme(<Faq defaultValue='shipping' />)

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    const region = screen.getByRole('region', { name: /Shipping/ })
    expect(header(/Shipping/).getAttribute('aria-controls')).toBe(region.id)
    expect(region.textContent).toContain('Ships in 2 days.')
  })

  it('headingLevel sets the heading level', () => {
    renderWithTheme(<Faq headingLevel={2} />)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('closed content is hidden from screen readers (and its buttons from Tab)', () => {
    renderWithTheme(<Faq defaultValue='shipping' />)

    expect(screen.queryByRole('region', { name: /Returns/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Track an order' })).toBeTruthy()

    fireEvent.click(header('Returns'))

    expect(screen.queryByRole('button', { name: 'Track an order' })).toBeNull()
  })

  it('single (default): opening one closes the other; the open one stays open', () => {
    const onChange = vi.fn()
    renderWithTheme(<Faq defaultValue='shipping' onChange={onChange} />)

    fireEvent.click(header('Returns'))
    expect(expanded()).toEqual(['false', 'true', 'false'])

    fireEvent.click(header('Returns')) // not collapsible: stays open
    expect(expanded()).toEqual(['false', 'true', 'false'])
    expect(onChange.mock.calls).toEqual([['returns']])
  })

  it('single + collapsible: the open one closes', () => {
    const onChange = vi.fn()
    renderWithTheme(<Faq defaultValue='shipping' collapsible onChange={onChange} />)

    fireEvent.click(header(/Shipping/))

    expect(expanded()).toEqual(['false', 'false', 'false'])
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('multiple: each item opens and closes on its own', () => {
    const onChange = vi.fn()
    renderWithTheme(<Faq type='multiple' defaultValue={['shipping']} onChange={onChange} />)

    fireEvent.click(header('Returns'))
    expect(expanded()).toEqual(['true', 'true', 'false'])
    fireEvent.click(header(/Shipping/))
    expect(expanded()).toEqual(['false', 'true', 'false'])
    expect(onChange.mock.calls).toEqual([[['shipping', 'returns']], [['returns']]])
  })

  it('controlled: shows `value` and only reports presses', () => {
    const onChange = vi.fn()
    renderWithTheme(<Faq value='returns' onChange={onChange} />)

    fireEvent.click(header(/Shipping/))

    expect(onChange).toHaveBeenCalledWith('shipping')
    expect(expanded()).toEqual(['false', 'true', 'false'])
  })

  it('a disabled item does not open', () => {
    renderWithTheme(<Faq />)
    fireEvent.click(header('Legacy plans'))
    expect(expanded()).toEqual(['false', 'false', 'false'])
  })

  it('passes the accessibility checks', async () => {
    renderWithTheme(<Faq defaultValue='shipping' />)
    expect(await accessibilityProblems()).toEqual([])
  })

  describe('web only', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    it('closed content is visibility: hidden, so Tab skips its controls', () => {
      renderWithTheme(<Faq defaultValue='returns' />)
      const closed = document.getElementById(header(/Shipping/).getAttribute('aria-controls') as string) as HTMLElement
      expect(getComputedStyle(closed).visibility).toBe('hidden')
    })
  })
})
