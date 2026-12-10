import type { ReactNode } from 'react'
import type { Tone } from '../../styles/color'
import type { DazoStyleProp, DazoViewStyle } from '../../styles/style.types'

export interface ToasterProps {
  /**
   * The part of the app that can show toasts: a screen, or the whole app.
   * Toasts show above this content and go away with it, so a Toaster around
   * one screen loses its toasts when you navigate away.
   */
  children: ReactNode
  /** Where toasts appear. Default bottom. */
  placement?: 'top' | 'bottom'
  /** Most toasts shown at once; older ones leave first. Default 3. */
  max?: number
  /** Default time before a toast closes itself, in ms. Default 5000. */
  duration?: number
  /** Distance from the top or bottom edge, in px, e.g. to clear a tab bar or the safe area. Default 16. */
  offset?: number
  style?: DazoStyleProp<DazoViewStyle>
  testID?: string
}

export type ToastOptions = {
  /** What happened, in a few words. */
  title: string
  description?: string
  /** neutral · info · success · warning · danger. Default neutral. Danger toasts interrupt screen readers. */
  tone?: Tone
  /** One button, e.g. Undo or Retry. Pressing it also closes the toast. */
  action?: { label: string; onPress: () => void }
  /** ms before it closes itself; Infinity keeps it until dismissed. Default: the Toaster's duration. */
  duration?: number
  /** Reuse an id to replace a toast that is still showing (e.g. "Uploading…" → "Uploaded"). */
  id?: string
}

export type ToastApi = {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string
  /** Closes one toast, or every toast without an id. */
  dismiss: (id?: string) => void
}

/** A toast in the Toaster's list. */
export type ToastItem = ToastOptions & { id: string; leaving: boolean }

