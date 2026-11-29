import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { act, fireEvent, screen } from '@testing-library/react-native'
import { Alert, Button, Dialog, OverlayHost, Sheet, Text, Toaster, useToast } from 'dazo-ui'
import { useState } from 'react'
import { AccessibilityInfo, Animated, BackHandler } from 'react-native'
import { renderWithTheme } from './utils'

// The overlay code paths that only exist on iOS and Android: the host draws
// portal content itself (no DOM portal), Back closes the top overlay, opening
// is announced, and animations run with Animated on the native thread.

type BackListener = () => boolean | null | undefined

/** Captures Back listeners; pressing Back calls the most recent first, as Android does. */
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

const Screen = ({ children }: { children: (open: boolean, setOpen: (open: boolean) => void) => React.ReactNode }) => {
  const [open, setOpen] = useState(false)
  return (
    <OverlayHost testID='host'>
      <Text>Screen content</Text>
      <Button label='Open' onPress={() => setOpen(true)} />
      {children(open, setOpen)}
    </OverlayHost>
  )
}

describe('OverlayHost and Portal (iOS and Android)', () => {
  it('draws a Dialog in the host, with the theme, and hides the screen behind it', async () => {
    await renderWithTheme(
      <Screen>{(open, setOpen) => <Dialog open={open} onOpenChange={setOpen} title='Delete project?' description='This cannot be undone.' />}</Screen>,
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByText('Delete project?')).toBeTruthy()
    // TalkBack and VoiceOver can't reach the screen behind the dialog…
    expect(screen.queryByText('Screen content')).toBeNull()
    // …although it is still drawn.
    expect(screen.getByText('Screen content', { includeHiddenElements: true })).toBeTruthy()
  })

  it('throws a clear error without an OverlayHost', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    await expect(renderWithTheme(<Dialog open onOpenChange={() => {}} title='Hi' />)).rejects.toThrow(
      /<Dialog> must be inside an <OverlayHost>/,
    )
  })
})

describe('Back closes the top overlay only', () => {
  it('closes the Sheet opened from a Dialog, then the Dialog', async () => {
    const back = backButton()
    const Stacked = () => {
      const [dialog, setDialog] = useState(true)
      const [sheet, setSheet] = useState(true)
      return (
        <OverlayHost>
          <Dialog open={dialog} onOpenChange={setDialog} title='Settings' />
          <Sheet open={sheet} onOpenChange={setSheet} title='Pick a color' />
        </OverlayHost>
      )
    }
    await renderWithTheme(<Stacked />)

    await act(async () => {
      back.press()
    })
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
    expect(screen.queryByText('Pick a color')).toBeNull()
    expect(screen.getByText('Settings')).toBeTruthy()

    await act(async () => {
      back.press()
    })
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
    expect(screen.queryByText('Settings')).toBeNull()
  })
})

describe('announcements and animations', () => {
  it('announces a Dialog when it opens', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {})
    await renderWithTheme(
      <Screen>{(open, setOpen) => <Dialog open={open} onOpenChange={setOpen} title='Delete project?' description='This cannot be undone.' />}</Screen>,
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Open' }))

    expect(announce).toHaveBeenCalledWith('Delete project?. This cannot be undone.')
  })

  it('announces a toast', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {})
    const Save = () => {
      const { toast } = useToast()
      return <Button label='Save' onPress={() => toast({ title: 'Saved', duration: Infinity })} />
    }
    await renderWithTheme(
      <Toaster>
        <Save />
      </Toaster>,
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByText('Saved')).toBeTruthy()
    expect(announce).toHaveBeenCalledWith('Saved')
  })

  it('opens overlays with Animated on the native thread', async () => {
    const timing = jest.spyOn(Animated, 'timing')
    await renderWithTheme(
      <Screen>{(open, setOpen) => <Sheet open={open} onOpenChange={setOpen} title='Filters' />}</Screen>,
    )
    timing.mockClear()
    await fireEvent.press(screen.getByRole('button', { name: 'Open' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))

    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, useNativeDriver: true }))
  })
})

describe('Alert', () => {
  it('is a live region: assertive for danger (TalkBack reads it when it appears), polite otherwise', async () => {
    await renderWithTheme(
      <>
        <Alert title='Payment failed' tone='danger' />
        <Alert title='Saved as draft' tone='info' />
      </>,
    )

    // The live region is on the alert's box, around its title.
    type Node = { props: Record<string, unknown>; parent: Node | null }
    const liveRegionOf = (title: string) => {
      let element = screen.getByText(title) as unknown as Node | null
      while (element && element.props.accessibilityLiveRegion === undefined) element = element.parent
      return element?.props.accessibilityLiveRegion
    }
    expect(liveRegionOf('Payment failed')).toBe('assertive')
    expect(liveRegionOf('Saved as draft')).toBe('polite')
  })
})
