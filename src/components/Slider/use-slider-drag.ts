import { useEffect, useState, type RefObject } from 'react'
import { I18nManager, PanResponder, type GestureResponderEvent, type PanResponderGestureState } from 'react-native'

export type SliderDragHandlers = {
  /** A press or drag started at `fraction` of the track (0: the start or bottom, 1: the end or top). */
  onStart: (fraction: number) => void
  onMove: (fraction: number) => void
  /** The finger or pointer was lifted. */
  onEnd: () => void
}

export type SliderDragOptions = {
  vertical: boolean
  /** Space at each end of the touch area before the track begins (the thumb's radius). */
  inset: number
  enabled: boolean
}

type Measurable = {
  measure?: (callback: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) => void
}
type Box = { pageX: number; pageY: number; width: number; height: number }
type Point = { x: number; y: number }

/** Moves smaller than this, along the track, are still a tap (or the start of a scroll). */
const SLOP = 4

type Config = { area: RefObject<unknown>; options: SliderDragOptions; handlers: SliderDragHandlers }

/** The gesture, built once per slider; `update` gives it the latest props after each render. */
const createGesture = () => {
  let config: Config | null = null
  let box: Box | null = null
  let start: Point = { x: 0, y: 0 }
  let last: Point = { x: 0, y: 0 }
  let moving = false
  let started = false
  let lifted = false

  const fraction = (point: Point): number => {
    if (!box || !config) return 0
    const { vertical, inset } = config.options
    const length = (vertical ? box.height : box.width) - 2 * inset
    if (length <= 0) return 0
    const offset = vertical
      ? box.pageY + box.height - inset - point.y
      : I18nManager.isRTL
        ? box.pageX + box.width - inset - point.x
        : point.x - box.pageX - inset
    return Math.min(Math.max(offset / length, 0), 1)
  }

  // Runs once the area is measured and after each event, in order.
  const flush = () => {
    if (!box || !config) return
    const { handlers } = config
    if ((moving || lifted) && !started) {
      started = true
      handlers.onStart(fraction(start))
    }
    if (moving) handlers.onMove(fraction(last))
    if (lifted && started) {
      handlers.onEnd()
      started = false
    }
  }

  const enabled = () => Boolean(config?.options.enabled)

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: enabled,
    onMoveShouldSetPanResponder: enabled,
    onPanResponderGrant: (event: GestureResponderEvent) => {
      box = null
      moving = false
      started = false
      lifted = false
      start = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY }
      last = start
      ;(config?.area.current as Measurable | null)?.measure?.((_x, _y, width, height, pageX, pageY) => {
        box = { pageX, pageY, width, height }
        flush()
      })
    },
    onPanResponderMove: (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
      last = { x: gesture.moveX, y: gesture.moveY }
      const along = config?.options.vertical ? gesture.dy : gesture.dx
      if (!moving && Math.abs(along) < SLOP) return
      moving = true
      flush()
    },
    onPanResponderRelease: () => {
      lifted = true
      flush()
    },
    // Taken over before it moved along the track (a scroll): nothing changed.
    onPanResponderTerminate: () => {
      if (started) config?.handlers.onEnd()
      started = false
      moving = false
    },
    // Once the thumb moves, a scroll view can't take the gesture.
    onPanResponderTerminationRequest: () => !moving,
  })

  return {
    handlers: responder.panHandlers,
    update: (next: Config) => {
      config = next
    },
  }
}

/**
 * iOS and Android: presses and drags on the slider's touch area, with
 * React Native's PanResponder (part of React Native, so free here).
 *
 * The value changes only once the finger moves along the track, or on a tap
 * when it is lifted: a swipe across the track that a scroll view takes over
 * changes nothing. The area is measured at each press, so the slider can sit
 * in a scrolled or moved view. Returns the handlers for the touch area.
 */
export const useSliderDrag = (area: RefObject<unknown>, options: SliderDragOptions, handlers: SliderDragHandlers): object => {
  const [gesture] = useState(createGesture)
  useEffect(() => {
    gesture.update({ area, options, handlers })
  })
  return gesture.handlers
}
