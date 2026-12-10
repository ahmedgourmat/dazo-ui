/** Whether `node` lays out right to left: its CSS direction, which follows the nearest `dir`. */
export const isRightToLeft = (node: unknown): boolean => {
  const element = node as Element | null | undefined
  return element?.ownerDocument.defaultView?.getComputedStyle(element).direction === 'rtl'
}
