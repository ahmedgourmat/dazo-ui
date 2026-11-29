import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePresence } from './presence'

// Regression: an overlay that started closed and was opened with a press
// flashed "mounted" for one render, then stayed unmounted (the old version
// set state during render). Opening and closing must be stable.
describe('usePresence', () => {
  it('stays mounted from the moment it opens, then becomes visible on the next frame', async () => {
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 50), { initialProps: { open: false } })
    expect(result.current).toEqual({ mounted: false, visible: false })

    rerender({ open: true })
    expect(result.current.mounted).toBe(true)
    await waitFor(() => expect(result.current).toEqual({ mounted: true, visible: true }))

    // And it stays so.
    await new Promise((resolve) => setTimeout(resolve, 120))
    expect(result.current).toEqual({ mounted: true, visible: true })
  })

  it('stays mounted while it animates out, then unmounts', async () => {
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 50), { initialProps: { open: true } })
    await waitFor(() => expect(result.current.visible).toBe(true))

    rerender({ open: false })
    expect(result.current).toEqual({ mounted: true, visible: false })
    await waitFor(() => expect(result.current.mounted).toBe(false))
  })

  it('can open again after closing', async () => {
    const { result, rerender } = renderHook(({ open }) => usePresence(open, 30), { initialProps: { open: false } })
    for (let round = 0; round < 3; round++) {
      rerender({ open: true })
      await waitFor(() => expect(result.current).toEqual({ mounted: true, visible: true }))
      rerender({ open: false })
      await waitFor(() => expect(result.current.mounted).toBe(false))
    }
  })
})
