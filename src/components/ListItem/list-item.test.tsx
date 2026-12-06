import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Avatar, Switch } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { Skeleton } from '../Skeleton'
import { ListGroup, ListItem } from './index'

describe('ListItem', () => {
  it('shows its title, description and trailing text', () => {
    renderWithTheme(<ListItem title='Language' description='Used across the app' trailing='English' />)

    expect(screen.getByText('Language')).toBeTruthy()
    expect(screen.getByText('Used across the app')).toBeTruthy()
    expect(screen.getByText('English')).toBeTruthy()
  })

  it('without onPress or href it is not a button: a Switch in it stays its own control', () => {
    const onChange = vi.fn()
    renderWithTheme(<ListItem title='Notifications' trailing={<Switch accessibilityLabel='Notifications' onChange={onChange} />} />)

    expect(screen.queryByRole('button')).toBeNull()
    fireEvent.click(screen.getByRole('switch', { name: 'Notifications' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('with onPress: a button named by its text, pressed once', () => {
    const onPress = vi.fn()
    renderWithTheme(<ListItem title='Profile' description='Name, photo' trailing='chevron' onPress={onPress} />)

    // The chevron is decoration: not part of the name.
    fireEvent.click(screen.getByRole('button', { name: 'Profile Name, photo' }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('disabled: not pressed', () => {
    const onPress = vi.fn()
    renderWithTheme(<ListItem title='Billing' onPress={onPress} disabled />)

    fireEvent.click(screen.getByRole('button', { name: 'Billing' }))

    expect(onPress).not.toHaveBeenCalled()
  })

  it('in a loading Skeleton, draws placeholders instead of the text', () => {
    renderWithTheme(
      <Skeleton loading>
        <ListItem title='Ada Lovelace' description='Admin' leading={<Avatar name='Ada Lovelace' />} />
      </Skeleton>,
    )
    expect(screen.queryByText('Ada Lovelace')).toBeNull()
  })

  describe('web only: links', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })

    it('with href: a real link, with its target and rel', () => {
      renderWithTheme(
        <ListItem title='Docs' href='https://example.com/docs' hrefAttrs={{ target: '_blank', rel: 'noopener' }} trailing='chevron' />,
      )
      const link = screen.getByRole('link', { name: 'Docs' }) as HTMLAnchorElement

      expect(link.tagName).toBe('A')
      expect(link.getAttribute('href')).toBe('https://example.com/docs')
      expect(link.getAttribute('target')).toBe('_blank')
    })

    it('selected: marks the current page', () => {
      renderWithTheme(<ListItem title='Settings' href='/settings' selected />)
      expect(screen.getByRole('link', { name: 'Settings' }).getAttribute('aria-current')).toBe('page')
    })
  })
})

describe('ListGroup', () => {
  const Settings = () => (
    <ListGroup title='Account' footer='Changes apply to every device.'>
      <ListItem title='Profile' trailing='chevron' onPress={() => {}} />
      <ListItem title='Email' trailing='ada@example.com' />
      <ListItem title='Password' trailing='chevron' onPress={() => {}} />
    </ListGroup>
  )

  it('a group named by its title, with its items and footer', () => {
    renderWithTheme(<Settings />)

    const group = screen.getByRole('group', { name: 'Account' })
    expect(group.textContent).toContain('Profile')
    expect(group.textContent).toContain('Password')
    expect(screen.getByText('Changes apply to every device.')).toBeTruthy()
  })

  it('passes the accessibility checks', async () => {
    renderWithTheme(<Settings />)
    expect(await accessibilityProblems()).toEqual([])
  })
})
