'use client'

import { createContext, useContext, type Context, type ReactNode } from 'react'

/** One portal's content, read by the host's layer on iOS and Android. */
export type PortalStore = {
  id: number
  get: () => ReactNode
  set: (node: ReactNode) => void
  subscribe: (listener: () => void) => () => void
}

export type OverlayHostState = {
  /** Web: the DOM element of the layer that overlays are portalled into (null until mounted). */
  layer: unknown
  /** iOS and Android: adds a portal's content to the layer. Returns its removal. */
  mount: (store: PortalStore) => () => void
  /** Marks a modal overlay open or closed; while any is open, the content behind is hidden. */
  setModal: (id: string, open: boolean) => void
}

export const OverlayHostContext: Context<OverlayHostState | null> = createContext<OverlayHostState | null>(null)

/**
 * The nearest OverlayHost. Overlays need one: there is no fallback, so this
 * throws an error that says how to add it.
 */
export const useOverlayHost = (component: string): OverlayHostState => {
  const host = useContext(OverlayHostContext)
  if (!host) {
    throw new Error(
      `dazo-ui: <${component}> must be inside an <OverlayHost>. Wrap the screen or page that shows it, ` +
        'e.g. <OverlayHost>…your screen…</OverlayHost>. Overlays render above the content of the nearest OverlayHost.',
    )
  }
  return host
}

let nextId = 0

/** A tiny store for one portal's content: the host renders it, the portal updates it. */
export const createPortalStore = (): PortalStore => {
  let node: ReactNode = null
  const listeners = new Set<() => void>()
  return {
    id: nextId++,
    get: () => node,
    set: (next) => {
      node = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
