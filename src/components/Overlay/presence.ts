import { useEffect, useState } from 'react'

/** Runs `callback` on the next frame; returns its cancellation. */
export const nextFrame = (callback: () => void): (() => void) => {
  if (typeof requestAnimationFrame === 'function') {
    const frame = requestAnimationFrame(callback)
    return () => cancelAnimationFrame(frame)
  }
  const timer = setTimeout(callback, 16)
  return () => clearTimeout(timer)
}

/**
 * Keeps an overlay mounted while it animates out.
 * - mounted: render the overlay at all. True whenever `open` is, and for
 *   `duration` ms after it closes.
 * - visible: draw it in its open state. False on the first frame after
 *   opening (so it can animate in) and as soon as it starts closing.
 *
 * No state is set during render: `mounted` follows `open` directly, and the
 * "still closing" flag is only ever set from a frame or timer callback.
 */
export const usePresence = (open: boolean, duration: number): { mounted: boolean; visible: boolean } => {
  // Whether it has been shown since it last finished closing: keeps it mounted while closing.
  const [shown, setShown] = useState(open)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (open) {
      return nextFrame(() => {
        setShown(true)
        setEntered(true)
      })
    }
    const timer = setTimeout(() => {
      setShown(false)
      setEntered(false)
    }, duration)
    return () => clearTimeout(timer)
  }, [open, duration])

  return { mounted: open || shown, visible: open && entered }
}
