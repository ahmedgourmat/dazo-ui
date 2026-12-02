import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { act, fireEvent, screen } from '@testing-library/react-native'
import { Button, Menu, OverlayHost, Popover, Select, Text, Tooltip } from 'dazo-ui'
import { BackHandler } from 'react-native'
import { renderWithTheme } from './utils'

// Popover and the anchored Select on iOS and Android: drawn in the host's
// layer, closed by Back or by a tap outside (which goes no further).

type BackListener = () => boolean | null | undefined

const backButton = () => {
  const listeners: BackListener[] = []
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener as BackListener)
    return { remove: () => listeners.splice(listeners.indexOf(listener as BackListener), 1) }
  })
  return {
    press: () => {
      for (let index = listeners.length - 1; index >= 0; index--) {
        if (listeners[index]()) return true
      }
      return false
    },
  }
}

afterEach(() => {
  jest.restoreAllMocks()
})

const SharePopover = ({ onOther = () => {} }: { onOther?: () => void }) => (
  <OverlayHost>
    <Popover trigger={<Button label='Share' />} accessibilityLabel='Share options' testID='share'>
      <Text>Copy link</Text>
    </Popover>
    <Button label='Other' onPress={onOther} />
  </OverlayHost>
)

describe('Popover (iOS and Android)', () => {
  it('opens in the host from its trigger, and says it is expanded', async () => {
    await renderWithTheme(<SharePopover />)
    expect(screen.queryByText('Copy link')).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Share' }))

    expect(screen.getByText('Copy link')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Share' })).toBeExpanded()
  })

  it('Back closes it', async () => {
    const back = backButton()
    await renderWithTheme(<SharePopover />)
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }))

    let handled = false
    await act(async () => {
      handled = back.press()
    })
    expect(handled).toBe(true)

    expect(screen.getByRole('button', { name: 'Share' })).toBeCollapsed()
  })

  it('a tap outside closes it without pressing what is under it', async () => {
    const onOther = jest.fn()
    await renderWithTheme(<SharePopover onOther={onOther} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }))

    await fireEvent.press(screen.getByTestId('share-backdrop'))

    expect(onOther).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Share' })).toBeCollapsed()
  })

  it('throws a clear error without an OverlayHost', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    await expect(
      renderWithTheme(
        <Popover trigger={<Button label='Share' />} defaultOpen>
          <Text>Hi</Text>
        </Popover>,
      ),
    ).rejects.toThrow(/<Popover> must be inside an <OverlayHost>/)
  })
})

describe('Select (iOS and Android)', () => {
  const options = [
    { label: 'Starter', value: 'starter' },
    { label: 'Pro', value: 'pro' },
  ]

  it('inside an OverlayHost: opens in the host, picks, and Back closes it', async () => {
    const back = backButton()
    const onChange = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <Select label='Plan' options={options} onChange={onChange} />
      </OverlayHost>,
    )

    await fireEvent.press(screen.getByRole('button', { name: /Plan/ }))
    expect(screen.getByRole('radio', { name: 'Starter' })).toBeTruthy()
    let handled = false
    await act(async () => {
      handled = back.press()
    })
    expect(handled).toBe(true)
    expect(screen.getByRole('button', { name: /Plan/ })).toBeCollapsed()

    await fireEvent.press(screen.getByRole('button', { name: /Plan/ }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Pro' }))
    expect(onChange).toHaveBeenCalledWith('pro')
  })

  it('without an OverlayHost: still works, in a Modal', async () => {
    const onChange = jest.fn()
    await renderWithTheme(<Select label='Plan' options={options} onChange={onChange} />)

    await fireEvent.press(screen.getByRole('button', { name: /Plan/ }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Pro' }))

    expect(onChange).toHaveBeenCalledWith('pro')
  })
})

describe('Menu (iOS and Android)', () => {
  it('opens from its trigger, runs an item and closes; Back closes it', async () => {
    const back = backButton()
    const onRename = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <Menu trigger={<Button label='More' />}>
          <Menu.Item label='Rename' onSelect={onRename} />
          <Menu.Separator />
          <Menu.Item label='Delete' tone='danger' />
        </Menu>
      </OverlayHost>,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'More' }))
    await fireEvent.press(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'More' })).toBeCollapsed()

    await fireEvent.press(screen.getByRole('button', { name: 'More' }))
    await act(async () => {
      back.press()
    })
    expect(screen.getByRole('button', { name: 'More' })).toBeCollapsed()
  })
})

describe('Tooltip (iOS and Android)', () => {
  it('screen readers hear its text as the trigger’s hint', async () => {
    await renderWithTheme(
      <OverlayHost>
        <Tooltip content='Copy link'>
          <Button label='Copy' />
        </Tooltip>
      </OverlayHost>,
    )
    expect(screen.getByRole('button', { name: 'Copy' }).props.accessibilityHint).toBe('Copy link')
  })

  it('a long press shows it for a moment, without pressing the button', async () => {
    jest.useFakeTimers()
    const onPress = jest.fn()
    await renderWithTheme(
      <OverlayHost>
        <Tooltip content='Copy link'>
          <Button label='Copy' onPress={onPress} />
        </Tooltip>
      </OverlayHost>,
    )

    await fireEvent(screen.getByRole('button', { name: 'Copy' }), 'longPress')
    expect(screen.getByText('Copy link')).toBeTruthy()
    expect(onPress).not.toHaveBeenCalled()

    await act(async () => {
      jest.advanceTimersByTime(1500) // it hides…
    })
    await act(async () => {
      jest.advanceTimersByTime(500) // …and fades out
    })
    expect(screen.queryByText('Copy link')).toBeNull()
    jest.useRealTimers()
  })
})
