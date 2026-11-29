import type { ReactNode, ReactPortal } from 'react'
import { createPortal } from 'react-dom'
import { useOverlayHost } from './overlay.context'

export interface PortalProps {
  /** Rendered in the nearest OverlayHost's layer, above its content. */
  children: ReactNode
}

/**
 * Web: a real React portal into the nearest OverlayHost's layer, so every
 * context (theme, router, data clients…) reaches the content.
 */
export const Portal = ({ children }: PortalProps): ReactPortal | null => {
  const host = useOverlayHost('Portal')
  // react-native-web gives the layer View's DOM element as its ref.
  return host.layer ? createPortal(children, host.layer as Parameters<typeof createPortal>[1]) : null
}
