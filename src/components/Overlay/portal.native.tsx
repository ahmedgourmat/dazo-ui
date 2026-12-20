import { useLayoutEffect, useState, type ReactNode } from 'react'
import { ThemeContext } from '../../providers/Theme/Theme.context'
import { useTheme } from '../../providers'
import { createPortalStore, useOverlayHost } from './overlay.context'

export interface PortalProps {
  /** Rendered in the nearest OverlayHost's layer, above its content. */
  children: ReactNode
}

/**
 * Hands its content to the nearest OverlayHost, which draws
 * it in its layer. The content renders there, not here, so the theme is passed
 * along; other contexts reach it when the OverlayHost is inside their providers.
 * The web uses a real React portal (portal.web.tsx).
 */
export const Portal = ({ children }: PortalProps): null => {
  const host = useOverlayHost('Portal')
  const theme = useTheme()
  const [store] = useState(createPortalStore)

  // After every render: only this portal's outlet updates, not the host's content.
  useLayoutEffect(() => {
    store.set(<ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>)
  })
  useLayoutEffect(() => host.mount(store), [host, store])

  return null
}
