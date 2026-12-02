export type Side = 'top' | 'bottom' | 'start' | 'end'
export type Align = 'start' | 'center' | 'end'
/** A side of the trigger, optionally aligned to one of its edges: 'bottom-start', 'end', … */
export type Placement = Side | `${Side}-${'start' | 'end'}`

export type Rect = { x: number; y: number; width: number; height: number }
export type Size = { width: number; height: number }

export type PositionInput = {
  /** The trigger, relative to the host's layer. */
  anchor: Rect
  /** The content's natural size. */
  content: Size
  /** The host's layer: the area the content must stay inside. */
  host: Size
  placement: Placement
  /** Gap between the trigger and the content. */
  offset: number
  /** Space kept free along the host's edges. */
  margin: number
  /** Right-to-left: start and end swap sides. */
  rtl?: boolean
}

export type Position = {
  x: number
  y: number
  /** The side it ended up on after flipping. */
  side: Side
  /** Set when the content is taller (top/bottom) or wider (start/end) than the room it has. */
  maxHeight?: number
  maxWidth?: number
}

const parse = (placement: Placement): [Side, Align] => {
  const [side, align] = placement.split('-') as [Side, Align | undefined]
  return [side, align ?? 'center']
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/**
 * Where to put floating content next to its trigger, inside the host:
 * - on the requested side, or the opposite one when that has more room and
 *   the requested one is too small (flip);
 * - aligned to the trigger's start, center or end, then moved back inside
 *   the host's edges if needed (shift);
 * - with a max height (or width) when even the better side is too small.
 * start and end follow the reading direction.
 */
export const computePosition = ({ anchor, content, host, placement, offset, margin, rtl = false }: PositionInput): Position => {
  const [requested, align] = parse(placement)
  // start/end are left/right in left-to-right layouts, swapped in RTL.
  const physical = (side: Side): 'top' | 'bottom' | 'left' | 'right' =>
    side === 'top' || side === 'bottom' ? side : (side === 'start') !== rtl ? 'left' : 'right'

  const room = {
    top: anchor.y - offset - margin,
    bottom: host.height - (anchor.y + anchor.height) - offset - margin,
    left: anchor.x - offset - margin,
    right: host.width - (anchor.x + anchor.width) - offset - margin,
  }
  const opposite: Record<Side, Side> = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' }
  const vertical = requested === 'top' || requested === 'bottom'
  const needed = vertical ? content.height : content.width

  let side = requested
  if (room[physical(requested)] < needed && room[physical(opposite[requested])] > room[physical(requested)]) {
    side = opposite[requested]
  }
  const space = room[physical(side)]

  if (vertical) {
    const height = Math.min(content.height, Math.max(0, space))
    const y = side === 'top' ? anchor.y - offset - height : anchor.y + anchor.height + offset
    // Cross axis: align to the trigger, then keep inside the host. Content
    // wider than the host gets the host's width minus the margins.
    const width = Math.min(content.width, host.width - 2 * margin)
    const left = rtl
      ? { start: anchor.x + anchor.width - width, center: anchor.x + (anchor.width - width) / 2, end: anchor.x }
      : { start: anchor.x, center: anchor.x + (anchor.width - width) / 2, end: anchor.x + anchor.width - width }
    return {
      x: clamp(left[align], margin, host.width - margin - width),
      y,
      side,
      ...(height < content.height ? { maxHeight: height } : null),
      ...(width < content.width ? { maxWidth: width } : null),
    }
  }

  const width = Math.min(content.width, Math.max(0, space))
  const x = physical(side) === 'left' ? anchor.x - offset - width : anchor.x + anchor.width + offset
  const height = Math.min(content.height, host.height - 2 * margin)
  const top = { start: anchor.y, center: anchor.y + (anchor.height - height) / 2, end: anchor.y + anchor.height - height }
  return {
    x,
    y: clamp(top[align], margin, host.height - margin - height),
    side,
    ...(width < content.width ? { maxWidth: width } : null),
    ...(height < content.height ? { maxHeight: height } : null),
  }
}
