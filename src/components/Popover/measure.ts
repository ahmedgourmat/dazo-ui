import type { Rect, Size } from './position'

type Measurable = {
  measureInWindow?: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

/** Where `node` is in the window, or null when it can't be measured. */
export const inWindow = (node: unknown): Promise<Rect | null> =>
  new Promise((resolve) => {
    const measurable = node as Measurable | null
    if (!measurable?.measureInWindow) {
      resolve(null)
      return
    }
    measurable.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }))
  })

/**
 * Where `node` (the trigger) is, relative to `layer` (the OverlayHost's layer),
 * and the layer's size. Both React Native and react-native-web give their
 * views `measureInWindow`. Null when either isn't mounted.
 */
export const measureRelative = async (node: unknown, layer: unknown): Promise<{ anchor: Rect; host: Size } | null> => {
  const [anchor, host] = await Promise.all([inWindow(node), inWindow(layer)])
  if (!anchor || !host) return null
  return {
    anchor: { x: anchor.x - host.x, y: anchor.y - host.y, width: anchor.width, height: anchor.height },
    host: { width: host.width, height: host.height },
  }
}
