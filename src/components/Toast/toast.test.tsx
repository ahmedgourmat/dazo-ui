import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button, ThemeProvider } from '../../index'
import { accessibilityProblems, renderWithTheme } from '../../test/utils'
import { Toaster, useToast, type ToastApi, type ToastOptions } from './index'

/** Gives the test the Toaster's API, captured after render. */
const captured: { api: ToastApi | null } = { api: null }
const Grab = () => {
  const api = useToast()
  useEffect(() => {
    captured.api = api
  })
  return null
}
const api = () => captured.api as ToastApi

/** A button that shows the given toast, like an app's Save button would. */
const Trigger = ({ label = 'Show', options }: { label?: string; options: ToastOptions }) => {
  const { toast } = useToast()
  return <Button label={label} onPress={() => toast(options)} />
}

const show = (label = 'Show') => fireEvent.click(screen.getByRole('button', { name: label }))

describe('Toast', () => {
  it('useToast() throws a clear error outside a Toaster', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <ThemeProvider colorScheme='light'>
          <Trigger options={{ title: 'Saved' }} />
        </ThemeProvider>,
      ),
    ).toThrow(/useToast\(\) must be used inside a <Toaster>/)
    quiet.mockRestore()
  })

  it('shows the Toaster’s content, and a toast above it with its title and description', () => {
    renderWithTheme(
      <Toaster>
        <Trigger options={{ title: 'Saved', description: 'Your changes are live.', tone: 'success' }} />
      </Toaster>,
    )
    show()

    const toast = screen.getByRole('status')
    expect(toast.textContent).toContain('Saved')
    expect(toast.textContent).toContain('Your changes are live.')
  })

  it('danger toasts are alerts, which screen readers announce at once', () => {
    renderWithTheme(
      <Toaster>
        <Trigger options={{ title: "Couldn't connect", tone: 'danger' }} />
      </Toaster>,
    )
    show()

    expect(screen.getByRole('alert').textContent).toContain("Couldn't connect")
  })

  it('the toast area is a live region that exists before any toast', () => {
    renderWithTheme(
      <Toaster>
        <Trigger options={{ title: 'Saved' }} />
      </Toaster>,
    )

    expect(document.querySelector('[aria-live="polite"]')).toBeTruthy()
  })

  it('closes itself after its duration, and stays with duration Infinity', async () => {
    renderWithTheme(
      <Toaster duration={50}>
        <Trigger label='Show short' options={{ title: 'Short-lived' }} />
        <Trigger label='Show sticky' options={{ title: 'Sticky', duration: Infinity }} />
      </Toaster>,
    )
    show('Show short')
    show('Show sticky')

    await waitFor(() => expect(screen.queryByText('Short-lived')).toBeNull())
    expect(screen.getByText('Sticky')).toBeTruthy()
  })

  it('the dismiss button closes it', async () => {
    renderWithTheme(
      <Toaster>
        <Trigger options={{ title: 'Saved', duration: Infinity }} />
      </Toaster>,
    )
    show()

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))

    await waitFor(() => expect(screen.queryByText('Saved')).toBeNull())
  })

  it('the action runs and closes the toast', async () => {
    const undo = vi.fn()
    renderWithTheme(
      <Toaster>
        <Trigger options={{ title: 'Deleted', action: { label: 'Undo', onPress: undo }, duration: Infinity }} />
      </Toaster>,
    )
    show()

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))

    expect(undo).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByText('Deleted')).toBeNull())
  })

  it('shows at most `max`; the oldest leave first', () => {
    renderWithTheme(
      <Toaster max={2}>
        <Grab />
      </Toaster>,
    )

    act(() => {
      api().toast({ title: 'One', duration: Infinity })
      api().toast({ title: 'Two', duration: Infinity })
      api().toast({ title: 'Three', duration: Infinity })
    })

    expect(screen.queryByText('One')).toBeNull()
    expect(screen.getByText('Two')).toBeTruthy()
    expect(screen.getByText('Three')).toBeTruthy()
  })

  it('a toast with the same id replaces the one showing', () => {
    renderWithTheme(
      <Toaster>
        <Grab />
      </Toaster>,
    )

    act(() => {
      api().toast({ id: 'upload', title: 'Uploading…', duration: Infinity })
    })
    act(() => {
      api().toast({ id: 'upload', title: 'Uploaded', tone: 'success', duration: Infinity })
    })

    expect(screen.queryByText('Uploading…')).toBeNull()
    expect(screen.getAllByText('Uploaded')).toHaveLength(1)
  })

  it('dismiss() without an id closes every toast', async () => {
    renderWithTheme(
      <Toaster>
        <Grab />
      </Toaster>,
    )
    act(() => {
      api().toast({ title: 'A', duration: Infinity })
      api().toast({ title: 'B', duration: Infinity })
    })

    act(() => api().dismiss())

    await waitFor(() => expect(screen.queryByText('A')).toBeNull())
    expect(screen.queryByText('B')).toBeNull()
  })

  it('passes the accessibility checks with toasts showing', async () => {
    renderWithTheme(
      <Toaster>
        <Trigger label='Info' options={{ title: 'Heads up', description: 'Maintenance tonight', tone: 'info', duration: Infinity }} />
        <Trigger label='Error' options={{ title: 'Failed', tone: 'danger', action: { label: 'Retry', onPress: () => {} }, duration: Infinity }} />
      </Toaster>,
    )
    show('Info')
    show('Error')

    expect(await accessibilityProblems()).toEqual([])
  })
})
