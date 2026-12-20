import { useEffect, useRef, useState, type RefObject } from 'react'
import { useControllableState } from '../../hooks/controllable'
import { isRightToLeft } from '../../hooks/direction'
import { isWeb } from '../../hooks/platform'
import type { ControlSize } from '../../styles/tokens'
import { useFormField, type FormFieldState } from '../FormField/form-field.context'
import type { SliderProps, SliderRangeProps } from './slider.type'
import { fractionToValue, nearestThumb, pageStep, snapToStep, valueToFraction } from './slider.utils'
import { useSliderDrag } from './use-slider-drag'

export const SIZES: Record<ControlSize, { track: number; thumb: number }> = {
  sm: { track: 4, thumb: 16 },
  md: { track: 6, thumb: 20 },
  lg: { track: 8, thumb: 24 },
  xl: { track: 10, thumb: 28 },
}

/** The touch area around the track: 44 points, the iOS minimum. */
export const TOUCH = 44
/** Track segments grow by thousandths, so their grow values add up to a whole number. */
export const SCALE = 1000

type Values = number | [number, number]
// The props without the single / range split, for inside the component.
export type LooseProps = Omit<SliderRangeProps, 'range' | 'value' | 'defaultValue' | 'onChange' | 'onSlidingComplete'> & {
  range?: boolean
  value?: Values
  defaultValue?: Values
  onChange?: (value: Values) => void
  onSlidingComplete?: (value: Values) => void
}

type KeyEvent = { key: string; preventDefault: () => void; currentTarget?: unknown }

export type SliderState = {
  /** One value, or two for a range, snapped and in order. */
  values: number[]
  /** Each value's place along the track, 0 to 1. */
  fractions: number[]
  min: number
  /** The larger of min and max. */
  top: number
  disabled: boolean
  /** A thumb is being dragged: no transition while it follows the pointer. */
  dragging: boolean
  /** The thumb with focus, or null. */
  focused: number | null
  setFocused: (index: number | null) => void
  /** The thumbs' elements, so a press on the track focuses the moved one (web). */
  thumbs: RefObject<unknown[]>
  /** Props for the touch area (iOS and Android: the responder handlers). */
  drag: object
  onKeyDown: (index: number) => (event: KeyEvent) => void
  increment: (index: number) => void
  decrement: (index: number) => void
  /** The slider's name: its label, the FormField's, or accessibilityLabel. */
  name: string | undefined
  formField: FormFieldState | null
}

/** Values, keys and dragging of a Slider, shared by both platforms. */
export const useSlider = (props: SliderProps, area: RefObject<unknown>): SliderState => {
  const {
    range = false,
    value,
    defaultValue,
    onChange,
    onSlidingComplete,
    min = 0,
    max = 100,
    step = 1,
    disabled: disabledProp = false,
    orientation = 'horizontal',
    size = 'md',
    label,
    accessibilityLabel,
  } = props as LooseProps
  const formField = useFormField()
  const disabled = disabledProp || Boolean(formField?.disabled)

  const top = Math.max(min, max)
  const every = step > 0 ? step : 1
  const snap = (next: number) => snapToStep(next, min, top, every)
  const [raw, setRaw] = useControllableState<Values>(value, defaultValue ?? (range ? [min, top] : min), onChange)
  const given = Array.isArray(raw) ? raw : [raw, raw]
  const values = range
    ? [snap(Math.min(given[0], given[1])), snap(Math.max(given[0], given[1]))]
    : [snap(given[0])]

  // The values as last set, for events that arrive before the next render.
  const current = useRef(values)
  useEffect(() => {
    current.current = values
  })
  const dragged = useRef(0)
  const thumbs = useRef<unknown[]>([])
  const [dragging, setDragging] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)
  const vertical = orientation === 'vertical'

  const toOutside = (next: number[]): Values => (range ? [next[0], next[1]] : next[0])

  /** Moves one thumb, within the track and without passing the other one. */
  const change = (index: number, target: number) => {
    const now = current.current
    const low = range && index === 1 ? now[0] : min
    const high = range && index === 0 ? now[1] : top
    const next = Math.min(Math.max(snap(target), low), high)
    if (next === now[index]) return
    const all = [...now]
    all[index] = next
    current.current = all
    setRaw(toOutside(all))
  }
  const commit = () => onSlidingComplete?.(toOutside(current.current))

  const focusThumb = (index: number) => {
    if (isWeb) (thumbs.current[index] as { focus?: () => void } | undefined)?.focus?.()
  }

  const drag = useSliderDrag(area, { vertical, inset: SIZES[size].thumb / 2, enabled: !disabled }, {
    onStart: (fraction) => {
      const target = fractionToValue(fraction, min, top)
      const index = nearestThumb(current.current, target)
      dragged.current = index
      setDragging(true)
      focusThumb(index)
      change(index, target)
    },
    onMove: (fraction) => {
      const target = fractionToValue(fraction, min, top)
      const now = current.current
      // Two thumbs together: the one on the side the pointer moves to.
      if (range && now[0] === now[1]) dragged.current = target < now[0] ? 0 : 1
      change(dragged.current, target)
    },
    onEnd: () => {
      setDragging(false)
      commit()
    },
  })

  const adjust = (index: number, target: number) => {
    const before = current.current[index]
    change(index, target)
    if (current.current[index] !== before) commit()
  }

  const onKeyDown = (index: number) => (event: KeyEvent) => {
    const now = current.current[index]
    const page = pageStep(min, top, every)
    const forward = vertical || !isRightToLeft(event.currentTarget) ? 1 : -1
    const targets: Record<string, number> = {
      ArrowUp: now + every,
      ArrowDown: now - every,
      ArrowRight: now + forward * every,
      ArrowLeft: now - forward * every,
      PageUp: now + page,
      PageDown: now - page,
      Home: min,
      End: top,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault() // don't scroll the page
    adjust(index, target)
  }

  return {
    values,
    fractions: values.map((v) => valueToFraction(v, min, top)),
    min,
    top,
    disabled,
    dragging,
    focused,
    setFocused,
    thumbs,
    drag,
    onKeyDown,
    increment: (index) => adjust(index, current.current[index] + every),
    decrement: (index) => adjust(index, current.current[index] - every),
    name: label ?? formField?.label ?? accessibilityLabel,
    formField,
  }
}
