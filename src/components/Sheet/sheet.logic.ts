import { useCallback, useEffect, useMemo, useState } from 'react'
import { nextFrame } from '../Overlay/presence'
import type { SheetProps } from './sheet.type'

export type Side = NonNullable<SheetProps['side']>

/**
 * Where a Sheet is attached and how tall it is, on both platforms. While it
 * closes, it keeps the layout it was open with: apps often clear the state
 * that picks the side or the snap points as they close the sheet. Snap points
 * are fractions of the host's height, known once the platform reports it.
 */
export const useSheetLayout = ({
  open,
  side: sideProp = 'bottom',
  snapPoints,
  duration,
  dismissible,
  close,
}: {
  open: boolean
  side?: Side
  snapPoints?: number[]
  duration: number
  dismissible: boolean
  close: () => void
}): {
  side: Side
  vertical: boolean
  /** The snap points in pixels, or null (it fits its content). */
  heights: number[] | null
  snap: number
  setHostHeight: (height: number) => void
  setPanelHeight: (height: number) => void
  /** A drag ended (iOS, Android): close it, or move to the nearest snap point. */
  onDragEnd: (distance: number) => void
} => {
  const [opened, setOpened] = useState({ side: sideProp ?? 'bottom', snapPoints })
  useEffect(() => {
    if (open) return nextFrame(() => setOpened({ side: sideProp ?? 'bottom', snapPoints }))
  }, [open, sideProp, snapPoints])
  const side: Side = open ? (sideProp ?? 'bottom') : opened.side
  const shownSnapPoints = open ? snapPoints : opened.snapPoints
  const vertical = side === 'bottom' || side === 'top'

  const [hostHeight, setHostHeight] = useState(0)
  const [panelHeight, setPanelHeight] = useState(0)
  const [snap, setSnap] = useState(0)
  // It opens at the first snap point again: reset once it has finished closing.
  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setSnap(0), duration)
    return () => clearTimeout(timer)
  }, [open, duration])
  const heights = useMemo(
    () => (vertical && shownSnapPoints?.length && hostHeight > 0 ? shownSnapPoints.map((point) => point * hostHeight) : null),
    [vertical, shownSnapPoints, hostHeight],
  )

  const onDragEnd = useCallback((distance: number) => {
    const current = heights ? heights[snap] : panelHeight
    const target = current - distance
    const smallest = heights ? heights[0] : panelHeight
    if (dismissible && target < smallest * 0.6) {
      close()
      return
    }
    if (heights) {
      const nearest = heights.reduce((best, height, index) => (Math.abs(height - target) < Math.abs(heights[best] - target) ? index : best), 0)
      setSnap(nearest)
    }
  }, [heights, snap, panelHeight, dismissible, close])

  return { side, vertical, heights, snap, setHostHeight, setPanelHeight, onDragEnd }
}
