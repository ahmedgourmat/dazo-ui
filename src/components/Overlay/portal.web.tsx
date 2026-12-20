'use client'

import { useContext, type ReactNode, type ReactPortal } from 'react'
import { createPortal } from 'react-dom'
import { ThemeScopeContext } from '../../providers/Theme/Theme.scope'
import { useOverlayHost } from './overlay.context'

export interface PortalProps {
  /** Rendered in the nearest OverlayHost's layer, above its content. */
  children: ReactNode
}

// Adds no box: the content lays out in the layer as if it were there itself.
const SCOPE = { display: 'contents' } as const

/**
 * A real React portal into the nearest OverlayHost's layer, so every context
 * (theme, router, data clients…) reaches the content. It keeps the CSS
 * variables of the ThemeProvider around the Portal, which may differ from
 * the one around the OverlayHost (another accent, a forced dark mode).
 */
export const Portal = ({ children }: PortalProps): ReactPortal | null => {
  const host = useOverlayHost('Portal')
  const scope = useContext(ThemeScopeContext)
  if (!(host.layer instanceof Element)) return null
  return createPortal(
    scope ? <div data-dz-theme={scope} style={SCOPE}>{children}</div> : children,
    host.layer,
  )
}
