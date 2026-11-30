import { describe, expect, it } from 'vitest'
import { computePosition, type PositionInput } from './position'

// A 400 × 600 host, a 100 × 40 trigger and 160 × 120 content unless a test says otherwise.
const base: PositionInput = {
  anchor: { x: 50, y: 100, width: 100, height: 40 },
  content: { width: 160, height: 120 },
  host: { width: 400, height: 600 },
  placement: 'bottom-start',
  offset: 6,
  margin: 8,
}
const at = (overrides: Partial<PositionInput>) => computePosition({ ...base, ...overrides })

describe('computePosition', () => {
  it('bottom-start: under the trigger, aligned to its start', () => {
    expect(at({})).toEqual({ x: 50, y: 146, side: 'bottom' })
  })

  it('aligns to the center or the end of the trigger', () => {
    expect(at({ placement: 'bottom' }).x).toBe(20) // 50 + (100 - 160) / 2
    expect(at({ placement: 'bottom-end' }).x).toBe(8) // 50 + 100 - 160 = -10, shifted to the margin
  })

  it('top: above the trigger', () => {
    expect(at({ anchor: { x: 50, y: 300, width: 100, height: 40 }, placement: 'top-start' })).toEqual({ x: 50, y: 174, side: 'top' })
  })

  it('flips to the other side when the requested one has too little room', () => {
    // Near the bottom of the host: no room below, plenty above.
    const near = at({ anchor: { x: 50, y: 520, width: 100, height: 40 } })
    expect(near.side).toBe('top')
    expect(near.y).toBe(520 - 6 - 120)
  })

  it("doesn't flip when the other side is even smaller; it gets a max height instead", () => {
    const tall = at({ content: { width: 160, height: 900 } })
    expect(tall.side).toBe('bottom')
    expect(tall.maxHeight).toBe(600 - 140 - 6 - 8)
  })

  it('shifts back inside the host near its edges', () => {
    expect(at({ anchor: { x: 330, y: 100, width: 60, height: 40 } }).x).toBe(400 - 8 - 160)
    expect(at({ anchor: { x: 0, y: 100, width: 60, height: 40 }, placement: 'bottom-end' }).x).toBe(8)
  })

  it('content wider than the host gets the host width minus the margins', () => {
    const wide = at({ content: { width: 800, height: 120 } })
    expect([wide.x, wide.maxWidth]).toEqual([8, 384])
  })

  it('end and start: beside the trigger, flipping horizontally', () => {
    expect(at({ placement: 'end' })).toMatchObject({ x: 156, side: 'end' })
    const nearRight = at({ anchor: { x: 300, y: 100, width: 60, height: 40 }, placement: 'end-start' })
    expect(nearRight).toMatchObject({ x: 300 - 6 - 160, y: 100, side: 'start' })
  })

  it('in right-to-left layouts, start and end swap sides', () => {
    // bottom-start aligns to the trigger's right edge (150 - 160 = -10, shifted to the margin).
    expect(at({ rtl: true }).x).toBe(8)
    expect(at({ rtl: true, anchor: { x: 200, y: 100, width: 100, height: 40 } }).x).toBe(140)
    // "end" is on the left.
    expect(at({ rtl: true, placement: 'end', anchor: { x: 250, y: 100, width: 100, height: 40 } })).toMatchObject({ x: 84, side: 'end' })
  })
})
