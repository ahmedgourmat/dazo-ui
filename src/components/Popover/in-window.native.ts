import type { Rect } from './position'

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
