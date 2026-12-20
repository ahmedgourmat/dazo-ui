import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ToastItem, ToastOptions } from './toast.type'

let nextId = 0

/** The toasts a Toaster shows, and how they come and go, on both platforms. */
export const useToasts = ({
  max,
  exit,
}: {
  max: number
  /** ms of the exit animation, after which a leaving toast is removed. */
  exit: number
}): { items: ToastItem[]; api: { toast: (options: ToastOptions) => string; dismiss: (id?: string) => void } } => {
  const [items, setItems] = useState<ToastItem[]>([])

  const dismiss = useCallback(
    (id?: string) => {
      setItems((current) => current.map((item) => (id === undefined || item.id === id ? { ...item, leaving: true } : item)))
      // Removed once their exit animation has played.
      setTimeout(() => {
        setItems((current) => current.filter((item) => !(item.leaving && (id === undefined || item.id === id))))
      }, exit)
    },
    [exit],
  )

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `toast-${nextId++}`
      setItems((current) => {
        const replaced = current.some((item) => item.id === id)
        const next = replaced
          ? current.map((item) => (item.id === id ? { ...options, id, leaving: false } : item))
          : [...current, { ...options, id, leaving: false }]
        // Over the limit: the oldest showing toasts leave first.
        const showing = next.filter((item) => !item.leaving)
        const extra = new Set(showing.slice(0, Math.max(0, showing.length - max)).map((item) => item.id))
        return next.filter((item) => !extra.has(item.id))
      })
      return id
    },
    [max],
  )

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss])
  return { items, api }
}

/**
 * A toast closes itself after its lifetime, except while `paused` (the pointer
 * is over it or a button in it has focus).
 */
export const useToastLifetime = (item: ToastItem, duration: number, paused: boolean, dismiss: () => void): void => {
  const lifetime = item.duration ?? duration
  useEffect(() => {
    if (paused || item.leaving || !Number.isFinite(lifetime)) return
    const timer = setTimeout(dismiss, lifetime)
    return () => clearTimeout(timer)
  }, [paused, item.leaving, lifetime, dismiss])
}
