'use client'

import { createContext, useContext, type Context } from 'react'
import type { ToastApi } from './toast.type'

export const ToastContext: Context<ToastApi | null> = createContext<ToastApi | null>(null)

/**
 * Shows toasts in the nearest <Toaster>. Toasts live inside their Toaster:
 * there is no global one, so this throws when there is no Toaster above.
 */
export const useToast = (): ToastApi => {
  const api = useContext(ToastContext)
  if (!api) {
    throw new Error(
      'dazo-ui: useToast() must be used inside a <Toaster>. Wrap the screen or the app whose toasts you want to show: ' +
        '<Toaster>…</Toaster>. Toasts show above the Toaster\'s content and go away with it.',
    )
  }
  return api
}
