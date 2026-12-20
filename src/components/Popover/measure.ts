import { inWindow } from './in-window'
import type { Rect, Size } from './position'

export { inWindow }

/**
 * Where `node` (the trigger) is, relative to `layer` (the OverlayHost's layer),
 * the layer's size, and the layer's top edge in the window. Null when either isn't mounted.
 */
export const measureRelative = async (
  node: unknown,
  layer: unknown,
): Promise<{ anchor: Rect; host: Size; top: number } | null> => {
  const [anchor, host] = await Promise.all([inWindow(node), inWindow(layer)])
  if (!anchor || !host) return null
  return {
    anchor: { x: anchor.x - host.x, y: anchor.y - host.y, width: anchor.width, height: anchor.height },
    host: { width: host.width, height: host.height },
    top: host.y,
  }
}
