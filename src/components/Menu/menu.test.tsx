import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, ThemeProvider } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { OverlayHost } from '../Overlay'
import { Menu } from './index'

const Actions = ({ onRename = () => {}, onDelete = () => {}, onPin = () => {} }) => (
  <OverlayHost>
    <Menu trigger={<Button label='More' />} accessibilityLabel='Project actions' testID='menu'>
      <Menu.Item label='Rename' shortcut='F2' onSelect={onRename} />
      <Menu.Item label='Duplicate' />
      <Menu.Item label='Archive' disabled />
      <Menu.Item label='Pin' closeOnSelect={false} onSelect={onPin} />
      <Menu.Separator />
      <Menu.Item label='Delete' tone='danger' onSelect={onDelete} />
    </Menu>
    <Button label='Other button' />
  </OverlayHost>
)
const more = () => screen.getByRole('button', { name: 'More' })
const item = (name: string) => screen.getByRole('menuitem', { name })

describe('Menu', () => {
  it('throws a clear error outside an OverlayHost', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Menu trigger={<Button label='More' />} defaultOpen>
            <Menu.Item label='Rename' />
          </Menu>
        </ThemeProvider>,
      ),
    ).toThrow(/<Menu> must be inside an <OverlayHost>/)
    quiet.mockRestore()
  })

  it('Menu.Item throws outside a Menu', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderWithTheme(<Menu.Item label='Rename' />)).toThrow(/<Menu.Item> must be inside a <Menu>/)
    quiet.mockRestore()
  })

  it('the trigger says it opens a menu, and whether it is open', () => {
    renderWithTheme(<Actions />)
    expect(more().getAttribute('aria-haspopup')).toBe('menu')
    expect(more().getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(more())

    expect(more().getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('menu', { name: 'Project actions' })
    expect(more().getAttribute('aria-controls')).toBe(menu.id)
  })

  it('shows its items, a separator, and the disabled item as disabled', () => {
    renderWithTheme(<Actions />)
    fireEvent.click(more())

    expect(screen.getAllByRole('menuitem').map((element) => element.textContent)).toEqual([
      'RenameF2',
      'Duplicate',
      'Archive',
      'Pin',
      'Delete',
    ])
    expect(screen.getByRole('separator')).toBeTruthy()
    expect(item('Archive').getAttribute('aria-disabled')).toBe('true')
  })

  it('choosing an item calls onSelect and closes the menu', async () => {
    const onDelete = vi.fn()
    renderWithTheme(<Actions onDelete={onDelete} />)
    fireEvent.click(more())

    fireEvent.click(item('Delete'))

    expect(onDelete).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })

  it('closeOnSelect={false} keeps it open; a disabled item does nothing', () => {
    const onPin = vi.fn()
    renderWithTheme(<Actions onPin={onPin} />)
    fireEvent.click(more())

    fireEvent.click(item('Pin'))
    fireEvent.click(item('Archive'))

    expect(onPin).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('menu')).toBeTruthy()
  })

  it('passes the accessibility checks while open', async () => {
    renderWithTheme(<Actions />)
    fireEvent.click(more())

    expect(await accessibilityProblems()).toEqual([])
  })

  describe('web only: keyboard and focus', () => {
    beforeEach(({ task, skip }) => {
      if (task.file.projectName !== 'web') skip()
    })
    const focused = () => document.activeElement as HTMLElement
    const press = (key: string) => fireEvent.keyDown(focused(), { key })
    const openWithKeyboard = async () => {
      more().focus()
      fireEvent.click(more())
      await waitFor(() => expect(focused()).toBe(item('Rename')))
    }

    it('focus moves to the first item; arrows skip the disabled one and wrap', async () => {
      renderWithTheme(<Actions />)
      await openWithKeyboard()

      press('ArrowDown')
      expect(focused()).toBe(item('Duplicate'))
      press('ArrowDown') // Archive is disabled
      expect(focused()).toBe(item('Pin'))
      press('End')
      expect(focused()).toBe(item('Delete'))
      press('ArrowDown')
      expect(focused()).toBe(item('Rename'))
      press('ArrowUp')
      expect(focused()).toBe(item('Delete'))
    })

    it('typing a letter moves to the item that starts with it', async () => {
      renderWithTheme(<Actions />)
      await openWithKeyboard()

      press('d')
      expect(focused()).toBe(item('Duplicate'))
      press('d')
      expect(focused()).toBe(item('Delete'))
    })

    it('Space chooses the focused item, and focus goes back to the trigger', async () => {
      const onRename = vi.fn()
      renderWithTheme(<Actions onRename={onRename} />)
      await openWithKeyboard()

      press(' ')

      expect(onRename).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(focused()).toBe(more()))
    })

    it('Escape closes it and focus goes back to the trigger', async () => {
      renderWithTheme(<Actions />)
      await openWithKeyboard()

      press('Escape')

      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
      expect(focused()).toBe(more())
    })

    it('Tab out of it closes it', async () => {
      renderWithTheme(<Actions />)
      await openWithKeyboard()

      fireEvent.focusOut(item('Rename'), { relatedTarget: screen.getByRole('button', { name: 'Other button' }) })

      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    })
  })
})
