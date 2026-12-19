import type { Rect } from './position'

/** Where `node` (an element) is in the window, or null when it isn't mounted. */
export const inWindow = (node: unknown): Promise<Rect | null> => {
  if (!(node instanceof Element)) return Promise.resolve(null)
  const { left, top, width, height } = node.getBoundingClientRect()
  return Promise.resolve({ x: left, y: top, width, height })
}
